from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Notification(Base):
    __tablename__ = "Notification"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    title: Mapped[str] = mapped_column(Text)
    content: Mapped[str] = mapped_column(Text)
    type: Mapped[str] = mapped_column(Text, default="SYSTEM")
    isRead: Mapped[bool] = mapped_column(Boolean, default=False)
    senderId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("User.id", ondelete="SET NULL"), nullable=True)
    receiverId: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"))
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)