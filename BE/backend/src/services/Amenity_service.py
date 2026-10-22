from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.amenity import AmenityCreate, AmenityResponse
from src.models.Amenity import Amenity
from uuid import UUID


# Lấy thông tin 1 tiện ích theo id
def get_amenity(session: Session, amenity_id: UUID) -> Optional[AmenityResponse]:
    stmt = session.query(Amenity).where(Amenity.id == amenity_id)
    amenity = session.scalars(stmt).one_or_none()
    if amenity is None:
        return None
    return AmenityResponse.model_validate(amenity)


# Lấy danh sách toàn bộ tiện ích
def get_amenities(session: Session) -> List[AmenityResponse]:
    stmt = session.query(Amenity)
    amenities = session.scalars(stmt).all()
    return [AmenityResponse.model_validate(a) for a in amenities]


# Thêm tiện ích mới
def add_amenity(session: Session, amenity_create: AmenityCreate) -> AmenityResponse:
    amenity = Amenity(**amenity_create.model_dump())
    session.add(amenity)
    session.commit()
    session.refresh(amenity)
    return AmenityResponse.model_validate(amenity)


# Xóa tiện ích theo id
def delete_amenity(session: Session, amenity_id: UUID) -> Optional[AmenityResponse]:
    stmt = session.query(Amenity).where(Amenity.id == amenity_id)
    amenity_deleted = session.scalars(stmt).one_or_none()
    if amenity_deleted is None:
        return None
    session.delete(amenity_deleted)
    session.commit()
    return AmenityResponse.model_validate(amenity_deleted)


# Cập nhật tiện ích theo id
def update_amenity(
    session: Session,
    amenity_id: UUID,
    new_amenity: AmenityCreate,
) -> Optional[AmenityResponse]:
    stmt = session.query(Amenity).where(Amenity.id == amenity_id)
    amenity_updated = session.scalars(stmt).one_or_none()
    if amenity_updated is None:
        return None
    for key, value in new_amenity.model_dump().items():
        setattr(amenity_updated, key, value)
    session.commit()
    session.refresh(amenity_updated)
    return AmenityResponse.model_validate(amenity_updated)
