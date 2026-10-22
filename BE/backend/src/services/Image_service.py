from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.image import ImageCreate, ImageResponse
from src.models.Image import Image
from uuid import UUID


# Lấy thông tin 1 hình ảnh theo id
def get_image(session: Session, image_id: UUID) -> Optional[ImageResponse]:
    stmt = session.query(Image).where(Image.id == image_id)
    image = session.scalars(stmt).one_or_none()
    if image is None:
        return None
    return ImageResponse.model_validate(image)


# Lấy danh sách ảnh (có thể lọc theo roomId, houseId, ticketId, hoặc userId)
def get_images(
    session: Session,
    room_id: Optional[UUID] = None,
    house_id: Optional[UUID] = None,
    ticket_id: Optional[UUID] = None,
    user_id: Optional[UUID] = None,
) -> List[ImageResponse]:
    stmt = session.query(Image)
    if room_id is not None:
        stmt = stmt.where(Image.roomId == room_id)
    if house_id is not None:
        stmt = stmt.where(Image.houseId == house_id)
    if ticket_id is not None:
        stmt = stmt.where(Image.ticketId == ticket_id)
    if user_id is not None:
        stmt = stmt.where(Image.userId == user_id)
    images = session.scalars(stmt).all()
    return [ImageResponse.model_validate(img) for img in images]


# Lưu hình ảnh mới
def add_image(session: Session, image_create: ImageCreate) -> ImageResponse:
    image = Image(**image_create.model_dump())
    session.add(image)
    session.commit()
    session.refresh(image)
    return ImageResponse.model_validate(image)


# Xóa ảnh theo id
def delete_image(session: Session, image_id: UUID) -> Optional[ImageResponse]:
    stmt = session.query(Image).where(Image.id == image_id)
    image_deleted = session.scalars(stmt).one_or_none()
    if image_deleted is None:
        return None
    session.delete(image_deleted)
    session.commit()
    return ImageResponse.model_validate(image_deleted)


# Cập nhật thông tin ảnh theo id
def update_image(
    session: Session,
    image_id: UUID,
    new_image: ImageCreate,
) -> Optional[ImageResponse]:
    stmt = session.query(Image).where(Image.id == image_id)
    image_updated = session.scalars(stmt).one_or_none()
    if image_updated is None:
        return None
    for key, value in new_image.model_dump().items():
        setattr(image_updated, key, value)
    session.commit()
    session.refresh(image_updated)
    return ImageResponse.model_validate(image_updated)
