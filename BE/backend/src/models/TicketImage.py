from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional
from sqlalchemy import Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base


class TicketImage(Base):
    __tablename__ = "TicketImage"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    ticketId: Mapped[UUID] = mapped_column(
        ForeignKey("Ticket.id", ondelete="CASCADE"), nullable=False
    )
    replyId: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("TicketReply.id", ondelete="CASCADE"), nullable=True
    )
    url: Mapped[str] = mapped_column(Text, nullable=False)
    uploadedBy: Mapped[Optional[UUID]] = mapped_column(
        ForeignKey("User.id", ondelete="SET NULL"), nullable=True
    )
    createdAt: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=func.now()
    )
