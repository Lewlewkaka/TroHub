from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional
from datetime import datetime
from uuid import UUID
from src.models.Enum import ReplyAuthorRole


class TicketReplyCreate(BaseModel):
    ticketId: Optional[UUID] = None
    content: str = Field(min_length=1)

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Nội dung phản hồi không được để trống")
        return value


# Schema trả về cho FE
class TicketReplyResponse(BaseModel):
    id: UUID
    ticketId: UUID
    authorId: UUID
    authorRole: ReplyAuthorRole
    content: str
    createdAt: datetime

    authorName: Optional[str] = None
    authorEmail: Optional[str] = None
    authorAvatar: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
