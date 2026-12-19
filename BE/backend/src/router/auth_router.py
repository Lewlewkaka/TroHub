from typing import Literal, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.auth.security import (
    create_access_token,
    decode_token,
    hash_password,
    verify_password,
)
from src.config.database import get_session
from src.models.User import User

# Trong token như đã định nghĩa có sub: str(id), role và exp

router = APIRouter(prefix="/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None
    role: Literal["LANDLORD", "TENANT"] = "TENANT"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    email: str
    name: str
    phone: Optional[str] = None
    role: str
    status: str

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme), session: Session = Depends(get_session),) -> User:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Thiếu token xác thực",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token không hợp lệ hoặc đã hết hạn",
        )
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token thiếu thông tin user")
    try:
        user_uuid = UUID(user_id)
    except (ValueError, TypeError):
        raise HTTPException(status_code=401, detail="Token chứa user_id không hợp lệ")
    user = session.get(User, user_uuid)
    if not user:
        raise HTTPException(status_code=401, detail="User không tồn tại")
    if user.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Tài khoản đang ở trạng thái {user.status}",
        )
    if user.role == "LANDLORD":
        from src.services import Landlord_freeze_service

        Landlord_freeze_service.sync_landlord_freeze_state(session, user.id)
    return user


def get_optional_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    session: Session = Depends(get_session),
) -> Optional[User]:
    """Trả về User nếu token hợp lệ và tài khoản ACTIVE; ngược lại trả None (coi như khách)."""
    if not credentials:
        return None
    payload = decode_token(credentials.credentials)
    if not payload:
        return None
    user_id = payload.get("sub") # la id cua user
    if not user_id:
        return None
    try:
        user_uuid = UUID(user_id)
    except (ValueError, TypeError):
        return None
    user = session.get(User, user_uuid)
    if not user or user.status != "ACTIVE":
        return None
    return user


def require_role(*allowed_roles: str):
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Chỉ {', '.join(allowed_roles)} mới được thực hiện",
            )
        return user
    return checker

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(data: RegisterRequest, session: Session = Depends(get_session)):
    email = data.email.lower().strip()
    if len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Mật khẩu tối thiểu 6 ký tự")
    existing = session.scalars(select(User).where(User.email == email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email này đã được đăng ký")
    initial_status = "PENDING" if data.role == "LANDLORD" else "ACTIVE"
    new_user = User(
        email=email,
        password=hash_password(data.password),
        name=data.name.strip(),
        phone=data.phone,
        role=data.role,
        status=initial_status,
    )
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    return {
        "success": True,
        "message": (
            "Đăng ký thành công. Vui lòng chờ admin duyệt tài khoản."
            if initial_status == "PENDING"
            else "Đăng ký thành công. Bạn có thể đăng nhập ngay."
        ),
        "user": UserResponse.model_validate(new_user),
    }

@router.post("/login")
def login(data: LoginRequest, session: Session = Depends(get_session)):
    email = data.email.lower().strip()

    user = session.scalars(select(User).where(User.email == email)).first()
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Email hoặc mật khẩu không đúng")

    if user.status == "PENDING":
        raise HTTPException(
            status_code=403,
            detail="Tài khoản đang chờ admin duyệt. Vui lòng thử lại sau.",
        )
    if user.status == "SUSPENDED":
        raise HTTPException(status_code=403, detail="Tài khoản đã bị tạm khóa")
    if user.status == "BANNED":
        raise HTTPException(status_code=403, detail="Tài khoản đã bị cấm vĩnh viễn")
    if user.status != "ACTIVE":
        raise HTTPException(
            status_code=403, detail=f"Tài khoản ở trạng thái {user.status}"
        )
    if user.role == "LANDLORD":
        from src.services import Landlord_freeze_service

        Landlord_freeze_service.sync_landlord_freeze_state(session, user.id)
    token = create_access_token(user_id=str(user.id), role=user.role)
    return {
        "success": True,
        "message": "Đăng nhập thành công",
        "access_token": token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(user),
    }

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if not verify_password(data.currentPassword, current_user.password):
        raise HTTPException(status_code=400, detail="Mật khẩu hiện tại không đúng")
    if len(data.newPassword) < 6:
        raise HTTPException(status_code=400, detail="Mật khẩu mới tối thiểu 6 ký tự")
    if data.currentPassword == data.newPassword:
        raise HTTPException(
            status_code=400, detail="Mật khẩu mới phải khác mật khẩu hiện tại"
        )

    current_user.password = hash_password(data.newPassword)
    session.commit()
    return {"success": True, "message": "Đổi mật khẩu thành công"}