from sqlalchemy import select, func, and_, or_
from sqlalchemy.orm import Session
from uuid import UUID
from datetime import datetime, timedelta

from src.models.User import User
from src.models.Room import Room
from src.models.House import House
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.RoomCategory import RoomCategory
from src.models.Invoice import Invoice
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.Package import Package
from src.models.Image import Image
from src.models.PaymentAccount import PaymentAccount
from src.auth.security import hash_password
from src.models.Enum import RoomStatus
from src.schema.contract import ContractCreate
from src.services import Contract_service

def _batch_avatar_map(session: Session, user_ids: list) -> dict:
    """Lấy avatar mới nhất của từng user."""
    avatar_map = {}
    if not user_ids:
        return avatar_map

    rows = session.execute(
        select(Image.userId, Image.url)
        .where(Image.userId.in_(user_ids))
        .order_by(Image.userId, Image.createdAt.desc())
    ).all()

    for user_id, url in rows:
        key = str(user_id)
        if key not in avatar_map:
            avatar_map[key] = url

    return avatar_map


def _batch_paid_contract_ids(session: Session, contract_ids: list, month: str) -> set:
    """Các hợp đồng đã có hoá đơn PAID trong tháng."""
    paid_contract_ids = set()
    if not contract_ids:
        return paid_contract_ids

    rows = session.scalars(
        select(Invoice.contractId)
        .where(
            Invoice.contractId.in_(contract_ids),
            Invoice.billingMonth == month,
            Invoice.status == "PAID",
        )
        .distinct()
    ).all()

    for contract_id in rows:
        paid_contract_ids.add(str(contract_id))

    return paid_contract_ids


def _batch_tenant_monthly_billing(
    session: Session, contract_ids: list, month: str
) -> dict:
    """Tổng tiền hoá đơn và tiền đã thanh toán của từng hợp đồng trong tháng."""
    billing_map = {}
    if not contract_ids:
        return billing_map

    rows = session.execute(
        select(
            Invoice.contractId,
            func.coalesce(func.sum(Invoice.totalAmount), 0),
            func.coalesce(func.sum(Invoice.amountPaid), 0),
        )
        .where(
            Invoice.contractId.in_(contract_ids),
            Invoice.billingMonth == month,
        )
        .group_by(Invoice.contractId)
    ).all()

    for contract_id, total, paid in rows:
        billing_map[str(contract_id)] = {
            "total": float(total or 0),
            "paid": float(paid or 0),
        }

    return billing_map


def _batch_house_counts(session: Session, landlord_ids: list) -> dict:
    """Đếm số dãy trọ của từng chủ trọ."""
    house_counts = {}
    if not landlord_ids:
        return house_counts

    rows = session.execute(
        select(House.landlord_id, func.count())
        .where(House.landlord_id.in_(landlord_ids))
        .group_by(House.landlord_id)
    ).all()

    for landlord_id, count in rows:
        house_counts[str(landlord_id)] = count

    return house_counts


def _batch_package_names(session: Session, landlord_ids: list) -> dict:
    """Tên gói cước ACTIVE của từng chủ trọ."""
    package_names = {}
    if not landlord_ids:
        return package_names

    rows = session.execute(
        select(Subscription.landlordId, Package.name)
        .join(Package, Package.id == Subscription.packageId)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
        )
    ).all()

    for landlord_id, package_name in rows:
        package_names[str(landlord_id)] = package_name

    return package_names


def _batch_landlord_payment_statuses(session: Session, landlord_ids: list) -> dict:
    """Trạng thái thanh toán gói cước của chủ trọ trong tháng hiện tại.

    - NO_PACKAGE: chủ trọ chưa có gói ACTIVE
    - PAID: có gói ACTIVE và đã có giao dịch COMPLETED trong tháng
    - UNPAID: có gói ACTIVE nhưng chưa thanh toán tháng này
    """
    payment_statuses = {}
    if not landlord_ids:
        return payment_statuses

    active_subscription_ids = set()
    rows = session.execute(
        select(Subscription.landlordId)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
        )
        .distinct()
    ).all()
    for (landlord_id,) in rows:
        active_subscription_ids.add(str(landlord_id))

    paid_landlord_ids = set()
    rows = session.execute(
        select(Subscription.landlordId)
        .join(
            SubscriptionPayment,
            SubscriptionPayment.subscriptionId == Subscription.id,
        )
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
            SubscriptionPayment.status == "COMPLETED",
            func.to_char(SubscriptionPayment.paymentDate, "YYYY-MM")
            == func.to_char(func.now(), "YYYY-MM"),
        )
        .distinct()
    ).all()
    for (landlord_id,) in rows:
        paid_landlord_ids.add(str(landlord_id))

    for landlord_id in landlord_ids:
        key = str(landlord_id)
        if key not in active_subscription_ids:
            payment_statuses[key] = "NO_PACKAGE"
        elif key in paid_landlord_ids:
            payment_statuses[key] = "PAID"
        else:
            payment_statuses[key] = "UNPAID"

    return payment_statuses


def _batch_package_prices(session: Session, landlord_ids: list) -> dict:
    """Giá gói ACTIVE của từng chủ trọ (gói mới nhất nếu có nhiều gói)."""
    package_prices = {}
    if not landlord_ids:
        return package_prices

    rows = session.execute(
        select(Subscription.landlordId, Package.price)
        .join(Package, Package.id == Subscription.packageId)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
        )
        .order_by(Subscription.startDate.desc())
    ).all()

    for landlord_id, price in rows:
        key = str(landlord_id)
        if key not in package_prices:
            package_prices[key] = float(price or 0)

    return package_prices


def _map_tenant_row_to_dict(row) -> dict:
    """Chuyển 1 dòng query tenant thành dict trả về cho FE."""
    return {
        "id": str(row.id),
        "name": row.name,
        "phone": row.phone or "Chưa có",
        "email": row.email,
        "role": row.role,
        "roomName": row.roomName,
        "capacity": row.capacity,
        "houseName": row.houseName,
        "categoryName": row.categoryName,
        "startDate": row.startDate.isoformat() if row.startDate else None,
        "_contractId": row.contractId,
    }


def _get_tenant_payment_status(contract_id, paid_contract_ids: set) -> str:
    """Xác định trạng thái thanh toán của 1 tenant trong tháng hiện tại."""
    if not contract_id:
        return "NO_ROOM"
    if str(contract_id) in paid_contract_ids:
        return "PAID"
    return "UNPAID"


# Endpoint: GET /admin/user/list?type=TENANT — user_manage_router.list_users
# Việc làm: Danh sách toàn bộ tenant active cho admin kèm phòng/hợp đồng/gói/thanh toán.
def get_all_active_users(session: Session) -> list:
    current_month = func.to_char(func.now(), "YYYY-MM")

    tenant_stmt = (
        select(
            User.id,
            User.name,
            User.phone,
            User.email,
            User.role,
            Room.name.label("roomName"),
            Room.capacity,
            House.name.label("houseName"),
            RoomCategory.name.label("categoryName"),
            Contract.id.label("contractId"),
            Contract.startDate,
        )
        .select_from(User)
        .outerjoin(
            ContractTenant,
            and_(
                ContractTenant.tenantId == User.id,
                ContractTenant.isActive.is_(True),
            ),
        )
        .outerjoin(
            Contract,
            and_(
                Contract.id == ContractTenant.contractId,
                Contract.isActive == True,
            ),
        )
        .outerjoin(Room, Room.id == Contract.roomId)
        .outerjoin(House, House.id == Room.houseId)
        .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
        .where(User.status == "ACTIVE", User.role == "TENANT")
        .order_by(
            User.createdAt.desc(),
            Contract.id.is_(None),
            Contract.startDate.desc().nulls_last(),
        )
    )
    tenant_rows = session.execute(tenant_stmt).mappings().all()

    # Mỗi tenant chỉ lấy 1 dòng (ưu tiên dòng có hợp đồng active).
    unique_tenants = {} # dict
    for row in tenant_rows:
        if row.id in unique_tenants:
            continue
        unique_tenants[row.id] = _map_tenant_row_to_dict(row)

    landlords = session.scalars(
        select(User)
        .where(User.status == "ACTIVE", User.role == "LANDLORD")
        .order_by(User.createdAt.desc())
    ).all()

    contract_ids = []
    for tenant in unique_tenants.values():
        if tenant["_contractId"]:
            contract_ids.append(tenant["_contractId"])
    paid_contract_ids = _batch_paid_contract_ids(session, contract_ids, current_month)

    result = [] # list
    for tenant in unique_tenants.values():
        contract_id = tenant.pop("_contractId")
        tenant["paymentStatus"] = _get_tenant_payment_status(
            contract_id, paid_contract_ids
        )
        result.append(tenant)

    landlord_ids = []
    for landlord in landlords:
        landlord_ids.append(landlord.id)

    house_counts = _batch_house_counts(session, landlord_ids)
    package_names = _batch_package_names(session, landlord_ids)
    landlord_payments = _batch_landlord_payment_statuses(session, landlord_ids)
    package_prices = _batch_package_prices(session, landlord_ids)

    for landlord in landlords:
        key = str(landlord.id)
        result.append(
            {
                "id": key,
                "name": landlord.name,
                "phone": landlord.phone or "Chưa có",
                "email": landlord.email,
                "role": "LANDLORD",
                "roomName": None,
                "capacity": None,
                "houseName": f"{house_counts.get(key, 0)} dãy trọ",
                "categoryName": package_names.get(key) or "Chưa đăng ký gói",
                "startDate": None,
                "createdAt": (
                    landlord.createdAt.isoformat() if landlord.createdAt else None
                ),
                "paymentStatus": landlord_payments.get(key, "NO_PACKAGE"),
                "monthlyPayment": package_prices.get(key, 0.0),
            }
        )

    all_user_ids = list(unique_tenants.keys()) + landlord_ids
    avatar_map = _batch_avatar_map(session, all_user_ids)
    for item in result:
        item["avatar"] = avatar_map.get(item["id"])

    return result


# Endpoint: GET /api/user/get4landlord/{landlord_id} — user_router.get_tenant_for_landlord
# Việc làm: Danh sách tenant active của 1 landlord (theo nhà của landlord đó).
def landlord_get_all_active_users(session: Session, landlord_id: UUID) -> list:
    current_month = func.to_char(func.now(), "YYYY-MM")

    tenant_stmt = (
        select(
            User.id,
            User.name,
            User.phone,
            User.email,
            User.role,
            Room.name.label("roomName"),
            Room.capacity,
            House.name.label("houseName"),
            RoomCategory.name.label("categoryName"),
            Contract.id.label("contractId"),
            Contract.startDate,
        )
        .select_from(User)
        .outerjoin(
            ContractTenant,
            and_(
                ContractTenant.tenantId == User.id,
                ContractTenant.isActive.is_(True),
            ),
        )
        .outerjoin(
            Contract,
            and_(
                Contract.id == ContractTenant.contractId,
                Contract.isActive == True,
            ),
        )
        .outerjoin(Room, Room.id == Contract.roomId)
        .outerjoin(House, House.id == Room.houseId)
        .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
        .where(
            User.status == "ACTIVE",
            User.role == "TENANT",
            House.landlord_id == landlord_id,
        )
        .order_by(User.createdAt.desc(), Contract.startDate.desc())
    )
    tenant_rows = session.execute(tenant_stmt).mappings().all()

    unique_tenants = {}
    for row in tenant_rows:
        if row.id in unique_tenants:
            continue
        unique_tenants[row.id] = _map_tenant_row_to_dict(row)

    contract_ids = []
    for tenant in unique_tenants.values():
        if tenant["_contractId"]:
            contract_ids.append(tenant["_contractId"])
    paid_contract_ids = _batch_paid_contract_ids(
        session, contract_ids, current_month
    )

    result = []
    for tenant in unique_tenants.values():
        contract_id = tenant.pop("_contractId")
        tenant["paymentStatus"] = _get_tenant_payment_status(
            contract_id, paid_contract_ids
        )
        result.append(tenant)

    avatar_map = _batch_avatar_map(session, list(unique_tenants.keys()))
    for item in result:
        item["avatar"] = avatar_map.get(item["id"])

    return result


# Endpoint: GET /admin/user/list?type=LANDLORD — user_manage_router.list_users
# Việc làm: Danh sách chủ trọ ACTIVE kèm số nhà/gói/thanh toán.
def get_active_landlords(session: Session) -> list:
    landlords = session.scalars(
        select(User)
        .where(User.role == "LANDLORD", User.status == "ACTIVE")
        .order_by(User.createdAt.desc())
    ).all()

    landlord_ids = []
    for landlord in landlords:
        landlord_ids.append(landlord.id)

    house_counts = _batch_house_counts(session, landlord_ids)
    package_names = _batch_package_names(session, landlord_ids)
    payment_statuses = _batch_landlord_payment_statuses(session, landlord_ids)
    package_prices = _batch_package_prices(session, landlord_ids)
    avatar_map = _batch_avatar_map(session, landlord_ids)

    result = []
    for landlord in landlords:
        key = str(landlord.id)
        result.append(
            {
                "id": key,
                "name": landlord.name,
                "phone": landlord.phone or "Chưa có",
                "email": landlord.email,
                "role": "LANDLORD",
                "status": landlord.status,
                "houseCount": house_counts.get(key, 0),
                "packageName": package_names.get(key) or "Chưa đăng ký gói",
                "paymentStatus": payment_statuses.get(key, "NO_PACKAGE"),
                "monthlyPayment": package_prices.get(key, 0.0),
                "createdAt": (
                    landlord.createdAt.isoformat() if landlord.createdAt else None
                ),
                "avatar": avatar_map.get(key),
            }
        )

    return result


# Endpoint: GET /admin/user/list?type=PENDING — user_manage_router.list_users
# Việc làm: Danh sách user đang chờ duyệt (PENDING).
def get_pending_users(session: Session) -> list:
    users = session.scalars(
        select(User)
        .where(User.status == "PENDING")
        .order_by(User.createdAt.desc())
    ).all()

    user_ids = []
    for user in users:
        user_ids.append(user.id)
    avatar_map = _batch_avatar_map(session, user_ids)

    result = []
    for user in users:
        result.append(
            {
                "id": str(user.id),
                "name": user.name,
                "email": user.email,
                "phone": user.phone or "Chưa có",
                "role": user.role,
                "status": user.status,
                "createdAt": user.createdAt.isoformat() if user.createdAt else None,
                "avatar": avatar_map.get(str(user.id)),
            }
        )

    return result


# Endpoint: GET /admin/user/{user_id} — user_manage_router.get_user_detail_endpoint
# Endpoint: GET /api/user/me — user_router.get_my_profile
# Việc làm: Chi tiết user (vai trò, ảnh, nhà/gói...); dùng cho admin xem user và user xem hồ sơ mình.
def get_user_detail(session: Session, user_id: str, landlord_id: UUID = None):
    user = session.get(User, user_id)
    if user is None:
        return None

    avatar = session.scalar(
        select(Image.url)
        .where(Image.userId == user.id)
        .order_by(Image.createdAt.desc())
        .limit(1)
    )

    detail = {
        "user": {
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "phone": user.phone or "Chưa có",
            "role": user.role,
            "status": user.status,
            "avatar": avatar,
            "cccd": user.cccd,
            "cccdIssueDate": (
                user.cccdIssueDate.date().isoformat() if user.cccdIssueDate else None
            ),
            "cccdIssuePlace": user.cccdIssuePlace,
            "dob": user.dob.date().isoformat() if user.dob else None,
            "gender": user.gender,
            "address": user.address,
            "bio": user.bio,
            "createdAt": user.createdAt.isoformat() if user.createdAt else None,
        },
        "contract": None,
        "houses": [],
        "invoices": [],
        "subscription": None,
        "subscriptionPayments": [],
        "paymentStatus": "UNPAID",
        "paymentAccount": None,
    }

    if user.role == "TENANT":
        conditions = [
            ContractTenant.tenantId == user.id,
            ContractTenant.isActive.is_(True),
            Contract.isActive == True,
        ]
        if landlord_id is not None:
            conditions.append(House.landlord_id == landlord_id)

        row = session.execute(
            select(Contract, Room, House, RoomCategory, User, ContractTenant)
            .select_from(Contract)
            .join(ContractTenant, ContractTenant.contractId == Contract.id)
            .join(Room, Room.id == Contract.roomId)
            .join(House, House.id == Room.houseId)
            .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
            .join(User, User.id == House.landlord_id)
            .where(*conditions)
            .order_by(Contract.createdAt.desc())
            .limit(1)
        ).first()

        if row is None:
            detail["paymentStatus"] = "NO_ROOM"
            hist_rows = session.execute(
                select(Invoice, Room)
                .select_from(Invoice)
                .join(Contract, Contract.id == Invoice.contractId)
                .join(ContractTenant, ContractTenant.contractId == Contract.id)
                .join(Room, Room.id == Contract.roomId)
                .where(
                    ContractTenant.tenantId == user.id,
                    or_(
                        ContractTenant.isActive.is_(True),
                        ContractTenant.leftAt.is_(None),
                        Invoice.createdAt <= ContractTenant.leftAt,
                    ),
                )
                .order_by(Invoice.billingMonth.desc(), Invoice.createdAt.desc())
            ).all()
            detail["invoices"] = [
                {
                    "id": str(inv.id),
                    "billingMonth": inv.billingMonth,
                    "totalAmount": float(inv.totalAmount),
                    "amountPaid": float(inv.amountPaid),
                    "status": inv.status,
                    "paymentProof": inv.paymentProof,
                    "tenantName": inv.tenantNameSnapshot,
                    "roomName": r.name,
                    "createdAt": inv.createdAt.isoformat() if inv.createdAt else None,
                }
                for inv, r in hist_rows
            ]
            return detail

        contract, room, house, category, landlord, my_link = row
        detail["paymentStatus"] = "UNPAID"

        member_rows = session.execute(
            select(
                User.id,
                User.name,
                User.phone,
                User.email,
                ContractTenant.isMainTenant,
            )
            .join(ContractTenant, ContractTenant.tenantId == User.id)
            .where(
                ContractTenant.contractId == contract.id,
                ContractTenant.isActive.is_(True),
            )
            .order_by(ContractTenant.isMainTenant.desc(), User.name)
        ).all()

        detail["contract"] = {
            "id": str(contract.id),
            "isMainTenant": bool(my_link.isMainTenant),
            "startDate": contract.startDate.isoformat() if contract.startDate else None,
            "endDate": contract.endDate.isoformat() if contract.endDate else None,
            "deposit": float(contract.deposit),
            "isActive": contract.isActive,
            "members": [
                {
                    "id": str(member.id),
                    "tenantId": str(member.id),
                    "name": member.name,
                    "phone": member.phone or "Chưa có",
                    "email": member.email,
                    "isMainTenant": bool(member.isMainTenant),
                }
                for member in member_rows
            ],
            "room": {
                "id": str(room.id),
                "name": room.name,
                "price": float(room.price),
                "categoryName": category.name if category else None,
            },
            "house": {
                "name": house.name,
                "address": house.address,
                "landlord": {
                    "name": landlord.name,
                    "phone": landlord.phone or "Chưa có",
                },
            },
        }

        invoices = session.scalars(
            select(Invoice)
            .where(Invoice.contractId == contract.id)
            .order_by(Invoice.billingMonth.desc())
        ).all()

        detail["invoices"] = []
        for invoice in invoices:
            detail["invoices"].append(
                {
                    "id": str(invoice.id),
                    "billingMonth": invoice.billingMonth,
                    "totalAmount": float(invoice.totalAmount),
                    "amountPaid": float(invoice.amountPaid),
                    "status": invoice.status,
                    "paymentProof": invoice.paymentProof,
                    "tenantName": invoice.tenantNameSnapshot,
                    "roomName": room.name,
                    "createdAt": (
                        invoice.createdAt.isoformat() if invoice.createdAt else None
                    ),
                }
            )

        current_month = session.scalar(select(func.to_char(func.now(), "YYYY-MM")))
        for invoice in detail["invoices"]:
            if invoice["billingMonth"] == current_month:
                if invoice["status"] == "PAID":
                    detail["paymentStatus"] = "PAID"
                break

        payment = session.scalars(
            select(PaymentAccount)
            .where(
                PaymentAccount.userId == landlord.id,
                PaymentAccount.isActive.is_(True),
            )
            .order_by(PaymentAccount.updatedAt.desc())
        ).first()
        if payment:
            detail["paymentAccount"] = {
                "bankName": payment.bankName,
                "accountNumber": payment.accountNumber,
                "accountName": payment.accountName,
                "qrCodeUrl": payment.qrCodeUrl or None,
            }

        return detail

    if user.role == "LANDLORD":
        houses = session.scalars(
            select(House)
            .where(House.landlord_id == user.id)
            .order_by(House.createdAt.desc())
        ).all()

        house_ids = []
        for house in houses:
            house_ids.append(house.id)

        room_count_by_house = {}
        if house_ids:
            rows = session.execute(
                select(Room.houseId, func.count())
                .where(Room.houseId.in_(house_ids))
                .group_by(Room.houseId)
            ).all()
            for house_id, room_count in rows:
                room_count_by_house[str(house_id)] = room_count

        detail["houses"] = []
        for house in houses:
            detail["houses"].append(
                {
                    "id": str(house.id),
                    "name": house.name,
                    "address": house.address,
                    "roomCount": room_count_by_house.get(str(house.id), 0),
                    "createdAt": (
                        house.createdAt.isoformat() if house.createdAt else None
                    ),
                }
            )

        active_sub = session.execute(
            select(Subscription, Package)
            .join(Package, Package.id == Subscription.packageId)
            .where(
                Subscription.landlordId == user.id,
                Subscription.status == "ACTIVE",
            )
            .order_by(Subscription.startDate.desc())
            .limit(1)
        ).first()

        if active_sub:
            subscription, package = active_sub
            detail["subscription"] = {
                "id": str(subscription.id),
                "packageId": str(package.id),
                "packageName": package.name,
                "price": float(package.price),
                "startDate": (
                    subscription.startDate.isoformat()
                    if subscription.startDate
                    else None
                ),
                "endDate": (
                    subscription.endDate.isoformat()
                    if subscription.endDate
                    else None
                ),
                "status": subscription.status,
            }

        payment_rows = session.execute(
            select(SubscriptionPayment, Package.name)
            .join(Subscription, Subscription.id == SubscriptionPayment.subscriptionId)
            .join(Package, Package.id == Subscription.packageId)
            .where(Subscription.landlordId == user.id)
            .order_by(SubscriptionPayment.paymentDate.desc())
        ).all()

        detail["subscriptionPayments"] = []
        for payment, package_name in payment_rows:
            detail["subscriptionPayments"].append(
                {
                    "id": str(payment.id),
                    "amount": float(payment.amount),
                    "status": payment.status,
                    "paymentMethod": payment.paymentMethod,
                    "proofUrl": payment.proofUrl,
                    "paymentDate": (
                        payment.paymentDate.isoformat()
                        if payment.paymentDate
                        else None
                    ),
                    "packageName": package_name,
                }
            )

        payment_statuses = _batch_landlord_payment_statuses(session, [user.id])
        detail["paymentStatus"] = payment_statuses.get(str(user.id), "NO_PACKAGE")

        # Tài khoản nhận tiền mua/gia hạn gói SaaS do SUPER_ADMIN cấu hình.
        saas_account = session.scalars(
            select(PaymentAccount)
            .join(User, User.id == PaymentAccount.userId)
            .where(
                User.role == "SUPER_ADMIN",
                PaymentAccount.isActive.is_(True),
            )
            .order_by(PaymentAccount.updatedAt.desc())
            .limit(1)
        ).first()
        if saas_account:
            detail["paymentAccount"] = {
                "bankName": saas_account.bankName,
                "accountNumber": saas_account.accountNumber,
                "accountName": saas_account.accountName,
                "qrCodeUrl": saas_account.qrCodeUrl or None,
            }

    return detail


# Endpoint: GET /api/user/tenant-accounts — user_router.list_tenant_accounts
# Việc làm: Danh sách tài khoản khách thuê của landlord kèm hợp đồng/phòng.
def get_tenant_accounts_for_landlord(session: Session, landlord_id: UUID) -> list:
    rows = session.execute(
        select(
            User.id,
            User.name,
            User.email,
            User.phone,
            User.status,
            Contract.id.label("contractId"),
            Room.name.label("roomName"),
            House.name.label("houseName"),
            Contract.startDate,
            Contract.isActive,
        )
        .select_from(User)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            House.landlord_id == landlord_id,
            User.role == "TENANT",
            Contract.isActive.is_(True),
            ContractTenant.isActive.is_(True),
        )
        .order_by(
            User.name,
            Contract.isActive.desc(),
            Contract.createdAt.desc(),
        )
    ).mappings().all()

    tenants = {}
    for row in rows:
        if row.id in tenants:
            continue
        tenants[row.id] = {
            "id": str(row.id),
            "name": row.name,
            "email": row.email,
            "phone": row.phone or "Chưa có",
            "status": row.status,
            "roomName": row.roomName if row.isActive else None,
            "houseName": row.houseName if row.isActive else None,
            "startDate": (
                row.startDate.isoformat() if row.isActive and row.startDate else None
            ),
            "isActive": row.isActive,
            "contractId": row.contractId if row.isActive else None,
        }

    now = datetime.now()
    current_month = now.strftime("%Y-%m")
    first_of_current = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    previous_month = (first_of_current - timedelta(days=1)).strftime("%Y-%m")

    contract_ids = []
    for tenant in tenants.values():
        if tenant["contractId"]:
            contract_ids.append(tenant["contractId"])

    billing = _batch_tenant_monthly_billing(session, contract_ids, current_month)
    previous_billing = _batch_tenant_monthly_billing(
        session, contract_ids, previous_month
    )

    avatar_map = _batch_avatar_map(session, list(tenants.keys()))

    for tenant in tenants.values():
        tenant["avatar"] = avatar_map.get(tenant["id"])
        contract_id = tenant.get("contractId")

        info = billing.get(str(contract_id)) if contract_id else None
        previous_info = (
            previous_billing.get(str(contract_id)) if contract_id else None
        )

        previous_due = max(
            (previous_info or {}).get("total", 0)
            - (previous_info or {}).get("paid", 0),
            0.0,
        )

        if info is None:
            tenant["hasMonthlyInvoice"] = False
            tenant["monthlyPaid"] = 0.0
            tenant["monthlyDue"] = 0.0
            tenant["monthlyDuePrev"] = previous_due
            tenant["paymentStatus"] = (
                "OVERDUE" if previous_due > 0 else "NO_INVOICE"
            )
            continue

        tenant["hasMonthlyInvoice"] = True
        tenant["monthlyPaid"] = info["paid"]
        tenant["monthlyDue"] = max(info["total"] - info["paid"], 0.0)
        tenant["monthlyDuePrev"] = previous_due

        if tenant["monthlyDue"] == 0:
            tenant["paymentStatus"] = "PAID"
        elif previous_due > 0:
            tenant["paymentStatus"] = "OVERDUE"
        else:
            tenant["paymentStatus"] = "UNPAID"

    return list(tenants.values())


def landlord_owns_tenant(session: Session, landlord_id: UUID, tenant_id: UUID) -> bool:
    owned_id = session.scalar(
        select(ContractTenant.tenantId)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            ContractTenant.tenantId == tenant_id,
            House.landlord_id == landlord_id,
        )
        .limit(1)
    )
    return owned_id is not None


# Endpoint: GET /api/user/tenant-accounts/{tenant_id} — user_router.get_tenant_account
# Việc làm: Chi tiết 1 khách thuê của landlord (kiểm tra landlord sở hữu khách).
def get_tenant_detail_for_landlord(session: Session, landlord_id: UUID, tenant_id: UUID):
    if not landlord_owns_tenant(session, landlord_id, tenant_id):
        return None
    return get_user_detail(session, tenant_id, landlord_id)


# Endpoint: POST /api/user/tenant-accounts — user_router.create_tenant_account
# Việc làm: Landlord tạo tài khoản khách thuê + lập hợp đồng trong cùng transaction.
def create_tenant_for_landlord(session: Session, landlord_id: UUID, payload) -> dict:
    email = payload.email.lower().strip()

    existing_user = session.scalar(select(User.id).where(User.email == email))
    if existing_user is not None:
        raise ValueError("Email này đã được đăng ký")
    if len(payload.password) < 6:
        raise ValueError("Mật khẩu phải có ít nhất 6 ký tự")

    row = session.execute(
        select(Room, House)
        .join(House, House.id == Room.houseId)
        .where(Room.id == payload.roomId)
    ).first()
    if row is None:
        raise ValueError("Phòng không tồn tại")

    room, house = row
    if house.landlord_id != landlord_id:
        raise PermissionError("Phòng không thuộc quyền quản lý của bạn")
    if room.status != RoomStatus.EMPTY:
        raise ValueError(f"Phòng {room.name} đang có người thuê")

    user = User(
        email=email,
        password=hash_password(payload.password),
        name=payload.name.strip(),
        phone=payload.phone,
        role="TENANT",
        status="ACTIVE",
    )
    session.add(user)
    session.flush()

    try:
        Contract_service.create_contract(
            session,
            landlord_id,
            ContractCreate(
                roomId=payload.roomId,
                tenantId=user.id,
                startDate=payload.startDate,
                endDate=payload.endDate,
                deposit=(
                    payload.deposit if payload.deposit is not None else room.deposit
                ),
            ),
        )
    except Exception:
        session.rollback()
        raise

    return {"id": str(user.id), "name": user.name, "email": user.email}


# Endpoint: PATCH /api/user/tenant-accounts/{tenant_id}/status — user_router.update_tenant_account_status
# Việc làm: Admin khoá/mở khoá tài khoản tenant (ACTIVE/SUSPENDED/BANNED).
def set_tenant_account_status(
    session: Session, actor_id: UUID, tenant_id: UUID, new_status: str
) -> dict:
    if new_status not in ("ACTIVE", "SUSPENDED", "BANNED"):
        raise ValueError("Chỉ hỗ trợ ACTIVE, SUSPENDED hoặc BANNED")

    actor = session.get(User, actor_id)
    if actor is None or actor.role != "SUPER_ADMIN":
        raise PermissionError("Chỉ admin mới được khóa hoặc mở khóa tài khoản")

    user = session.get(User, tenant_id)
    if user is None or user.role != "TENANT":
        raise ValueError("Tài khoản không hợp lệ")

    user.status = new_status
    session.commit()
    return {"id": str(user.id), "status": user.status}


# Endpoint: GET /admin/user/admins — user_manage_router.list_admin_accounts
# Việc làm: Danh sách tài khoản SUPER_ADMIN trong hệ thống (không trả password).
def get_admin_accounts(session: Session) -> list:
    admins = session.scalars(
        select(User)
        .where(User.role == "SUPER_ADMIN")
        .order_by(User.createdAt.asc())
    ).all()

    return [
        {
            "id": str(admin.id),
            "name": admin.name,
            "email": admin.email,
            "role": admin.role,
            "roleName": "Admin",
            "status": admin.status,
            "scope": "Toàn hệ thống",
            "createdAt": admin.createdAt.isoformat() if admin.createdAt else None,
        }
        for admin in admins
    ]


# Endpoint: POST /admin/user/admins — user_manage_router.create_admin_account_endpoint
# Việc làm: SUPER_ADMIN tạo thêm tài khoản quản trị (hash bcrypt, lưu DB thật).
def create_admin_account(session: Session, name: str, email: str, password: str) -> dict:
    clean_name = (name or "").strip()
    clean_email = (email or "").lower().strip()

    if not clean_name:
        raise ValueError("Họ tên không được để trống")
    if not clean_email or "@" not in clean_email:
        raise ValueError("Email không hợp lệ")
    if not password or len(password) < 6:
        raise ValueError("Mật khẩu phải có ít nhất 6 ký tự")

    existing_user = session.scalar(select(User.id).where(User.email == clean_email))
    if existing_user is not None:
        raise ValueError("Email này đã được đăng ký")

    admin = User(
        name=clean_name,
        email=clean_email,
        password=hash_password(password),
        role="SUPER_ADMIN",
        status="ACTIVE",
    )
    session.add(admin)
    session.commit()
    session.refresh(admin)

    return {
        "id": str(admin.id),
        "name": admin.name,
        "email": admin.email,
        "role": admin.role,
        "roleName": "Admin",
        "status": admin.status,
        "scope": "Toàn hệ thống",
        "createdAt": admin.createdAt.isoformat() if admin.createdAt else None,
    }


# Endpoint: DELETE /admin/user/admins/{admin_id} — user_manage_router.delete_admin_account_endpoint
# Việc làm: Xóa tài khoản SUPER_ADMIN khác (không cho tự xóa chính mình).
def delete_admin_account(session: Session, actor_id: UUID, admin_id: UUID) -> dict:
    if str(actor_id) == str(admin_id):
        raise ValueError("Không thể tự xóa chính tài khoản đang đăng nhập")

    admin = session.get(User, admin_id)
    if admin is None or admin.role != "SUPER_ADMIN":
        raise LookupError("Không tìm thấy tài khoản admin")

    session.delete(admin)
    session.commit()
    return {"id": str(admin_id), "deleted": True}
