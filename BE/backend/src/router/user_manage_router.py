from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, Query

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.services import User_manage_service

router = APIRouter(prefix="/admin/user", tags=["UserManage"])

@router.get("/list")
def list_users(
    type: str = Query("TENANT"), 
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    if type == "TENANT":
        return User_manage_service.get_all_active_users(session)
    elif type == "LANDLORD":
        return User_manage_service.get_active_landlords(session)
    elif type == "PENDING":
        return User_manage_service.get_pending_users(session)
    return []