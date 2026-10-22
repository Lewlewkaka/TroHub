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

# tra ve 1 user
def get_user(session: Session, user_id: UUID) -> Optional[Response_User]:
    stmt = select(User).where(User.id == user_id)  
    user = session.scalars(stmt).one_or_none()
    if user is None: 
        return None
    user_reponse = Response_User.model_validate(user)
    return user_reponse

# tra ve 1 list user
def get_users(session: Session) -> List[Response_User]:
    stmt = select(User)
    users = session.scalars(stmt).all()
    return [Response_User.model_validate(user) for user in users]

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

def delete_user(session: Session, user_id: UUID) -> Optional[Response_User]:
    stmt = select(User).where(User.id == user_id)
    user_deleted = session.scalars(stmt).one_or_none()
    if user_deleted is None: 
            return None
    session.delete(user_deleted)
    session.commit()
    return Response_User.model_validate(user_deleted)

def update_user(session, user_id, new_user: Create_User):
    stmt = select(User).where(User.id == user_id)
    user_updated = session.scalars(stmt).one_or_none()
    if user_updated is None:
        return None
    
    data = new_user.model_dump()
    # Hash password nếu có
    if data.get("password"):
        data["password"] = get_password_hash(data["password"])
    else:
        data.pop("password", None)  # Không đổi password
    
    for key, value in data.items():
        setattr(user_updated, key, value)
    session.commit()
    session.refresh(user_updated)
    return Response_User.model_validate(user_updated)