from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Image(Base):
    __tablename__ = "Image"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    url: Mapped[str] = mapped_column(Text)
    type: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    userId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"), nullable=True)
    roomId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Room.id", ondelete="CASCADE"), nullable=True)
    ticketId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Ticket.id", ondelete="CASCADE"), nullable=True)
    houseId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("House.id", ondelete="CASCADE"), nullable=True)
    reviewId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Review.id", ondelete="CASCADE"), nullable=True)
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)

