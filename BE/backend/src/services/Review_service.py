from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.review import ReviewCreate, ReviewResponse
from src.models.Review import Review
from uuid import UUID


# Lấy thông tin 1 đánh giá theo id
def get_review(session: Session, review_id: UUID) -> Optional[ReviewResponse]:
    stmt = session.query(Review).where(Review.id == review_id)
    review = session.scalars(stmt).one_or_none()
    if review is None:
        return None
    return ReviewResponse.model_validate(review)


# Lấy danh sách đánh giá (có thể lọc theo roomId hoặc houseId)
def get_reviews(
    session: Session,
    room_id: Optional[UUID] = None,
    house_id: Optional[UUID] = None,
    tenant_id: Optional[UUID] = None,
) -> List[ReviewResponse]:
    stmt = session.query(Review)
    if room_id is not None:
        stmt = stmt.where(Review.roomId == room_id)
    if house_id is not None:
        stmt = stmt.where(Review.houseId == house_id)
    if tenant_id is not None:
        stmt = stmt.where(Review.tenantId == tenant_id)
    reviews = session.scalars(stmt).all()
    return [ReviewResponse.model_validate(r) for r in reviews]


# Thêm đánh giá mới (gắn tenantId)
def add_review(
    session: Session,
    review_create: ReviewCreate,
    tenant_id: UUID,
) -> ReviewResponse:
    review = Review(**review_create.model_dump(), tenantId=tenant_id)
    session.add(review)
    session.commit()
    session.refresh(review)
    return ReviewResponse.model_validate(review)


# Xóa đánh giá theo id
def delete_review(session: Session, review_id: UUID) -> Optional[ReviewResponse]:
    stmt = session.query(Review).where(Review.id == review_id)
    review_deleted = session.scalars(stmt).one_or_none()
    if review_deleted is None:
        return None
    session.delete(review_deleted)
    session.commit()
    return ReviewResponse.model_validate(review_deleted)


# Cập nhật đánh giá theo id
def update_review(
    session: Session,
    review_id: UUID,
    new_review: ReviewCreate,
) -> Optional[ReviewResponse]:
    stmt = session.query(Review).where(Review.id == review_id)
    review_updated = session.scalars(stmt).one_or_none()
    if review_updated is None:
        return None
    for key, value in new_review.model_dump().items():
        setattr(review_updated, key, value)
    session.commit()
    session.refresh(review_updated)
    return ReviewResponse.model_validate(review_updated)
