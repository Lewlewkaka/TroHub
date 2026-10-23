from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base 

class User(Base):
    __tablename__ = "User"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password: Mapped[str] = mapped_column(String(255))
    name: Mapped[str] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(20), default="TENANT")
    status: Mapped[str] = mapped_column(String(20), default="ACTIVE")
    phone: Mapped[Optional[str]] = mapped_column(String(20), default=None)
    createdAt: Mapped[datetime] = mapped_column(DateTime, default=func.now())
    updatedAt: Mapped[datetime] = mapped_column(DateTime, default=func.now(), onupdate=func.now())
    cccd: Mapped[Optional[str]] = mapped_column(String(12), nullable=True)
    cccdIssueDate: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    cccdIssuePlace: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    dob: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(String, nullable=True)