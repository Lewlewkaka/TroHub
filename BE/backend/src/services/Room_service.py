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



def get_room_detail(session: Session, room_id: str):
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

    if not room.isListing:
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

def get_room_for_landlord(session: Session, landlord_id: UUID):
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    rows = session.execute(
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
        .order_by(Room.createdAt.desc())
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