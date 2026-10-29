from uuid import UUID, uuid4
from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import Text, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID as PgUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from src.config.database import Base
from src.models.Enum import ReplyAuthorRole

if TYPE_CHECKING:
    from src.models.Ticket import Ticket
    from src.models.User import User


class TicketReply(Base):
    __tablename__ = "TicketReply"

    id: Mapped[UUID] = mapped_column(
        PgUUID(as_uuid=True), primary_key=True, default=uuid4
    )

    ticketId: Mapped[UUID] = mapped_column(
        PgUUID(as_uuid=True),
        ForeignKey("Ticket.id", ondelete="CASCADE"),
        nullable=False,
    )

    authorId: Mapped[UUID] = mapped_column(
        PgUUID(as_uuid=True),
        ForeignKey("User.id", ondelete="CASCADE"),
        nullable=False,
    )

    # Khớp với kiểu enum public."ReplyAuthorRole" trong DB
    authorRole: Mapped[ReplyAuthorRole] = mapped_column(
        Enum(ReplyAuthorRole, name="ReplyAuthorRole"), nullable=False
    )

    content: Mapped[str] = mapped_column(Text, nullable=False)

    createdAt: Mapped[datetime] = mapped_column(
        default=datetime.utcnow, nullable=False
    )

    # Relationships
    ticket: Mapped["Ticket"] = relationship(back_populates="replies")
    author: Mapped["User"] = relationship()
