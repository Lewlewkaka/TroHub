from sqlalchemy import select, func, and_
from sqlalchemy.orm import Session

from src.models.User import User
from src.models.Room import Room
from src.models.House import House
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.RoomCategory import RoomCategory
from src.models.Invoice import Invoice
from src.models.Subcription import Subscription
from src.models.Package import Package
from src.models.Image import Image


# hàm helper
def _batch_avatar_map(session: Session, user_ids: list) -> dict:
    """{str(userId): url ảnh mới nhất}"""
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
    """Set các contractId đã có invoice PAID trong tháng."""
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


def _batch_house_counts(session: Session, landlord_ids: list) -> dict:
    """{str(landlordId): số House}"""
    if not landlord_ids:
        return {}
    rows = session.execute(
        select(House.landlord_id, func.count())
        .where(House.landlord_id.in_(landlord_ids))
        .group_by(House.landlord_id)
    ).all()
    return {str(lid): cnt for lid, cnt in rows}


def _batch_package_names(session: Session, landlord_ids: list) -> dict:
    """{str(landlordId): tên gói ACTIVE}"""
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


# hàm chính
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
        .order_by(User.createdAt.desc())
    )
    tenant_rows = session.execute(tenant_stmt).mappings().all() # ra 1 dict phẳng luôn

    # --- Tenant (chưa có paymentStatus, chưa có avatar) ---
    unique_tenants = {}
    for r in tenant_rows:
        if r.id not in unique_tenants:
            unique_tenants[r.id] = {
                "id": str(r.id), "name": r.name, "phone": r.phone or "Chưa có",
                "email": r.email, "role": r.role,
                "roomName": r.roomName, "capacity": r.capacity,
                "houseName": r.houseName, "categoryName": r.categoryName,
                "startDate": r.startDate.isoformat() if r.startDate else None,
                "_contractId": r.contractId,   # tạm, dùng cho batch paid
            }

    landlords = session.scalars(
        select(User)
        .where(User.status == "ACTIVE", User.role == "LANDLORD")
        .order_by(User.createdAt.desc())
    ).all()

    # --- Batch 1: paymentStatus cho tenant ---
    contract_ids = [t["_contractId"] for t in unique_tenants.values() if t["_contractId"]]
    paid_set = _batch_paid_contract_ids(session, contract_ids, current_month)

    result = []
    for t in unique_tenants.values():
        cid = t.pop("_contractId")
        t["paymentStatus"] = "PAID" if cid and str(cid) in paid_set else "UNPAID"
        result.append(t)

    # --- Batch 2: house_count + package cho landlord ---
    landlord_ids = [u.id for u in landlords]
    house_counts = _batch_house_counts(session, landlord_ids)
    pkg_names = _batch_package_names(session, landlord_ids)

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
            "startDate": None, "paymentStatus": "PAID",
        })

    # --- Batch 3: avatar toàn bộ ---
    avatar_map = _batch_avatar_map(session, list(unique_tenants.keys()) + landlord_ids)
    for item in result:
        item["avatar"] = avatar_map.get(item["id"])

    return result


def get_active_landlords(session: Session) -> list:
    landlords = session.scalars(
        select(User)
        .where(User.role == "LANDLORD", User.status == "ACTIVE")
        .order_by(User.createdAt.desc())
    ).all()

    landlord_ids = [u.id for u in landlords]

    house_counts = _batch_house_counts(session, landlord_ids)
    pkg_names = _batch_package_names(session, landlord_ids)
    avatar_map = _batch_avatar_map(session, landlord_ids)

    result = []
    for u in landlords:
        uid = str(u.id)
        result.append({
            "id": uid, "name": u.name, "phone": u.phone or "Chưa có",
            "email": u.email, "role": "LANDLORD", "status": u.status,
            "houseCount": house_counts.get(uid, 0),
            "packageName": pkg_names.get(uid) or "Chưa đăng ký gói",
            "avatar": avatar_map.get(uid),
        })
    return result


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

def get_user_detail(session: Session, user_id: str):
    # Lấy user theo id (nhanh vì dùng PK)
    user = session.get(User, user_id)
    if user is None:
        return None

    # Lấy avatar — ảnh mới nhất trong bảng Image (query riêng vì Image là bảng phụ)
    avatar = session.scalar(
        select(Image.url)
        .where(Image.userId == user.id)
        .order_by(Image.createdAt.desc())
        .limit(1)
    )

    # Khung detail mặc định — luôn có 5 key để FE không phải check null mỗi chỗ.
    # Mặc định contract=None, houses=[], invoices=[], paymentStatus="UNPAID".
    # Sau đó tùy role mà điền vào.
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
        "paymentStatus": "UNPAID",
    }

    # ============ TENANT ============
    # Nếu là khách thuê: tìm hợp đồng đang active + phòng + nhà + chủ trọ + loại phòng
    # trong 1 query (multi-entity select — trả về tuple 5 object cùng lúc).
    if user.role == "TENANT":
        row = session.execute(
            select(Contract, Room, House, RoomCategory, User)
            .select_from(Contract)
            .join(ContractTenant, ContractTenant.contractId == Contract.id)
            .join(Room, Room.id == Contract.roomId)
            .join(House, House.id == Room.houseId)
            .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)  # LEFT vì category có thể null
            .join(User, User.id == House.landlord_id)                     # User thứ 2 = chủ trọ
            .where(ContractTenant.tenantId == user.id, Contract.isActive == True)
            .limit(1)
        ).first()

        # Nếu tìm được hợp đồng → đổ data vào detail
        if row:
            contract, room, house, category, landlord = row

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

            # Lấy tất cả hóa đơn của hợp đồng này, mới nhất trước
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
                "createdAt": inv.createdAt.isoformat() if inv.createdAt else None,
            } for inv in invoices]

            # Xác định paymentStatus của tháng hiện tại:
            # - Không có hóa đơn tháng này → giữ UNPAID
            # - Có hóa đơn status = PAID → đổi thành PAID
            # - Có hóa đơn nhưng PARTIAL/UNPAID → vẫn UNPAID (vì chưa đóng đủ)
            current_month = session.scalar(select(func.to_char(func.now(), 'YYYY-MM')))
            current_inv = None
            for inv in detail["invoices"]:
                if inv["billingMonth"] == current_month:
                    current_inv = inv
                    break
            if current_inv and current_inv["status"] == "PAID":
                detail["paymentStatus"] = "PAID"

    # ============ LANDLORD ============
    # Nếu là chủ trọ: lấy danh sách dãy trọ + đếm số phòng của mỗi dãy.
    # Lý do phải làm 2 bước: bảng House không có cột "roomCount",
    # muốn biết mỗi nhà có bao nhiêu phòng phải đếm từ bảng Room.
    elif user.role == "LANDLORD":
        # Bước 1: Lấy tất cả dãy trọ của chủ này (mới nhất trước).
        # Lúc này mỗi House chưa có thông tin số phòng.
        houses = session.scalars(
            select(House)
            .where(House.landlord_id == user.id)
            .order_by(House.createdAt.desc())
        ).all()

        # Bước 2: Đếm số phòng cho TẤT CẢ dãy trọ trong 1 query duy nhất
        # (thay vì loop từng nhà rồi query riêng = N+1).
        # Kết quả SQL: SELECT houseId, count(*) FROM Room
        #              WHERE houseId IN (...) GROUP BY houseId
        # → trả về [(houseId_1, 5), (houseId_2, 3), ...]
        house_ids = [h.id for h in houses]
        count_map = {}   # {str(houseId): số phòng}

        if house_ids:   # guard: nếu chưa có nhà nào thì bỏ qua, tránh SQL "IN ()" bị lỗi
            counts = session.execute(
                select(Room.houseId, func.count())
                .where(Room.houseId.in_(house_ids))
                .group_by(Room.houseId)
            ).all()

            # Gom kết quả thành dict để tra cứu O(1) ở bước 3.
            # Ép str vì house.id là UUID object, còn khi tra sẽ dùng str(h.id).
            for house_id, room_count in counts:
                count_map[str(house_id)] = room_count

        # Bước 3: Ghép houses + count_map thành list kết quả.
        # Với mỗi house, tạo dict và tra số phòng từ count_map.
        # Dùng .get(key, 0) vì nhà chưa có phòng nào sẽ không xuất hiện
        # trong count_map (do GROUP BY bỏ qua) → trả 0 thay vì crash KeyError.
        detail["houses"] = [{
            "id": str(h.id),
            "name": h.name,
            "address": h.address,
            "roomCount": count_map.get(str(h.id), 0),
            "createdAt": h.createdAt.isoformat() if h.createdAt else None,
        } for h in houses]

    return detail