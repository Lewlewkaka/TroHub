from typing import Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.router.auth_router import get_current_user, require_role
from src.models.User import User
from src.services import Notify_service as Notification_service
from src.services import Reminder_service

router = APIRouter(prefix="/notifications", tags=["Notifications"])


class SendNotificationRequest(BaseModel):
    title: str
    content: str
    type: str = "ANNOUNCEMENT"
    receiverIds: list[UUID]


@router.get("")
def list_notifications(
    limit: int = Query(100, le=200),
    scope: Optional[str] = Query("received"),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        if current_user.role == "LANDLORD":
            Reminder_service.check_subscription_reminder(session, current_user.id)

        Reminder_service.check_overdue_invoice_reminders(session, current_user)

        if scope == "sent":
            notifs = Notification_service.get_notifications(
                session, sender_id=current_user.id, limit=limit
            )
        elif scope == "received" or scope is None:
            notifs = Notification_service.get_notifications(
                session, receiver_id=current_user.id, limit=limit
            )
        else:
            # scope == "all": lấy cả thông báo đã gửi và đã nhận của user hiện tại
            notifs = Notification_service.get_notifications(
                session, user_id=current_user.id, limit=limit
            )
        return notifs
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")


@router.get("/unread-count")
def unread_count(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        if current_user.role == "LANDLORD":
            Reminder_service.check_subscription_reminder(session, current_user.id)

        Reminder_service.check_overdue_invoice_reminders(session, current_user)

        return {"count": Notification_service.get_unread_count(session, current_user.id)}
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")


@router.patch("/{notif_id}/read")
def mark_read(
    notif_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Notification_service.mark_read(session, notif_id, current_user.id)
    except PermissionError as e:
        raise HTTPException(403, str(e))
    except ValueError as e:
        raise HTTPException(404, str(e))
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")


@router.patch("/read-all")
def mark_all_read(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    try:
        return Notification_service.mark_all_read(session, current_user.id)
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")


@router.get("/recipients")
def get_recipients(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN", "LANDLORD")),
):
    try:
        return Notification_service.get_recipients(session, current_user)
    except PermissionError as e:
        raise HTTPException(403, str(e))
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")


@router.post("", status_code=201)
def send_notification(
    data: SendNotificationRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN", "LANDLORD")),
):
    try:
        return Notification_service.send_notifications(
            session,
            sender=current_user,
            receiver_ids=data.receiverIds,
            title=data.title,
            content=data.content,
            type=data.type,
        )
    except PermissionError as e:
        raise HTTPException(403, str(e))
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")

@router.post("/remind-unpaid")
def remind_unpaid_landlords_endpoint(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        return Reminder_service.notify_all_unpaid_landlord(session, current_user)
    except PermissionError as e:
        raise HTTPException(403, str(e))
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")

@router.post("/remind-unpaid-tenants")
def remind_unpaid_tenants_endpoint(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Reminder_service.notify_all_unpaid_tenant(session, current_user)
    except PermissionError as e:
        raise HTTPException(403, str(e))
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Lỗi: {str(e)}")