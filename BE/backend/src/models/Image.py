from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import String, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class Image(Base):
    __tablename__ = "Image"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    url: Mapped[str] = mapped_column(String, nullable=False)
    userId: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"), nullable=False)
    createdAt: Mapped[datetime] = mapped_column(DateTime, default=func.now())