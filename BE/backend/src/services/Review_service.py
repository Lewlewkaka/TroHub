from sqlalchemy import select
from sqlalchemy.orm import Session
from uuid import UUID
from fastapi import HTTPException

from src.models.Review import Review
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.User import User
from src.schema.review import ReviewCreate

def create_review(session: Session, tenant_id: UUID, data: ReviewCreate):
    # 1. Check xem Tenant có Hợp đồng active với phòng này không?
    is_renting = session.scalar(
        select(Contract.id)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .where(
            Contract.roomId == data.roomId,
            ContractTenant.tenantId == tenant_id,
            Contract.isActive == True
        )
    )
    if not is_renting:
        raise HTTPException(403, "Bạn chỉ có thể đánh giá phòng mình đang thuê!")

    # 2. Tạo review
    new_review = Review(
        tenantId=tenant_id,
        roomId=data.roomId,
        rating=data.rating,
        comment=data.comment
    )
    session.add(new_review)
    session.commit()
    session.refresh(new_review)
    return new_review

def get_room_reviews(session: Session, room_id: UUID):
    # Lấy danh sách review kèm tên người đánh giá
    stmt = (
        select(Review, User.name.label("tenant_name"))
        .join(User, User.id == Review.tenantId)
        .where(Review.roomId == room_id)
        .order_by(Review.createdAt.desc())
    )
    results = session.execute(stmt).all()
    
    return [
        {
            "id": r.Review.id,
            "rating": r.Review.rating,
            "comment": r.Review.comment,
            "tenantName": r.tenant_name,
            "createdAt": r.Review.createdAt
        } for r in results
    ]