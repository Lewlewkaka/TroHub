from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import APIRouter, Depends, Query, HTTPException
from pydantic import BaseModel, EmailStr, Field
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import require_role
from src.models.User import User
from src.services import User_manage_service

router = APIRouter(prefix="/admin/user", tags=["UserManage"])


class AdminAccountCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


@router.get("/admins")
def list_admin_accounts(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    return User_manage_service.get_admin_accounts(session)


@router.post("/admins", status_code=201)
def create_admin_account_endpoint(
    body: AdminAccountCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        return User_manage_service.create_admin_account(
            session, body.name, str(body.email), body.password
        )
    except ValueError as e:
        msg = str(e)
        status_code = 409 if "đã được đăng ký" in msg else 400
        raise HTTPException(status_code=status_code, detail=msg)
    except IntegrityError:
        session.rollback()
        raise HTTPException(status_code=409, detail="Email này đã được đăng ký")


@router.delete("/admins/{admin_id}")
def delete_admin_account_endpoint(
    admin_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        parsed_id = UUID(admin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid admin ID format")

    try:
        return User_manage_service.delete_admin_account(
            session, current_user.id, parsed_id
        )
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Không thể xóa tài khoản admin đang có dữ liệu liên kết",
        )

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


    if str(user.id) == str(current_user.id):
        raise HTTPException(status_code=400, detail="Không thể tự khóa chính mình")

    user.status = new_status
    session.commit()
    return {"id": str(user.id), "status": user.status}