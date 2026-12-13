from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from src.config.database import get_session
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.User import User
from src.router.auth_router import require_role
from src.services import Landlord_freeze_service, Reminder_service

router = APIRouter(prefix="/subscription", tags=["Subscriptions"])


class AutoRenewUpdate(BaseModel):
    enabled: bool


class RenewRequest(BaseModel):
    packageId: UUID
    paymentMethod: Optional[str] = "Chuyển khoản"


@router.get("/my")
def get_my_subscription(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Reminder_service.check_subscription_reminder(session, current_user.id)
    except Exception as e:
        raise HTTPException(500, f"Lỗi gói dịch vụ: {str(e)}")


@router.post("/renew")
def renew_subscription(
    payload: RenewRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    """Ghi nhận gia hạn gói và mở lại dữ liệu phòng đang tạm đóng.

    Hệ thống demo chưa tích hợp cổng thanh toán, nên giao dịch được ghi nhận
    ngay với trạng thái COMPLETED. Khi tích hợp cổng thật, chỉ cần thay phần
    tạo SubscriptionPayment bằng callback xác nhận thanh toán.
    """
    package = session.get(Package, payload.packageId)
    if package is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy gói dịch vụ")

    now = datetime.now()
    old_subscriptions = session.scalars(
        select(Subscription).where(
            Subscription.landlordId == current_user.id,
            Subscription.status == "ACTIVE",
        )
    ).all()
    for old in old_subscriptions:
        old.status = "EXPIRED"

    subscription = Subscription(
        landlordId=current_user.id,
        packageId=package.id,
        startDate=now,
        endDate=now + timedelta(days=max(package.durationDays, 1)),
        status="ACTIVE",
        autoRenew=True,
    )
    session.add(subscription)
    session.flush()

    payment = SubscriptionPayment(
        subscriptionId=subscription.id,
        amount=package.price,
        paymentMethod=payload.paymentMethod or "Chuyển khoản",
        status="COMPLETED",
    )
    session.add(payment)
    session.commit()
    session.refresh(payment)

    Landlord_freeze_service.sync_landlord_freeze_state(session, current_user.id)
    result = Reminder_service.check_subscription_reminder(session, current_user.id)
    result["paymentMethod"] = payment.paymentMethod
    result["paymentAmount"] = float(payment.amount)
    return result


@router.patch("/auto-renew")
def update_auto_renew(
    payload: AutoRenewUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Reminder_service.set_auto_renew(
            session, current_user.id, payload.enabled
        )
    except ValueError as error:
        raise HTTPException(409, str(error))
