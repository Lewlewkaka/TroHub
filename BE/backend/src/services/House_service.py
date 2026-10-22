from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.house import HouseCreate, HouseResponse
from src.models.House import House
from uuid import UUID


# Lấy thông tin 1 nhà trọ theo id
def get_house(session: Session, house_id: UUID) -> Optional[HouseResponse]:
    stmt = session.query(House).where(House.id == house_id)
    house = session.scalars(stmt).one_or_none()
    if house is None:
        return None
    return HouseResponse.model_validate(house)


# Lấy danh sách nhà trọ (có thể lọc theo chủ trọ landlord_id)
def get_houses(session: Session, landlord_id: Optional[UUID] = None) -> List[HouseResponse]:
    stmt = session.query(House)
    if landlord_id is not None:
        stmt = stmt.where(House.landlord_id == landlord_id)
    houses = session.scalars(stmt).all()
    return [HouseResponse.model_validate(h) for h in houses]


# Thêm nhà trọ mới
def add_house(session: Session, house_create: HouseCreate, landlord_id: UUID) -> HouseResponse:
    house = House(**house_create.model_dump(), landlord_id=landlord_id)
    session.add(house)
    session.commit()
    session.refresh(house)
    return HouseResponse.model_validate(house)


# Xóa nhà trọ theo id
def delete_house(session: Session, house_id: UUID) -> Optional[HouseResponse]:
    stmt = session.query(House).where(House.id == house_id)
    house_deleted = session.scalars(stmt).one_or_none()
    if house_deleted is None:
        return None
    session.delete(house_deleted)
    session.commit()
    return HouseResponse.model_validate(house_deleted)


# Cập nhật nhà trọ theo id
def update_house(session: Session, house_id: UUID, new_house: HouseCreate) -> Optional[HouseResponse]:
    stmt = session.query(House).where(House.id == house_id)
    house_updated = session.scalars(stmt).one_or_none()
    if house_updated is None:
        return None
    for key, value in new_house.model_dump().items():
        setattr(house_updated, key, value)
    session.commit()
    session.refresh(house_updated)
    return HouseResponse.model_validate(house_updated)
