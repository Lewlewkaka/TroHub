from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from src.config.database import get_session
from src.models.User import User
from src.router.auth_router import require_role
from src.services import Reminder_service

router = APIRouter(prefix="/subscription", tags=["Subscriptions"])


class AutoRenewUpdate(BaseModel):
    enabled: bool


@router.get("/my")
def get_my_subscription(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Reminder_service.check_subscription_reminder(session, current_user.id)
    except Exception as e:
        raise HTTPException(500, f"Lỗi gói dịch vụ: {str(e)}")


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
