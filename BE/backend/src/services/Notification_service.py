from typing import List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.notification import NotificationCreate, NotificationResponse
from src.models.Notification import Notification


# Lấy thông tin 1 thông báo theo id
def get_notification(session: Session, notification_id: UUID) -> Optional[NotificationResponse]:
    notif = session.get(Notification, notification_id)
    if notif is None:
        return None
    return NotificationResponse.model_validate(notif)


# Lấy danh sách thông báo (có thể lọc theo người nhận receiverId hoặc trạng thái đã đọc isRead)
def get_notifications(
    session: Session,
    receiver_id: Optional[UUID] = None,
    is_read: Optional[bool] = None,
) -> List[NotificationResponse]:
    stmt = select(Notification)
    if receiver_id is not None:
        stmt = stmt.where(Notification.receiverId == receiver_id)
    if is_read is not None:
        stmt = stmt.where(Notification.isRead == is_read)
    notifs = session.scalars(stmt).all()
    return [NotificationResponse.model_validate(n) for n in notifs]


# Tạo thông báo mới
def add_notification(
    session: Session,
    notification_create: NotificationCreate,
    sender_id: Optional[UUID] = None,
) -> NotificationResponse:
    notif = Notification(**notification_create.model_dump(), senderId=sender_id)
    session.add(notif)
    session.commit()
    session.refresh(notif)
    return NotificationResponse.model_validate(notif)


# Xóa thông báo theo id
def delete_notification(session: Session, notification_id: UUID) -> Optional[NotificationResponse]:
    notif_deleted = session.get(Notification, notification_id)
    if notif_deleted is None:
        return None

    # Snapshot TRƯỚC khi xóa: sau commit object bị expire, đọc lại field sẽ ném ObjectDeletedError
    deleted = NotificationResponse.model_validate(notif_deleted)

    session.delete(notif_deleted)
    session.commit()
    return deleted


# Cập nhật thông báo theo id
def update_notification(
    session: Session,
    notification_id: UUID,
    new_notification: NotificationCreate,
) -> Optional[NotificationResponse]:
    notif_updated = session.get(Notification, notification_id)
    if notif_updated is None:
        return None
    try:
        for key, value in new_notification.model_dump().items():
            setattr(notif_updated, key, value)
        session.commit()
        session.refresh(notif_updated)
        return NotificationResponse.model_validate(notif_updated)
    except Exception:
        session.rollback()
        raise