from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import String, Text, ForeignKey, Integer, Float, Enum, Numeric, Boolean
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import RoomStatus

class Room(Base):
    __tablename__ = "Room"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    status: Mapped[RoomStatus] = mapped_column(Enum(RoomStatus), default=RoomStatus.EMPTY)
    price: Mapped[float] = mapped_column(Numeric(15, 2))
    deposit: Mapped[float] = mapped_column(Numeric(15, 2))
    area: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    capacity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    description: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSONB, nullable=True)
    houseId: Mapped[UUID] = mapped_column(ForeignKey("House.id", ondelete="CASCADE"))
    categoryId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("RoomCategory.id"), nullable=True)
    landlordId: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"))
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updatedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)
    isListing: Mapped[bool] = mapped_column(Boolean, default=True,  server_default="true",nullable=False)



