from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Integer, Boolean, Enum, Numeric
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import InvoiceStatus

class Contract(Base):
    __tablename__ = "Contract"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    startDate: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    endDate: Mapped[datetime] = mapped_column()
    deposit: Mapped[float] = mapped_column(Numeric(15, 2))
    isActive: Mapped[bool] = mapped_column(Boolean, default=True)
    roomId: Mapped[UUID] = mapped_column(ForeignKey("Room.id"))
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updatedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)

