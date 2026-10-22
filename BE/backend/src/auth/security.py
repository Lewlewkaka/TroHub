"""
Các hàm tiện ích cho authentication:
- hash_password / verify_password: làm việc với bcrypt
- create_access_token: tạo JWT từ user_id + role
- decode_token: giải mã JWT
"""
import bcrypt
from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import jwt, JWTError
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("Thiếu SECRET_KEY trong file .env")

ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24 * 7))
)

def hash_password(plain_password: str) -> str:
    """
    Hash password bằng bcrypt.
    - bcrypt.gensalt() tạo salt ngẫu nhiên
    - Kết quả là bytes, decode về str để lưu DB
    """
    password_bytes = plain_password.encode("utf-8")[:72]
    hashed = bcrypt.hashpw(password_bytes, bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    So sánh password người dùng nhập với hash trong DB.
    Trả về True nếu khớp, False nếu không.
    """
    try:
        password_bytes = plain_password.encode("utf-8")[:72]
        return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))
    except Exception:
        return False

def create_access_token(user_id: str, role: str) -> str:
    """
    Tạo JWT chứa:
    - sub: user_id (subject - chuẩn JWT)
    - role: để middleware check quyền không cần query DB
    - exp: thời điểm hết hạn (7 ngày)
    """
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """
    Giải mã JWT. Trả về payload (dict) nếu hợp lệ, None nếu sai/hết hạn.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None