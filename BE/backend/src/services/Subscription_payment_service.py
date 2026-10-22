from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.subcription_payment import (
    SubscriptionPaymentCreate,
    SubscriptionPaymentResponse,
)
from src.models.Subcription_payment import SubscriptionPayment
from uuid import UUID


# Lấy thông tin 1 giao dịch thanh toán gói cước theo id
def get_subscription_payment(
    session: Session,
    payment_id: UUID,
) -> Optional[SubscriptionPaymentResponse]:
    stmt = session.query(SubscriptionPayment).where(SubscriptionPayment.id == payment_id)
    payment = session.scalars(stmt).one_or_none()
    if payment is None:
        return None
    return SubscriptionPaymentResponse.model_validate(payment)


# Lấy danh sách thanh toán (có thể lọc theo subscriptionId hoặc status)
def get_subscription_payments(
    session: Session,
    subscription_id: Optional[UUID] = None,
    status: Optional[str] = None,
) -> List[SubscriptionPaymentResponse]:
    stmt = session.query(SubscriptionPayment)
    if subscription_id is not None:
        stmt = stmt.where(SubscriptionPayment.subscriptionId == subscription_id)
    if status is not None:
        stmt = stmt.where(SubscriptionPayment.status == status)
    payments = session.scalars(stmt).all()
    return [SubscriptionPaymentResponse.model_validate(p) for p in payments]


# Tạo giao dịch thanh toán gói cước mới
def add_subscription_payment(
    session: Session,
    payment_create: SubscriptionPaymentCreate,
) -> SubscriptionPaymentResponse:
    payment = SubscriptionPayment(**payment_create.model_dump())
    session.add(payment)
    session.commit()
    session.refresh(payment)
    return SubscriptionPaymentResponse.model_validate(payment)


# Xóa giao dịch thanh toán theo id
def delete_subscription_payment(
    session: Session,
    payment_id: UUID,
) -> Optional[SubscriptionPaymentResponse]:
    stmt = session.query(SubscriptionPayment).where(SubscriptionPayment.id == payment_id)
    payment_deleted = session.scalars(stmt).one_or_none()
    if payment_deleted is None:
        return None
    session.delete(payment_deleted)
    session.commit()
    return SubscriptionPaymentResponse.model_validate(payment_deleted)


# Cập nhật thông tin giao dịch thanh toán theo id
def update_subscription_payment(
    session: Session,
    payment_id: UUID,
    new_payment: SubscriptionPaymentCreate,
) -> Optional[SubscriptionPaymentResponse]:
    stmt = session.query(SubscriptionPayment).where(SubscriptionPayment.id == payment_id)
    payment_updated = session.scalars(stmt).one_or_none()
    if payment_updated is None:
        return None
    for key, value in new_payment.model_dump().items():
        setattr(payment_updated, key, value)
    session.commit()
    session.refresh(payment_updated)
    return SubscriptionPaymentResponse.model_validate(payment_updated)
