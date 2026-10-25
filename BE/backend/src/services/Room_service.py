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
from src.models.RoomAmenity import RoomAmenity

# HELPER (Chỉ giữ lại hàm dùng cho Room)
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


# CRUD CƠ BẢN 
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


# 1. HÀM LẤY DANH SÁCH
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

    if not rooms:
        return []

    # 2. Lấy toàn bộ ảnh của các room
    room_ids = [r[0].id for r in rooms]
    images_rows = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId.in_(room_ids))
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()
    
    img_map = {}
    for img in images_rows:
        img_map.setdefault(str(img.roomId), []).append(img.url)

    # 3. Lấy avatar của các landlord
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


# 2. HÀM LẤY CHI TIẾT 1 PHÒNG
def get_room_detail(session: Session, room_id: str):
    from uuid import UUID as _UUID
    try:
        room_uuid = _UUID(room_id)
    except (ValueError, AttributeError):
        return None
    # 1. Query Room + House + Landlord
    row = session.execute(
        select(Room, House, User)
        .select_from(Room)
        .join(House, House.id == Room.houseId)
        .join(User, User.id == House.landlord_id)
        .where(Room.id == room_uuid)
    ).first()

    if not row:
        return None

    room, house, landlord = row

    # 2. Lấy ảnh (kèm isMain)
    images = session.scalars(
        select(RoomImage)
        .where(RoomImage.roomId == room.id)
        .order_by(RoomImage.isMain.desc(), RoomImage.createdAt)
    ).all()

    # 3. Lấy tiện nghi
    amenities = session.scalars(
        select(Amenity)
        .join(RoomAmenity, RoomAmenity.amenityId == Amenity.id)
        .where(RoomAmenity.roomId == room.id)
    ).all()

    # 4. Lấy avatar chủ trọ
    avatar = session.scalar(
        select(Image.url).where(Image.userId == landlord.id).limit(1)
    )

    # 5. Trả về dict (Khớp với RoomDetailResponse)
    return {
        "id": room.id,
        "name": room.name,
        "status": room.status,
        "area": float(room.area) if room.area else None,
        "capacity": room.capacity,
        "price": float(room.price),
        "deposit": float(room.deposit),
        "description": room.description,
        "house": house,       
        "amenities": amenities, 
        "images": [{"id": i.id, "url": i.url, "isMain": i.isMain} for i in images],
        "landlord": {
            "name": landlord.name,
            "phone": landlord.phone or "Chưa có",
            "avatar": avatar
        }
    }