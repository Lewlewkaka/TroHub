from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Review(Base):
    __tablename__ = "Review"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    rating: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    tenantId: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"))
    roomId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Room.id", ondelete="CASCADE"), nullable=True)
    houseId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("House.id", ondelete="CASCADE"), nullable=True)
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
