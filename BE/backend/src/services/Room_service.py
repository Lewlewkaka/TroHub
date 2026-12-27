from datetime import datetime
from typing import List, Optional
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from src.schema.room import RoomCreate, RoomResponse
from src.models.Room import Room
from src.models.House import House
from src.models.User import User
from src.models.Image import Image
from src.models.RoomImage import RoomImage
from src.models.Amenity import Amenity
from src.models.Room_amenity import RoomAmenity
from src.models.RoomCategory import RoomCategory
from src.models.Review import Review
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Invoice import Invoice

def _get_role(session: Session, user_id: UUID | None) -> str | None:
    if not user_id:
        return None
    return session.scalar(select(User.role).where(User.id == user_id))


def _has_scope(session: Session, user_id: UUID | None, allowed_roles: set[str]) -> bool:
    return _get_role(session, user_id) in allowed_roles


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



def get_room(session: Session, room_id: UUID) -> Optional[RoomResponse]:
    stmt = session.query(Room).where(Room.id == room_id)
    room = session.scalars(stmt).one_or_none()
    if room is None:
        return None
    return RoomResponse.model_validate(room)


def get_rooms(session, house_id=None, landlord_id=None):
    stmt = session.query(Room)
    if house_id is not None:
        stmt = stmt.where(Room.houseId == house_id)
    if landlord_id is not None:
        stmt = stmt.where(Room.landlordId == landlord_id)
    rooms = session.scalars(stmt).all()
    return [RoomResponse.model_validate(room) for room in rooms]


# Endpoint: POST /api/rooms — Room_router.create_room
# Việc làm: Tạo phòng mới trong dãy trọ của landlord.
def add_room(session: Session, room_create: RoomCreate, landlord_id: UUID) -> RoomResponse:
    house = session.scalar(
        select(House).where(
            House.id == room_create.houseId,
            House.landlord_id == landlord_id,
        )
    )
    if house is None:
        raise ValueError("Không tìm thấy dãy trọ")

    quota = get_room_quota(session, landlord_id)
    if not quota["canAdd"]:
        if quota["maxRooms"] == 0:
            raise ValueError("Bạn chưa có gói dịch vụ còn hiệu lực")
        raise ValueError(
            f'{quota["packageName"]} chỉ cho phép {quota["maxRooms"]} phòng. '
            f'Bạn đã dùng {quota["usedRooms"]} phòng.'
        )

    room_name = room_create.name.strip()
    if not room_name:
        raise ValueError("Tên phòng không được để trống")

    room = Room(**room_create.model_dump(exclude={"imageUrl"}), landlordId=landlord_id)
    room.name = room_name
    session.add(room)
    session.commit()
    session.refresh(room)

    if room_create.imageUrl:
        room_image = RoomImage(
            url=room_create.imageUrl,
            isMain=True,
            roomId=room.id,
        )
        session.add(room_image)
        session.commit()
        session.refresh(room_image)

    return RoomResponse.model_validate(room)


# Endpoint: GET /api/rooms/room_quota — Room_router.get_room_quota
# Việc làm: Trả quota phòng theo gói dịch vụ hiện tại của landlord.
def get_room_quota(session: Session, landlord_id: UUID) -> dict:
    subscription = session.scalar(
        select(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
            Subscription.endDate >= datetime.utcnow(),
        )
        .order_by(Subscription.endDate.desc())
    )

    used_rooms = session.scalar(
        select(func.count(Room.id)).where(Room.landlordId == landlord_id)
    )

    if subscription is None:
        return {
            "packageName": None,
            "maxRooms": 0,
            "usedRooms": used_rooms,
            "canAdd": False,
        }

    package = session.get(Package, subscription.packageId)
    max_rooms = package.maxRooms if package else 0

    return {
        "packageName": package.name if package else None,
        "maxRooms": max_rooms,
        "usedRooms": used_rooms,
        "canAdd": used_rooms < max_rooms,
    }


def delete_room(session: Session, room_id: UUID) -> Optional[RoomResponse]:
    stmt = session.query(Room).where(Room.id == room_id)
    room_deleted = session.scalars(stmt).one_or_none()
    if room_deleted is None:
        return None
    session.delete(room_deleted)
    session.commit()
    return RoomResponse.model_validate(room_deleted)


# Endpoint: PUT /api/rooms/{id} — Room_router.update_room
# Việc làm: Cập nhật thông tin phòng (kèm cập nhật ảnh chính nếu có imageUrl).
def update_room(session: Session, room_id: UUID, new_room: RoomCreate) -> Optional[RoomResponse]:
    stmt = session.query(Room).where(Room.id == room_id)
    room_updated = session.scalars(stmt).one_or_none()
    if room_updated is None:
        return None
    for key, value in new_room.model_dump(exclude={"imageUrl"}).items():
        setattr(room_updated, key, value)
    session.commit()
    session.refresh(room_updated)

    if new_room.imageUrl:
        existing = session.scalars(
            select(RoomImage).where(
                RoomImage.roomId == room_id,
                RoomImage.isMain == True,
            )
        ).first()
        if existing:
            existing.url = new_room.imageUrl
            session.add(existing)
        else:
            room_image = RoomImage(
                url=new_room.imageUrl,
                isMain=True,
                roomId=room_id,
            )
            session.add(room_image)
        session.commit()

    return RoomResponse.model_validate(room_updated)


# Endpoint: GET /api/rooms/listings — Room_router.get_room_listings
# Việc làm: Danh sách phòng trống đang đăng tin cho trang công khai.
def get_room_listings(session: Session):
    rooms = session.execute(
        select(Room, House, User, RoomCategory)
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .join(User, User.id == House.landlord_id)
        .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
        .where(Room.status == "EMPTY", Room.isListing.is_(True))
        .order_by(Room.createdAt.desc())
    ).all()

    if not rooms:
        return []


    room_ids = [r[0].id for r in rooms]
    images_rows = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId.in_(room_ids))
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()

    img_map = {}
    for img in images_rows:
        img_map.setdefault(str(img.roomId), []).append(img.url)


    landlord_ids = list(set([r[2].id for r in rooms]))
    avatar_map = _batch_avatar_map(session, landlord_ids)


    result = []
    for room, house, landlord, category in rooms:
        result.append({
            "id": str(room.id),
            "name": room.name,
            "area": float(room.area) if room.area else None,
            "capacity": room.capacity,
            "price": float(room.price),
            "createdAt": room.createdAt.isoformat() if room.createdAt else None,
            "categoryId": str(room.categoryId) if room.categoryId else None,
            "categoryName": category.name if category else None,
            "images": img_map.get(str(room.id), []),
            "house": {
                "address": house.address
            },
            "landlord": {
                "name": landlord.name,
                "avatar": avatar_map.get(str(landlord.id))
            }
        })
    return result



# Endpoint: GET /api/rooms/{id} — Room_router.get_room_detail
# Việc làm: Chi tiết phòng công khai (ảnh, tiện ích, đánh giá, chủ trọ...) — trả None nếu không đang đăng tin.
def get_room_detail(session: Session, room_id: str, viewer: Optional[User] = None):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(room_id)
    except (ValueError, AttributeError):
        return None

    row = session.execute(
        select(Room, House, User, RoomCategory)
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .join(User, User.id == House.landlord_id)
        .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
        .where(Room.id == room_uuid)
    ).first()

    if not row:
        return None

    room, house, landlord, category = row

    can_view_unlisted = bool(
        viewer
        and (
            viewer.role == "SUPER_ADMIN"
            or (viewer.role == "LANDLORD" and house.landlord_id == viewer.id)
        )
    )
    if not room.isListing and not can_view_unlisted:
        return None


    images = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId == room.id)
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()


    amenities = session.scalars(
        select(Amenity)
        .join(RoomAmenity, RoomAmenity.amenityId == Amenity.id)
        .where(RoomAmenity.roomId == room.id)
    ).all()


    reviews_rows = session.execute(
        select(Review, User)
        .outerjoin(User, User.id == Review.tenantId)
        .where(Review.roomId == room.id)
        .order_by(Review.createdAt.desc())
    ).all()

    reviews = [
        {
            "id": str(r.id),
            "rating": r.rating,
            "comment": r.comment,
            "createdAt": r.createdAt.isoformat() if r.createdAt else None,
            "tenant": {
                "name": u.name if u else "Người thuê ẩn danh",
            },
        }
        for r, u in reviews_rows
    ]


    avatar = session.scalar(
        select(Image.url).where(Image.userId == landlord.id).limit(1)
    )


    return {
        "id": room.id,
        "name": room.name,
        "status": room.status,
        "area": float(room.area) if room.area else None,
        "capacity": room.capacity,
        "price": float(room.price),
        "deposit": float(room.deposit),
        "categoryId": str(room.categoryId) if room.categoryId else None,
        "categoryName": category.name if category else None,
        "description": room.description,
        "house": house,
        "amenities": amenities,
        "images": [{"id": i.id, "url": i.url, "isMain": i.isMain} for i in images],
        "reviews": reviews,
        "landlord": {
            "name": landlord.name,
            "phone": landlord.phone or "Chưa có",
            "avatar": avatar
        },
        "isListing": room.isListing,
    }

# Endpoint: GET /api/rooms/landlord_get_room — Room_router.landlord_get_rooms
# Việc làm: Danh sách phòng của landlord (lọc theo houseId), kiểm tra quyền LANDLORD.
def get_room_for_landlord(
    session: Session,
    landlord_id: UUID,
    house_id: Optional[UUID] = None,
):
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    stmt = (
        select(
            Room.id, Room.name, Room.status, Room.price, Room.deposit,
            Room.area, Room.capacity,
            House.id.label("house_id"),
            House.name.label("house_name"),
            User.name.label("landlord_name"),
        )
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .join(User, User.id == House.landlord_id)
        .where(House.landlord_id == landlord_id)
    )
    if house_id is not None:
        stmt = stmt.where(Room.houseId == house_id)

    rows = session.execute(
        stmt.order_by(Room.createdAt.desc())
    ).all()

    return [
        {
            "id": str(r.id),
            "name": r.name,
            "status": r.status.value if hasattr(r.status, "value") else r.status,
            "price": float(r.price or 0),
            "deposit": float(r.deposit or 0),
            "area": r.area,
            "capacity": r.capacity,
            "houseId": str(r.house_id),
            "houseName": r.house_name,
            "landlordName": r.landlord_name,
        }
        for r in rows
    ]


# Endpoint: GET /api/rooms/{id}/quick-view — Room_router.get_room_quick_view
# Việc làm: Thông tin nhanh của phòng cho modal hover: khách, HĐ, thống kê, hoá đơn gần đây.
def get_room_quick_view(session: Session, room_id: str, landlord_id: UUID):
    """Thông tin nhanh của một phòng cho modal hover: người thuê, hợp đồng,
    thống kê và lịch sử hoá đơn gần đây. Trả None nếu phòng không thuộc chủ trọ."""
    try:
        room_uuid = UUID(room_id)
    except (ValueError, AttributeError, TypeError):
        return None

    row = session.execute(
        select(Room, House)
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .where(Room.id == room_uuid, House.landlord_id == landlord_id)
    ).first()
    if not row:
        return None

    room, house = row
    contracts = session.scalars(
        select(Contract)
        .where(Contract.roomId == room.id)
        .order_by(Contract.createdAt.desc())
    ).all()
    active_contract = next((item for item in contracts if item.isActive), None)
    contract_ids = [item.id for item in contracts]

    tenants = []
    if active_contract:
        tenant_rows = session.execute(
            select(
                User.id,
                User.name,
                User.phone,
                User.email,
                ContractTenant.isMainTenant,
            )
            .join(ContractTenant, ContractTenant.tenantId == User.id)
            .where(
                ContractTenant.contractId == active_contract.id,
                ContractTenant.isActive.is_(True),
            )
            .order_by(ContractTenant.isMainTenant.desc(), User.name)
        ).all()
        tenants = [
            {
                "tenantId": str(item.id),
                "name": item.name,
                "phone": item.phone or "Chưa có",
                "email": item.email,
                "isMainTenant": item.isMainTenant,
            }
            for item in tenant_rows
        ]

    invoices = []
    if contract_ids:
        invoice_rows = session.scalars(
            select(Invoice)
            .where(Invoice.contractId.in_(contract_ids))
            .order_by(Invoice.billingMonth.desc(), Invoice.createdAt.desc())
        ).all()
        invoices = [
            {
                "id": str(item.id),
                "billingMonth": item.billingMonth,
                "totalAmount": float(item.totalAmount or 0),
                "amountPaid": float(item.amountPaid or 0),
                "status": item.status.value if hasattr(item.status, "value") else item.status,
                "paymentProof": item.paymentProof,
                "createdAt": item.createdAt.isoformat() if item.createdAt else None,
            }
            for item in invoice_rows
        ]

    unpaid = [item for item in invoices if item["status"] != "PAID"]
    latest = invoices[0] if invoices else None
    latest_unpaid = next((item for item in invoices if item["status"] != "PAID"), None)

    days_left = None
    if active_contract and active_contract.endDate:
        days_left = (active_contract.endDate.date() - datetime.utcnow().date()).days

    return {
        "room": {
            "id": str(room.id),
            "name": room.name,
            "status": room.status.value if hasattr(room.status, "value") else room.status,
            "price": float(room.price or 0),
            "deposit": float(room.deposit or 0),
            "area": room.area,
            "capacity": room.capacity,
            "houseName": house.name,
            "houseId": str(house.id),
        },
        "contract": (
            {
                "id": str(active_contract.id),
                "startDate": active_contract.startDate.isoformat()
                if active_contract.startDate
                else None,
                "endDate": active_contract.endDate.isoformat()
                if active_contract.endDate
                else None,
                "deposit": float(active_contract.deposit or 0),
                "daysLeft": days_left,
                "isExpiringSoon": days_left is not None and 0 <= days_left <= 30,
            }
            if active_contract
            else None
        ),
        "tenants": tenants,
        "invoices": invoices[:12],
        "stats": {
            "invoiceCount": len(invoices),
            "unpaidCount": len(unpaid),
            "unpaidAmount": float(sum(item["totalAmount"] - item["amountPaid"] for item in unpaid)),
            "paidCount": len(invoices) - len(unpaid),
            "latestInvoice": latest,
            "latestUnpaid": latest_unpaid,
        },
    }