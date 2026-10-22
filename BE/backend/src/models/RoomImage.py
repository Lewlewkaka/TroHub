from uuid import UUID, uuid4
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class RoomImage(Base):
    __tablename__ = "RoomImage"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    url: Mapped[str] = mapped_column(String, nullable=False)
    isMain: Mapped[bool] = mapped_column(Boolean, default=False)
    roomId: Mapped[UUID] = mapped_column(ForeignKey("Room.id", ondelete="CASCADE"), nullable=False)
    createdAt: Mapped[datetime] = mapped_column(DateTime, default=func.now())