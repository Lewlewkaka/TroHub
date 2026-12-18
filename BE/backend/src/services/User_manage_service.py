from sqlalchemy import select, func, and_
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


def _batch_avatar_map(session: Session, user_ids: list) -> dict:
    if not user_ids:
        return {}
    rows = session.execute(
        select(Image.userId, Image.url)
        .where(Image.userId.in_(user_ids))
        .order_by(Image.userId, Image.createdAt.desc())
    ).all()
    avatar_map = {}
    for uid, url in rows:
        avatar_map.setdefault(str(uid), url)
    return avatar_map


def _batch_paid_contract_ids(session: Session, contract_ids: list, month: str) -> set:
    if not contract_ids:
        return set()
    rows = session.scalars(
        select(Invoice.contractId)
        .where(
            Invoice.contractId.in_(contract_ids),
            Invoice.billingMonth == month,
            Invoice.status == "PAID",
        )
        .distinct()
    ).all()
    return {str(c) for c in rows}


def _batch_tenant_monthly_billing(
    session: Session, contract_ids: list, month: str
) -> dict:
    """Tổng tiền hóa đơn và tiền đã thanh toán của từng hợp đồng trong tháng."""
    if not contract_ids:
        return {}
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
    return {
        str(cid): {"total": float(total or 0), "paid": float(paid or 0)}
        for cid, total, paid in rows
    }


def _batch_house_counts(session: Session, landlord_ids: list) -> dict:
    if not landlord_ids:
        return {}
    rows = session.execute(
        select(House.landlord_id, func.count())
        .where(House.landlord_id.in_(landlord_ids))
        .group_by(House.landlord_id)
    ).all()
    return {str(lid): cnt for lid, cnt in rows}


def _batch_package_names(session: Session, landlord_ids: list) -> dict:
    if not landlord_ids:
        return {}
    rows = session.execute(
        select(Subscription.landlordId, Package.name)
        .join(Package, Package.id == Subscription.packageId)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
        )
    ).all()
    return {str(lid): name for lid, name in rows}


def _batch_landlord_payment_statuses(session: Session, landlord_ids: list) -> dict:
    """Trạng thái thanh toán gói cước của chủ trọ TRONG THÁNG HIỆN TẠI:
    - NO_PACKAGE nếu chủ trọ chưa có gói ACTIVE
    - PAID nếu có ít nhất 1 giao dịch COMPLETED trong tháng
    - UNPAID nếu đang có gói ACTIVE nhưng chưa thanh toán tháng này."""
    if not landlord_ids:
        return {}
    active_sub_ids = {
        str(lid)
        for (lid,) in session.execute(
            select(Subscription.landlordId)
            .where(
                Subscription.landlordId.in_(landlord_ids),
                Subscription.status == "ACTIVE",
            )
            .distinct()
        ).all()
    }
    rows = session.execute(
        select(Subscription.landlordId)
        .join(SubscriptionPayment, SubscriptionPayment.subscriptionId == Subscription.id)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
            SubscriptionPayment.status == "COMPLETED",
            func.to_char(SubscriptionPayment.paymentDate, "YYYY-MM")
            == func.to_char(func.now(), "YYYY-MM"),
        )
        .distinct()
    ).all()
    paid_ids = {str(lid) for (lid,) in rows}
    return {
        str(lid): (
            "NO_PACKAGE"
            if str(lid) not in active_sub_ids
            else ("PAID" if str(lid) in paid_ids else "UNPAID")
        )
        for lid in landlord_ids
    }


def _batch_package_prices(session: Session, landlord_ids: list) -> dict:
    """Giá gói dịch vụ đang ACTIVE của từng chủ trọ (gói mới nhất nếu có nhiều)."""
    if not landlord_ids:
        return {}
    rows = session.execute(
        select(Subscription.landlordId, Package.price)
        .join(Package, Package.id == Subscription.packageId)
        .where(
            Subscription.landlordId.in_(landlord_ids),
            Subscription.status == "ACTIVE",
        )
        .order_by(Subscription.startDate.desc())
    ).all()
    prices = {}
    for lid, price in rows:
        prices.setdefault(str(lid), float(price or 0))
    return prices


# Endpoint: GET /admin/user/list?type=TENANT — user_manage_router.list_users
# Việc làm: Danh sách toàn bộ tenant active cho admin kèm phòng/hợp đồng/gói/thanh toán (batch query).
def get_all_active_users(session: Session) -> list:
    current_month = func.to_char(func.now(), 'YYYY-MM')

    tenant_stmt = (
        select(
            User.id, User.name, User.phone, User.email, User.role,
            Room.name.label("roomName"), Room.capacity,
            House.name.label("houseName"),
            RoomCategory.name.label("categoryName"),
            Contract.id.label("contractId"), Contract.startDate,
        )
        .select_from(User)
        .outerjoin(ContractTenant, ContractTenant.tenantId == User.id)
        .outerjoin(Contract, and_(Contract.id == ContractTenant.contractId, Contract.isActive == True))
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


    unique_tenants = {}
    for r in tenant_rows:
        if r.id not in unique_tenants:
            unique_tenants[r.id] = {
                "id": str(r.id), "name": r.name, "phone": r.phone or "Chưa có",
                "email": r.email, "role": r.role,
                "roomName": r.roomName, "capacity": r.capacity,
                "houseName": r.houseName, "categoryName": r.categoryName,
                "startDate": r.startDate.isoformat() if r.startDate else None,
                "_contractId": r.contractId,
            }

    landlords = session.scalars(
        select(User)
        .where(User.status == "ACTIVE", User.role == "LANDLORD")
        .order_by(User.createdAt.desc())
    ).all()


    contract_ids = [t["_contractId"] for t in unique_tenants.values() if t["_contractId"]]
    paid_set = _batch_paid_contract_ids(session, contract_ids, current_month)

    result = []
    for t in unique_tenants.values():
        cid = t.pop("_contractId")
        if not cid:
            t["paymentStatus"] = "NO_ROOM"
        elif str(cid) in paid_set:
            t["paymentStatus"] = "PAID"
        else:
            t["paymentStatus"] = "UNPAID"
        result.append(t)


    landlord_ids = [u.id for u in landlords]
    house_counts = _batch_house_counts(session, landlord_ids)
    pkg_names = _batch_package_names(session, landlord_ids)
    landlord_payments = _batch_landlord_payment_statuses(session, landlord_ids)
    package_prices = _batch_package_prices(session, landlord_ids)

    for u in landlords:
        uid = str(u.id)
        result.append({
            "id": uid,
            "name": u.name,
            "phone": u.phone or "Chưa có",
            "email": u.email,
            "role": "LANDLORD",
            "roomName": None, "capacity": None,
            "houseName": f"{house_counts.get(uid, 0)} dãy trọ",
            "categoryName": pkg_names.get(uid) or "Chưa đăng ký gói",
            "startDate": None,
            "createdAt": u.createdAt.isoformat() if u.createdAt else None,
            "paymentStatus": landlord_payments.get(uid, "NO_PACKAGE"),
            "monthlyPayment": package_prices.get(uid, 0.0),
        })


    avatar_map = _batch_avatar_map(session, list(unique_tenants.keys()) + landlord_ids)
    for item in result:
        item["avatar"] = avatar_map.get(item["id"])

    return result

# Endpoint: GET /api/user/get4landlord/{landlord_id} — user_router.get_tenant_for_landlord
# Việc làm: Danh sách tenant active của 1 landlord (theo nhà của landlord đó).
def landlord_get_all_active_users(session: Session, landlord_id: UUID) -> list:
    current_month = func.to_char(func.now(), 'YYYY-MM')

    tenant_stmt = (
        select(
            User.id, User.name, User.phone, User.email, User.role,
            Room.name.label("roomName"), Room.capacity,
            House.name.label("houseName"),
            RoomCategory.name.label("categoryName"),
            Contract.id.label("contractId"), Contract.startDate,
        )
        .select_from(User)
        .outerjoin(ContractTenant, ContractTenant.tenantId == User.id)
        .outerjoin(Contract, and_(Contract.id == ContractTenant.contractId, Contract.isActive == True))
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
    for r in tenant_rows:
        if r.id not in unique_tenants:
            unique_tenants[r.id] = {
                "id": str(r.id), "name": r.name, "phone": r.phone or "Chưa có",
                "email": r.email, "role": r.role,
                "roomName": r.roomName, "capacity": r.capacity,
                "houseName": r.houseName, "categoryName": r.categoryName,
                "startDate": r.startDate.isoformat() if r.startDate else None,
                "_contractId": r.contractId,
            }

    contract_ids = [t["_contractId"] for t in unique_tenants.values() if t["_contractId"]]
    paid_set = _batch_paid_contract_ids(session, contract_ids, current_month)

    result = []
    for t in unique_tenants.values():
        cid = t.pop("_contractId")
        if not cid:
            t["paymentStatus"] = "NO_ROOM"
        elif str(cid) in paid_set:
            t["paymentStatus"] = "PAID"
        else:
            t["paymentStatus"] = "UNPAID"
        result.append(t)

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

    landlord_ids = [u.id for u in landlords]

    house_counts = _batch_house_counts(session, landlord_ids)
    pkg_names = _batch_package_names(session, landlord_ids)
    payment_statuses = _batch_landlord_payment_statuses(session, landlord_ids)
    package_prices = _batch_package_prices(session, landlord_ids)
    avatar_map = _batch_avatar_map(session, landlord_ids)

    result = []
    for u in landlords:
        uid = str(u.id)
        result.append({
            "id": uid, "name": u.name, "phone": u.phone or "Chưa có",
            "email": u.email, "role": "LANDLORD", "status": u.status,
            "houseCount": house_counts.get(uid, 0),
            "packageName": pkg_names.get(uid) or "Chưa đăng ký gói",
            "paymentStatus": payment_statuses.get(uid, "NO_PACKAGE"),
            "monthlyPayment": package_prices.get(uid, 0.0),
            "createdAt": u.createdAt.isoformat() if u.createdAt else None,
            "avatar": avatar_map.get(uid),
        })
    return result


# Endpoint: GET /admin/user/list?type=PENDING — user_manage_router.list_users
# Việc làm: Danh sách user đang chờ duyệt (PENDING).
def get_pending_users(session: Session) -> list:
    users = session.scalars(
        select(User)
        .where(User.status == "PENDING")
        .order_by(User.createdAt.desc())
    ).all()

    avatar_map = _batch_avatar_map(session, [u.id for u in users])

    return [{
        "id": str(u.id), "name": u.name, "email": u.email,
        "phone": u.phone or "Chưa có", "role": u.role, "status": u.status,
        "createdAt": u.createdAt.isoformat() if u.createdAt else None,
        "avatar": avatar_map.get(str(u.id)),
    } for u in users]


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
            "id": str(user.id), "name": user.name, "email": user.email,
            "phone": user.phone or "Chưa có", "role": user.role,
            "status": user.status, "avatar": avatar,
            "cccd": user.cccd,
            "cccdIssueDate": user.cccdIssueDate.date().isoformat() if user.cccdIssueDate else None,
            "cccdIssuePlace": user.cccdIssuePlace,
            "dob": user.dob.date().isoformat() if user.dob else None,
            "gender": user.gender, "address": user.address, "bio": user.bio,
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
            Contract.isActive == True,
        ]
        if landlord_id is not None:
            conditions.append(House.landlord_id == landlord_id)

        row = session.execute(
            select(Contract, Room, House, RoomCategory, User)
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
        if row:
            contract, room, house, category, landlord = row
            detail["paymentStatus"] = "UNPAID"

            detail["contract"] = {
                "id": str(contract.id),
                "startDate": contract.startDate.isoformat() if contract.startDate else None,
                "endDate": contract.endDate.isoformat() if contract.endDate else None,
                "deposit": float(contract.deposit),
                "isActive": contract.isActive,
                "room": {
                    "id": str(room.id), "name": room.name,
                    "price": float(room.price),
                    "categoryName": category.name if category else None,
                },
                "house": {
                    "name": house.name, "address": house.address,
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

            detail["invoices"] = [{
                "id": str(inv.id),
                "billingMonth": inv.billingMonth,
                "totalAmount": float(inv.totalAmount),
                "amountPaid": float(inv.amountPaid),
                "status": inv.status,
                "paymentProof": inv.paymentProof,
                "roomName": room.name,
                "createdAt": inv.createdAt.isoformat() if inv.createdAt else None,
            } for inv in invoices]
            current_month = session.scalar(select(func.to_char(func.now(), 'YYYY-MM')))
            current_inv = None
            for inv in detail["invoices"]:
                if inv["billingMonth"] == current_month:
                    current_inv = inv
                    break
            if current_inv and current_inv["status"] == "PAID":
                detail["paymentStatus"] = "PAID"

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
        else:
            detail["paymentStatus"] = "NO_ROOM"

    elif user.role == "LANDLORD":
        houses = session.scalars(
            select(House)
            .where(House.landlord_id == user.id)
            .order_by(House.createdAt.desc())
        ).all()
        house_ids = [h.id for h in houses]
        count_map = {}

        if house_ids:
            counts = session.execute(
                select(Room.houseId, func.count())
                .where(Room.houseId.in_(house_ids))
                .group_by(Room.houseId)
            ).all()
            for house_id, room_count in counts:
                count_map[str(house_id)] = room_count
        detail["houses"] = [{
            "id": str(h.id),
            "name": h.name,
            "address": h.address,
            "roomCount": count_map.get(str(h.id), 0),
            "createdAt": h.createdAt.isoformat() if h.createdAt else None,
        } for h in houses]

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
            sub, package = active_sub
            detail["subscription"] = {
                "id": str(sub.id),
                "packageName": package.name,
                "price": float(package.price),
                "startDate": sub.startDate.isoformat() if sub.startDate else None,
                "endDate": sub.endDate.isoformat() if sub.endDate else None,
                "status": sub.status,
            }

        payment_rows = session.execute(
            select(SubscriptionPayment, Package.name)
            .join(Subscription, Subscription.id == SubscriptionPayment.subscriptionId)
            .join(Package, Package.id == Subscription.packageId)
            .where(Subscription.landlordId == user.id)
            .order_by(SubscriptionPayment.paymentDate.desc())
        ).all()

        detail["subscriptionPayments"] = [{
            "id": str(payment.id),
            "amount": float(payment.amount),
            "status": payment.status,
            "paymentMethod": payment.paymentMethod,
            "paymentDate": payment.paymentDate.isoformat() if payment.paymentDate else None,
            "packageName": package_name,
        } for payment, package_name in payment_rows]

        detail["paymentStatus"] = _batch_landlord_payment_statuses(
            session, [user.id]
        ).get(str(user.id), "NO_PACKAGE")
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
            "startDate": row.startDate.isoformat()
            if row.isActive and row.startDate
            else None,
            "isActive": row.isActive,
            "contractId": row.contractId if row.isActive else None,
        }

    current_month = datetime.now().strftime("%Y-%m")
    first_of_current = datetime.now().replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )
    previous_month = (first_of_current - timedelta(days=1)).strftime("%Y-%m")

    contract_ids = [t["contractId"] for t in tenants.values() if t["contractId"]]
    billing = _batch_tenant_monthly_billing(session, contract_ids, current_month)
    prev_billing = _batch_tenant_monthly_billing(
        session, contract_ids, previous_month
    )

    avatar_map = _batch_avatar_map(session, list(tenants.keys()))
    for tenant in tenants.values():
        tenant["avatar"] = avatar_map.get(tenant["id"])
        cid = tenant.get("contractId")
        info = billing.get(str(cid)) if cid else None
        prev_info = prev_billing.get(str(cid)) if cid else None
        monthly_due_prev = max(
            (prev_info or {}).get("total", 0) - (prev_info or {}).get("paid", 0),
            0.0,
        )
        if info is None:
            tenant["hasMonthlyInvoice"] = False
            tenant["monthlyPaid"] = 0.0
            tenant["monthlyDue"] = 0.0
            tenant["monthlyDuePrev"] = monthly_due_prev
            tenant["paymentStatus"] = (
                "OVERDUE" if monthly_due_prev > 0 else "NO_INVOICE"
            )
        else:
            tenant["hasMonthlyInvoice"] = True
            tenant["monthlyPaid"] = info["paid"]
            tenant["monthlyDue"] = max(info["total"] - info["paid"], 0.0)
            tenant["monthlyDuePrev"] = monthly_due_prev
            if tenant["monthlyDue"] == 0:
                tenant["paymentStatus"] = "PAID"
            elif monthly_due_prev > 0:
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
    from src.auth.security import hash_password
    from src.models.Enum import RoomStatus
    from src.schema.contract import ContractCreate
    from src.services import Contract_service

    email = payload.email.lower().strip()
    if session.scalar(select(User.id).where(User.email == email)) is not None:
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
                deposit=payload.deposit if payload.deposit is not None else room.deposit,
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
