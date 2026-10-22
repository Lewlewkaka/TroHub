from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, func, ForeignKey
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base


class PaymentAccount(Base):
    __tablename__ = "PaymentAccount"

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )
    userId: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("User.id"),
        unique=True,
    )
    bankName: Mapped[str] = mapped_column(String(100))
    accountNumber: Mapped[str] = mapped_column(String(50))
    accountName: Mapped[str] = mapped_column(String(100))
    branch: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    qrCodeUrl: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    isActive: Mapped[bool] = mapped_column(Boolean, default=True)
    createdAt: Mapped[datetime] = mapped_column(DateTime, default=func.now())
    updatedAt: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now()
    )