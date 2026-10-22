from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.room_category import RoomCategoryCreate, RoomCategoryResponse
from src.models.RoomCategory import RoomCategory
from uuid import UUID


# Lấy thông tin 1 loại phòng theo id
def get_room_category(session: Session, category_id: UUID) -> Optional[RoomCategoryResponse]:
    stmt = session.query(RoomCategory).where(RoomCategory.id == category_id)
    category = session.scalars(stmt).one_or_none()
    if category is None:
        return None
    return RoomCategoryResponse.model_validate(category)


# Lấy danh sách loại phòng (có thể lọc theo chủ trọ landlord_id)
def get_room_categories(
    session: Session,
    landlord_id: Optional[UUID] = None,
) -> List[RoomCategoryResponse]:
    stmt = session.query(RoomCategory)
    if landlord_id is not None:
        stmt = stmt.where(RoomCategory.landlord_id == landlord_id)
    categories = session.scalars(stmt).all()
    return [RoomCategoryResponse.model_validate(c) for c in categories]


# Thêm loại phòng mới
def add_room_category(
    session: Session,
    category_create: RoomCategoryCreate,
    landlord_id: UUID,
) -> RoomCategoryResponse:
    category = RoomCategory(**category_create.model_dump(), landlord_id=landlord_id)
    session.add(category)
    session.commit()
    session.refresh(category)
    return RoomCategoryResponse.model_validate(category)


# Xóa loại phòng theo id
def delete_room_category(session: Session, category_id: UUID) -> Optional[RoomCategoryResponse]:
    stmt = session.query(RoomCategory).where(RoomCategory.id == category_id)
    category_deleted = session.scalars(stmt).one_or_none()
    if category_deleted is None:
        return None
    session.delete(category_deleted)
    session.commit()
    return RoomCategoryResponse.model_validate(category_deleted)


# Cập nhật loại phòng theo id
def update_room_category(
    session: Session,
    category_id: UUID,
    new_category: RoomCategoryCreate,
) -> Optional[RoomCategoryResponse]:
    stmt = session.query(RoomCategory).where(RoomCategory.id == category_id)
    category_updated = session.scalars(stmt).one_or_none()
    if category_updated is None:
        return None
    for key, value in new_category.model_dump().items():
        setattr(category_updated, key, value)
    session.commit()
    session.refresh(category_updated)
    return RoomCategoryResponse.model_validate(category_updated)
