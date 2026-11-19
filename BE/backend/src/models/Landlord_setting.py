from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from decimal import Decimal
from sqlalchemy import Text, ForeignKey, Integer, Numeric, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base


class LandlordSetting(Base):
    __tablename__ = "LandlordSetting"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    landlordId: Mapped[UUID] = mapped_column(
        ForeignKey("User.id", ondelete="CASCADE"), unique=True
    )

    systemName: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hostName: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    hotline: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    email: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    curfewTime: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    rules: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    electricityPrice: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=3500)
    waterPrice: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=25000)
    waterType: Mapped[str] = mapped_column(Text, default="cubic")
    cutoffDate: Mapped[int] = mapped_column(Integer, default=25)
    dueDate: Mapped[int] = mapped_column(Integer, default=5)
    lateFeeDaily: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=10000)
    qrTransferPrefix: Mapped[str] = mapped_column(Text, default="TIEN TRO")

    updatedAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=func.now(), onupdate=func.now()
    )
