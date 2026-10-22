from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, ForeignKey,Enum
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base
from src.models.Enum import TicketStatus

class Ticket(Base):
    __tablename__ = "Ticket"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    title: Mapped[str] = mapped_column(Text)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[TicketStatus] = mapped_column(Enum(TicketStatus), default=TicketStatus.OPEN)
    createdBy: Mapped[UUID] = mapped_column(ForeignKey("User.id", ondelete="CASCADE"))
    roomId: Mapped[Optional[UUID]] = mapped_column(ForeignKey("Room.id", ondelete="SET NULL"), nullable=True)
    assignedTo: Mapped[Optional[UUID]] = mapped_column(ForeignKey("User.id", ondelete="SET NULL"), nullable=True)
    createdAt: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    updatedAt: Mapped[datetime] = mapped_column(default=datetime.utcnow, onupdate=datetime.utcnow)

