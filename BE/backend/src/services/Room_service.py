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
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Subcription import Subscription
from src.models.Package import Package


# HELPER (copy từ file user_service hoặc import sang)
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


# CRUD CƠ BẢN (giữ nguyên của m)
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


def add_room(session: Session, room_create: RoomCreate, landlord_id: UUID) -> RoomResponse:
    room = Room(**room_create.model_dump(), landlordId=landlord_id)
    session.add(room)
    session.commit()
    session.refresh(room)
    return RoomResponse.model_validate(room)


def delete_room(session: Session, room_id: UUID) -> Optional[RoomResponse]:
    stmt = session.query(Room).where(Room.id == room_id)
    room_deleted = session.scalars(stmt).one_or_none()
    if room_deleted is None:
        return None
    session.delete(room_deleted)
    session.commit()
    return RoomResponse.model_validate(room_deleted)


def update_room(session: Session, room_id: UUID, new_room: RoomCreate) -> Optional[RoomResponse]:
    stmt = session.query(Room).where(Room.id == room_id)
    room_updated = session.scalars(stmt).one_or_none()
    if room_updated is None:
        return None
    for key, value in new_room.model_dump().items():
        setattr(room_updated, key, value)
    session.commit()
    session.refresh(room_updated)
    return RoomResponse.model_validate(room_updated)


# HÀM LISTING 
def get_room_listings(session: Session):
    # 1. Query Room + House + Landlord
    rooms = session.execute(
        select(Room, House, User)
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .join(User, User.id == House.landlord_id)
        .where(Room.status == "EMPTY") 
        .order_by(Room.createdAt.desc())
    ).all()

    # Guard clause: Không có phòng nào thì trả luôn list rỗng, khỏi query ảnh
    if not rooms:
        return []

    # 2. Lấy toàn bộ ảnh của các room
    room_ids = [r[0].id for r in rooms]
    images_rows = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId.in_(room_ids))
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()
    
    # Gom ảnh theo roomId: {"room-uuid": ["url1", "url2", "url3"]}
    img_map = {}
    for img in images_rows:
        img_map.setdefault(str(img.roomId), []).append(img.url)

    # 3. Lấy avatar của các landlord (dùng hàm helper batch)
    landlord_ids = list(set([r[2].id for r in rooms]))
    avatar_map = _batch_avatar_map(session, landlord_ids)

    # 4. Build kết quả
    result = []
    for room, house, landlord in rooms:
        result.append({
            "id": str(room.id),
            "name": room.name,
            "area": float(room.area) if room.area else None,
            "capacity": room.capacity,
            "price": float(room.price),
            "createdAt": room.createdAt.isoformat() if room.createdAt else None,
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