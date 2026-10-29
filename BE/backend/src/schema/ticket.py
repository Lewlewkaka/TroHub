from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Optional
from datetime import datetime
from uuid import UUID
from src.models.Enum import TicketStatus


class TicketCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    roomId: Optional[UUID] = None
    assignedTo: Optional[UUID] = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Tiêu đề không được để trống")
        return value


class TicketUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    roomId: Optional[UUID] = None
    assignedTo: Optional[UUID] = None
    status: Optional[TicketStatus] = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("Tiêu đề không được để trống")
        return value


class TicketResponse(TicketCreate):
    id: UUID
    status: TicketStatus
    createdBy: UUID
    createdAt: datetime
    updatedAt: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)
