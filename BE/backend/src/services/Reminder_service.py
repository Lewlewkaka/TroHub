from datetime import datetime
from uuid import UUID
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from src.models.Notification import Notification
from src.models.Package import Package
from src.models.Subcription import Subscription
from src.models.Room import Room

REMINDER_DAYS = (7, 3, 1, 0)


def _get_active_subscription(session: Session, landlord_id: UUID):
    return session.scalar(
        select(Subscription)
        .where(
            Subscription.landlordId == landlord_id,
            Subscription.status == "ACTIVE",
        )
        .order_by(Subscription.endDate.desc())
    )


def _days_left(end_date: datetime) -> int:
    return (end_date.date() - datetime.utcnow().date()).days


def _reminder_content(package_name: str, end_date: datetime, days_left: int) -> tuple[str, str]:
    end_text = end_date.strftime("%d/%m/%Y")

    if days_left > 0:
        title = f"{package_name} sắp hết hạn"
        content = (
            f"{package_name} sẽ hết hạn sau {days_left} ngày ({end_text}). "
            "Vui lòng gia hạn để tiếp tục thêm phòng và sử dụng hệ thống."
        )
    elif days_left == 0:
        title = f"{package_name} hết hạn hôm nay"
        content = (
            f"{package_name} hết hạn hôm nay ({end_text}). "
            "Vui lòng gia hạn để tiếp tục sử dụng."
        )
    else:
        title = f"{package_name} đã hết hạn"
        content = (
            f"{package_name} đã hết hạn từ ngày {end_text}. "
            "Vui lòng gia hạn để tiếp tục sử dụng."
        )

    return title, content


def _create_reminder(session: Session, landlord_id: UUID, title: str, content: str) -> bool:
    exists = session.scalar(
        select(Notification.id).where(
            Notification.receiverId == landlord_id,
            Notification.type == "BILLING",
            Notification.title == title,
            Notification.content == content,
        )
    )
    if exists is not None:
        return False

    session.add(
        Notification(
            title=title,
            content=content,
            type="BILLING",
            receiverId=landlord_id,
        )
    )
    session.commit()
    return True


def _subscription_summary(session: Session, subscription, reminder_created: bool = False) -> dict:
    package = session.get(Package, subscription.packageId)
    used_rooms = session.scalar(
        select(func.count(Room.id)).where(Room.landlordId == subscription.landlordId)
    )

    return {
        "hasSubscription": True,
        "packageName": package.name if package else "Gói dịch vụ",
        "startDate": subscription.startDate.isoformat() if subscription.startDate else None,
        "endDate": subscription.endDate.isoformat() if subscription.endDate else None,
        "status": subscription.status,
        "autoRenew": bool(subscription.autoRenew),
        "daysLeft": _days_left(subscription.endDate),
        "maxRooms": package.maxRooms if package else 0,
        "maxHouses": package.maxHouses if package else 0,
        "usedRooms": used_rooms,
        "reminderCreated": reminder_created,
    }


def set_auto_renew(session: Session, landlord_id: UUID, enabled: bool) -> dict:
    subscription = _get_active_subscription(session, landlord_id)
    if subscription is None:
        raise ValueError("Không có gói dịch vụ đang hoạt động")

    subscription.autoRenew = enabled
    session.commit()
    return _subscription_summary(session, subscription)


def check_subscription_reminder(session: Session, landlord_id: UUID) -> dict:
    subscription = _get_active_subscription(session, landlord_id)

    if subscription is None:
        latest = session.scalar(
            select(Subscription)
            .where(Subscription.landlordId == landlord_id)
            .order_by(Subscription.endDate.desc())
        )
        if latest is None:
            return {"hasSubscription": False}
        return _subscription_summary(session, latest)

    package = session.get(Package, subscription.packageId)
    package_name = package.name if package else "Gói dịch vụ"
    days_left = _days_left(subscription.endDate)
    reminder_created = False

    if days_left < 0:
        title, content = _reminder_content(package_name, subscription.endDate, days_left)
        reminder_created = _create_reminder(session, landlord_id, title, content)
        subscription.status = "EXPIRED"
        session.commit()
    elif days_left in REMINDER_DAYS:
        title, content = _reminder_content(package_name, subscription.endDate, days_left)
        reminder_created = _create_reminder(session, landlord_id, title, content)

    return _subscription_summary(session, subscription, reminder_created)
