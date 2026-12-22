from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from src.config.database import engine, get_session
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.User import User
from src.router.auth_router import require_role
from src.services import Landlord_freeze_service, Reminder_service

router = APIRouter(prefix="/subscription", tags=["Subscriptions"])

RENEW_EXTENSION_DAYS = 180


class RenewRequest(BaseModel):
    packageId: UUID
    paymentMethod: Optional[str] = "Chuyển khoản"
    proofUrl: Optional[str] = None


def ensure_subscription_payment_proof_column() -> None:
    """Thêm cột proofUrl cho DB cũ (idempotent, chạy lúc khởi động)."""
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as connection:
        connection.exec_driver_sql(
            'ALTER TABLE "SubscriptionPayment" '
            'ADD COLUMN IF NOT EXISTS "proofUrl" TEXT'
        )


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
    """Ghi nhận gia hạn/đổi gói và mở lại dữ liệu phòng đang tạm đóng.

    - Gia hạn cùng gói hiện tại: tạo Subscription mới bắt đầu từ endDate của
      gói cũ và cộng thêm 180 ngày (6 tháng); các gói ACTIVE cũ chuyển EXPIRED.
    - Đổi/nâng gói khác: tạo Subscription mới từ thời điểm hiện tại theo
      durationDays của gói mới.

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

    previous = (
        max(old_subscriptions, key=lambda item: item.endDate)
        if old_subscriptions
        else session.scalar(
            select(Subscription)
            .where(Subscription.landlordId == current_user.id)
            .order_by(Subscription.endDate.desc(), Subscription.createdAt.desc())
        )
    )

    is_same_package_renewal = (
        previous is not None and previous.packageId == package.id
    )
    if is_same_package_renewal:
        previous_end = previous.endDate or now
        compare_now = (
            datetime.now(previous_end.tzinfo)
            if previous_end.tzinfo is not None
            else now
        )
        new_end = previous_end + timedelta(days=RENEW_EXTENSION_DAYS)
        if new_end <= compare_now:
            start_date = compare_now
            end_date = compare_now + timedelta(days=RENEW_EXTENSION_DAYS)
        else:
            start_date = previous_end
            end_date = new_end
    else:
        start_date = now
        end_date = now + timedelta(days=max(package.durationDays, 1))

    for old in old_subscriptions:
        old.status = "EXPIRED"

    subscription = Subscription(
        landlordId=current_user.id,
        packageId=package.id,
        startDate=start_date,
        endDate=end_date,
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
        proofUrl=payload.proofUrl,
    )
    session.add(payment)
    session.commit()
    session.refresh(payment)

    Landlord_freeze_service.sync_landlord_freeze_state(session, current_user.id)
    result = Reminder_service.check_subscription_reminder(session, current_user.id)
    result["paymentMethod"] = payment.paymentMethod
    result["paymentAmount"] = float(payment.amount)
    result["paymentProof"] = payment.proofUrl
    return result
