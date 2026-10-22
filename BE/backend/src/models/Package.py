from uuid import UUID, uuid4
from typing import Optional, Dict, Any
from sqlalchemy import Text, ForeignKey, Numeric, Integer
from datetime import datetime
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Package(Base):
    __tablename__ = "Package"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    name: Mapped[str] = mapped_column(Text)
    price: Mapped[float] = mapped_column(Numeric(15, 2))
    durationDays: Mapped[int] = mapped_column(Integer)
    maxHouses: Mapped[int] = mapped_column(Integer)
    maxRooms: Mapped[int] = mapped_column(Integer)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)

