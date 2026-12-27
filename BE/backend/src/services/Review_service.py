from sqlalchemy import func, select
from sqlalchemy.orm import Session
from uuid import UUID
from fastapi import HTTPException

from src.models.Review import Review
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.House import House
from src.models.Room import Room
from src.models.User import User
from src.schema.review import ReviewCreate

# Endpoint: POST /review/ — Review_router.post_review
# Việc làm: Khách đánh giá phòng: chỉ người đang thuê, 1 lần/phòng, chặn review trùng.
def create_review(session: Session, tenant_id: UUID, data: ReviewCreate):
    # 1. Check xem Tenant có Hợp đồng active với phòng này không?
    is_renting = session.scalar(
        select(Contract.id)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .where(
            Contract.roomId == data.roomId,
            ContractTenant.tenantId == tenant_id,
            ContractTenant.isActive.is_(True),
            Contract.isActive == True
        )
    )
    if not is_renting:
        raise HTTPException(403, "Bạn chỉ có thể đánh giá phòng mình đang thuê!")

    # 2. Check xem đã đánh giá phòng này chưa
    already_reviewed = session.scalar(
        select(Review.id).where(
            Review.roomId == data.roomId,
            Review.tenantId == tenant_id,
        )
    )
    if already_reviewed:
        raise HTTPException(409, "Bạn đã đánh giá phòng này rồi")

    # 2. Tạo review
    house_id = data.houseId
    if house_id is None and data.roomId is not None:
        house_id = session.scalar(
            select(Room.houseId).where(Room.id == data.roomId)
        )

    new_review = Review(
        tenantId=tenant_id,
        roomId=data.roomId,
        houseId=house_id,
        rating=data.rating,
        comment=data.comment
    )
    session.add(new_review)
    session.commit()
    session.refresh(new_review)
    return new_review

# Endpoint: GET /review/room/{room_id} — Review_router.get_reviews
# Việc làm: Danh sách đánh giá của 1 phòng kèm tên người đánh giá.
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

# Endpoint: GET /review/me — Review_router.get_my_reviews
# Việc làm: Danh sách đánh giá do chính khách thuê viết.
def get_tenant_reviews(session: Session, tenant_id: UUID):
    stmt = (
        select(
            Review,
            Room.name.label("room_name"),
            House.name.label("house_name"),
        )
        .outerjoin(Room, Room.id == Review.roomId)
        .outerjoin(House, House.id == func.coalesce(Review.houseId, Room.houseId))
        .where(Review.tenantId == tenant_id)
        .order_by(Review.createdAt.desc())
    )
    results = session.execute(stmt).all()

    return [
        {
            "id": r.Review.id,
            "rating": r.Review.rating,
            "comment": r.Review.comment,
            "roomId": r.Review.roomId,
            "roomName": r.room_name,
            "houseName": r.house_name,
            "createdAt": r.Review.createdAt,
        }
        for r in results
    ]