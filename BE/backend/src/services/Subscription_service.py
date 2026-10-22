from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.subcription import SubscriptionCreate, SubscriptionResponse
from src.models.Subcription import Subscription
from uuid import UUID


# Lấy thông tin 1 lượt đăng ký gói theo id
def get_subscription(session: Session, subscription_id: UUID) -> Optional[SubscriptionResponse]:
    stmt = session.query(Subscription).where(Subscription.id == subscription_id)
    sub = session.scalars(stmt).one_or_none()
    if sub is None:
        return None
    return SubscriptionResponse.model_validate(sub)


# Lấy danh sách đăng ký gói (có thể lọc theo landlordId hoặc status)
def get_subscriptions(
    session: Session,
    landlord_id: Optional[UUID] = None,
    status: Optional[str] = None,
) -> List[SubscriptionResponse]:
    stmt = session.query(Subscription)
    if landlord_id is not None:
        stmt = stmt.where(Subscription.landlordId == landlord_id)
    if status is not None:
        stmt = stmt.where(Subscription.status == status)
    subs = session.scalars(stmt).all()
    return [SubscriptionResponse.model_validate(s) for s in subs]


# Thêm lượt đăng ký gói mới
def add_subscription(session, subscription_create: SubscriptionCreate):
    # Bước 1: Set tất cả sub ACTIVE cũ của landlord thành EXPIRED
    old_subs = session.query(Subscription).where(
        Subscription.landlordId == subscription_create.landlordId,
        Subscription.status == "ACTIVE",
    ).all()
    for old in old_subs:
        old.status = "EXPIRED"
    
    sub = Subscription(**subscription_create.model_dump())
    session.add(sub)
    session.commit()
    session.refresh(sub)
    return SubscriptionResponse.model_validate(sub)


# Xóa lượt đăng ký theo id
def delete_subscription(
    session: Session,
    subscription_id: UUID,
) -> Optional[SubscriptionResponse]:
    stmt = session.query(Subscription).where(Subscription.id == subscription_id)
    sub_deleted = session.scalars(stmt).one_or_none()
    if sub_deleted is None:
        return None
    session.delete(sub_deleted)
    session.commit()
    return SubscriptionResponse.model_validate(sub_deleted)


# Cập nhật thông tin gói đăng ký theo id
def update_subscription(
    session: Session,
    subscription_id: UUID,
    new_subscription: SubscriptionCreate,
) -> Optional[SubscriptionResponse]:
    stmt = session.query(Subscription).where(Subscription.id == subscription_id)
    sub_updated = session.scalars(stmt).one_or_none()
    if sub_updated is None:
        return None
    for key, value in new_subscription.model_dump().items():
        setattr(sub_updated, key, value)
    session.commit()
    session.refresh(sub_updated)
    return SubscriptionResponse.model_validate(sub_updated)
