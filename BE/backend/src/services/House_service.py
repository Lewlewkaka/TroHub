from typing import List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.User import User
from src.models.House import House
from src.models.Room import Room
from src.schema.house import HouseCreate, HouseResponse


def _get_role(session: Session, user_id: UUID | None) -> str | None:
    if not user_id:
        return None
    return session.scalar(select(User.role).where(User.id == user_id))

def _has_scope(session: Session, user_id: UUID | None, allowed_roles: set[str]) -> bool:
    return _get_role(session, user_id) in allowed_roles


def get_house(session: Session, house_id: UUID, landlord_id: UUID) -> Optional[HouseResponse]:
    house = session.scalar(
        select(House).where(House.id == house_id, House.landlord_id == landlord_id)
    )
    if house is None:
        return None
    return HouseResponse.model_validate(house)


def get_houses(session: Session, landlord_id: UUID) -> List[HouseResponse]:
    house = []
    House = session.scalar(
        select(House)
        .join(Room, House.id == Room.houseId)
        .where(House.id == landlord_id)
    )

def add_house(session: Session, house_create: HouseCreate, landlord_id: UUID) -> HouseResponse:
    house = House(**house_create.model_dump(), landlord_id=landlord_id)
    session.add(house)
    session.commit()
    session.refresh(house)
    return HouseResponse.model_validate(house)


def delete_house(session: Session, house_id: UUID) -> Optional[HouseResponse]:
    house_deleted = session.get(House, house_id)
    if house_deleted is None:
        return None
    deleted = HouseResponse.model_validate(house_deleted)

    session.delete(house_deleted)
    session.commit()
    return deleted


def update_house(session: Session, house_id: UUID, new_house: HouseCreate) -> Optional[HouseResponse]:
    house_updated = session.get(House, house_id)
    if house_updated is None:
        return None
    try:
        for key, value in new_house.model_dump().items():
            setattr(house_updated, key, value)
        session.commit()
        session.refresh(house_updated)
        return HouseResponse.model_validate(house_updated)
    except Exception as e:
        session.rollback()
        raise e