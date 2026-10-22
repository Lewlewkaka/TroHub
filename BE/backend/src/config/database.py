"""Cấu hình Database — SQLAlchemy 2.0."""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from dotenv import load_dotenv

load_dotenv()

class Base(DeclarativeBase):
    """Base class cho tất cả model — kế thừa từ đây."""
    pass

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("Thiếu DATABASE_URL trong file .env")

DEBUG = os.getenv("DEBUG", "False").lower() == "true"

engine = create_engine(
    DATABASE_URL.strip(),
    echo=DEBUG,
    pool_pre_ping=True,  
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,   
    autoflush=False,      
)

def get_session():
    """FastAPI dependency — yield session, tự đóng khi request xong."""
    with SessionLocal() as session:
        yield session