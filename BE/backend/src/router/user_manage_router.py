from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, Query, HTTPException
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.services import User_manage_service

router = APIRouter(prefix="/admin/user", tags=["UserManage"])


# ⚠️ QUAN TRỌNG: /list phải khai báo TRƯỚC /{user_id}
# Nếu không, FastAPI sẽ match /admin/user/list thành /admin/user/{user_id="list"}
# → crash vì "list" không phải UUID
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


@router.get("/{user_id}")
def get_user_detail_endpoint(
    user_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    # Validate format UUID trước — tránh db.get() crash DataError
    try:
        UUID(user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user ID format")

    result = User_manage_service.get_user_detail(session, user_id)
    if result is None:
        raise HTTPException(status_code=404, detail="User not found")
    return result


@router.patch("/{user_id}/status")
def update_user_status_endpoint(
    user_id: str,
    body: dict,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    new_status = body.get("status")
    if new_status not in ("ACTIVE", "SUSPENDED", "BANNED"):
        raise HTTPException(status_code=400, detail="Invalid status")

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Không cho admin tự khóa chính mình
    if str(user.id) == str(current_user.id):
        raise HTTPException(status_code=400, detail="Không thể tự khóa chính mình")

    user.status = new_status
    session.commit()
    return {"id": str(user.id), "status": user.status}