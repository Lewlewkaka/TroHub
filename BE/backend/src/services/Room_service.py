from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.room import RoomCreate, RoomResponse
from src.models.Room import Room
from uuid import UUID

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
