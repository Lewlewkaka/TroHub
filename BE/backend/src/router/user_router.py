import re
from datetime import date, datetime
from typing import List, Optional
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy import select
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import get_current_user, require_role
from src.models.User import User
from src.models.Image import Image
from src.schema.user import Create_User, Response_User, Update_Profile, TenantCreate
from src.services import User_service, User_manage_service

User_router = APIRouter(
    prefix="/api/user",
    tags=["user"]
)

@User_router.get("/me")
def get_my_profile(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    detail = User_manage_service.get_user_detail(session, current_user.id)
    return detail


class AvatarUpdate(BaseModel):
    avatarUrl: str


@User_router.put("/me/avatar")
def update_my_avatar(
    payload: AvatarUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    existing = session.scalars(
        select(Image).where(Image.userId == current_user.id)
    ).first()

    if existing:
        existing.url = payload.avatarUrl
        session.add(existing)
    else:
        new_image = Image(
            url=payload.avatarUrl,
            userId=current_user.id,
        )
        session.add(new_image)

    session.commit()
    return {"message": "Cập nhật avatar thành công", "avatarUrl": payload.avatarUrl}


PHONE_PATTERN = re.compile(r"^0[0-9]{9}$")
CCCD_PATTERN = re.compile(r"^[0-9]{12}$")
ALLOWED_GENDERS = {"Nam", "Nữ", "Khác"}


def _min_age_cutoff(today: date, years: int = 16) -> date:
    try:
        return today.replace(year=today.year - years)
    except ValueError:
        # 29/02 khi năm cách đây không nhuận
        return today.replace(year=today.year - years, day=28)


@User_router.put("/me", response_model=Response_User)
def update_my_profile(
    payload: Update_Profile,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    data = payload.model_dump(exclude_unset=True)
    errors = []

    if "name" in data:
        name = (data["name"] or "").strip()
        if not name:
            errors.append("Họ và tên không được để trống")
        data["name"] = name

    if "phone" in data:
        phone = (data["phone"] or "").strip() or None
        if phone is not None and not PHONE_PATTERN.fullmatch(phone):
            errors.append(
                "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0 (VD: 0912345678)"
            )
        data["phone"] = phone

    if "cccd" in data:
        cccd = (data["cccd"] or "").strip() or None
        if cccd is not None and not CCCD_PATTERN.fullmatch(cccd):
            errors.append("Số CCCD phải gồm đúng 12 chữ số")
        data["cccd"] = cccd

    if "gender" in data:
        gender = (data["gender"] or "").strip() or None
        if gender is not None and gender not in ALLOWED_GENDERS:
            errors.append("Giới tính chỉ có thể là Nam, Nữ hoặc Khác")
        data["gender"] = gender

    if "dob" in data and data["dob"] is not None:
        dob = data["dob"]
        dob_date = dob.date() if isinstance(dob, datetime) else dob
        if dob_date > _min_age_cutoff(date.today()):
            errors.append("Ngày sinh không hợp lệ: khách thuê phải từ đủ 16 tuổi trở lên")

    for key in ("cccdIssuePlace", "address", "bio"):
        if key in data and isinstance(data[key], str):
            data[key] = data[key].strip() or None

    if errors:
        raise HTTPException(status_code=400, detail="; ".join(errors))

    for key, value in data.items():
        setattr(current_user, key, value)

    try:
        session.commit()
    except IntegrityError as error:
        session.rollback()
        raise HTTPException(
            status_code=400,
            detail="Thông tin cá nhân không hợp lệ, vui lòng kiểm tra lại",
        ) from error

    session.refresh(current_user)
    return Response_User.model_validate(current_user)

@User_router.get("/get4landlord/{landlord_id}")
def get_tenant_for_landlord(
    landlord_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "SUPER_ADMIN" and str(current_user.id) != str(landlord_id):
        raise HTTPException(403, "Không có quyền xem người thuê của chủ trọ này")

    return User_manage_service.landlord_get_all_active_users(session, landlord_id)


@User_router.get("/tenant-accounts")
def list_tenant_accounts(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    return User_manage_service.get_tenant_accounts_for_landlord(
        session, current_user.id
    )


@User_router.post("/tenant-accounts", status_code=201)
def create_tenant_account(
    payload: TenantCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return User_manage_service.create_tenant_for_landlord(
            session, current_user.id, payload
        )
    except PermissionError as error:
        raise HTTPException(403, str(error))
    except ValueError as error:
        raise HTTPException(400, str(error))


@User_router.get("/tenant-accounts/{tenant_id}")
def get_tenant_account(
    tenant_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    detail = User_manage_service.get_tenant_detail_for_landlord(
        session, current_user.id, tenant_id
    )
    if detail is None:
        raise HTTPException(404, "Không tìm thấy người thuê")
    return detail


@User_router.patch("/tenant-accounts/{tenant_id}/status")
def update_tenant_account_status(
    tenant_id: UUID,
    body: dict,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    try:
        return User_manage_service.set_tenant_account_status(
            session, current_user.id, tenant_id, body.get("status")
        )
    except PermissionError as error:
        raise HTTPException(403, str(error))
    except ValueError as error:
        raise HTTPException(400, str(error))


@User_router.get("/{user_id}", response_model=Response_User)
def get_one_user(
    user_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):

    if current_user.role != "SUPER_ADMIN" and str(current_user.id) != str(user_id):
        raise HTTPException(403, "Không có quyền xem user này")

    user = User_service.get_user(session, user_id)
    if user is None:
        raise HTTPException(404, "User not found")
    return user

@User_router.get("/", response_model=List[Response_User])
def get_all_user(
    role: Optional[str] = Query(None, description="LANDLORD | TENANT | SUPER_ADMIN"),
    status_filter: Optional[str] = Query(None, alias="status", description="ACTIVE | PENDING | SUSPENDED | BANNED"),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    users = User_service.get_users(session)
    if role:
        users = [u for u in users if u.role == role]
    if status_filter:
        users = [u for u in users if u.status == status_filter]
    return users

@User_router.post("/", response_model=Response_User, status_code=201)
def add_user(
    user: Create_User,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    return User_service.add_user(session, user)

@User_router.delete("/{user_id}", response_model=Response_User)
def delete_user(
    user_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    if str(user_id) == str(current_user.id):
        raise HTTPException(400, "Không thể tự xóa chính mình")

    user_deleted = User_service.delete_user(session, user_id)
    if user_deleted is None:
        raise HTTPException(404, "User not found")
    return user_deleted

@User_router.put("/{user_id}", response_model=Response_User)
def update_user(
    user_id: UUID,
    newUser: Create_User,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("SUPER_ADMIN")),
):
    user_updated = User_service.update_user(session, user_id, newUser)
    if user_updated is None:
        raise HTTPException(404, "User not found")
    return user_updated