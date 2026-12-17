from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select
from src.schema.user import Create_User, Response_User
from src.models.User import User
from uuid import UUID
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


# Endpoint: GET /api/user/{user_id} — user_router.get_one_user
# Việc làm: Lấy 1 user theo id.
def get_user(session: Session, user_id: UUID) -> Optional[Response_User]:
    stmt = select(User).where(User.id == user_id)
    user = session.scalars(stmt).one_or_none()
    if user is None:
        return None
    user_reponse = Response_User.model_validate(user)
    return user_reponse


# Endpoint: GET /api/user/ — user_router.get_all_user
# Việc làm: Danh sách toàn bộ user.
def get_users(session: Session) -> List[Response_User]:
    stmt = select(User)
    users = session.scalars(stmt).all()
    return [Response_User.model_validate(user) for user in users]

# Endpoint: POST /api/user/ — user_router.add_user
# Việc làm: Tạo user mới (hash mật khẩu).
def add_user(session: Session, user_create: Create_User) -> Response_User:
    user_data = user_create.model_dump()
    raw_password = user_data.pop("password")
    hashed_password = get_password_hash(raw_password)
    user_data["password"] = hashed_password
    user = User(**user_data)
    session.add(user)
    session.commit()
    session.refresh(user)
    user_reponse = Response_User.model_validate(user)
    return user_reponse

# Endpoint: DELETE /api/user/{user_id} — user_router.delete_user
# Việc làm: Xoá user theo id.
def delete_user(session: Session, user_id: UUID) -> Optional[Response_User]:
    stmt = select(User).where(User.id == user_id)
    user_deleted = session.scalars(stmt).one_or_none()
    if user_deleted is None:
            return None
    session.delete(user_deleted)
    session.commit()
    return Response_User.model_validate(user_deleted)

# Endpoint: PUT /api/user/{user_id} — user_router.update_user
# Việc làm: Cập nhật thông tin user.
def update_user(session, user_id, new_user: Create_User):
    stmt = select(User).where(User.id == user_id)
    user_updated = session.scalars(stmt).one_or_none()
    if user_updated is None:
        return None

    data = new_user.model_dump()

    if data.get("password"):
        data["password"] = get_password_hash(data["password"])
    else:
        data.pop("password", None)

    for key, value in data.items():
        setattr(user_updated, key, value)
    session.commit()
    session.refresh(user_updated)
    return Response_User.model_validate(user_updated)