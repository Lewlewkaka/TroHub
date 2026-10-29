from uuid import UUID, uuid4
from datetime import datetime
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Text, ForeignKey, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.config.database import Base
from src.models.Enum import TicketStatus

if TYPE_CHECKING:
    from src.models.TicketReply import TicketReply


class Ticket(Base):
    __tablename__ = "Ticket"
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    title: Mapped[str] = mapped_column(Text)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[TicketStatus] = mapped_column(
        Enum(TicketStatus, name="TicketStatus"),
        default=TicketStatus.OPEN,
        nullable=False,
    )
    createdBy: Mapped[UUID] = mapped_column(
        ForeignKey("User.id", ondelete="CASCADE"), nullable=False
    )
    roomId: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("Room.id", ondelete="SET NULL"), nullable=True
    )
    assignedTo: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("User.id", ondelete="SET NULL"), nullable=True
    )
    createdAt: Mapped[datetime] = mapped_column(
        default=datetime.utcnow, nullable=False
    )
    updatedAt: Mapped[datetime] = mapped_column(
        default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # Quan hệ 1-n với TicketReply (xóa ticket thì xóa luôn reply)
    replies: Mapped[List["TicketReply"]] = relationship(
        back_populates="ticket",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
