from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Integer, Float, Enum
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import InvoiceStatus

class MeterReading(Base):
    __tablename__ = "MeterReading"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    billingMonth: Mapped[str] = mapped_column(Text)
    oldValue: Mapped[int] = mapped_column(Integer)
    newValue: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    roomId: Mapped[UUID] = mapped_column(ForeignKey("Room.id", ondelete="CASCADE"))
    serviceId: Mapped[UUID] = mapped_column(ForeignKey("Service.id"))

