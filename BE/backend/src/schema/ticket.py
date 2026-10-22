from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID
from src.models.Enum import TicketStatus


class TicketCreate(BaseModel):
    title: str
    description: Optional[str] = None
    roomId: Optional[UUID] = None
    assignedTo: Optional[UUID] = None


class TicketResponse(TicketCreate):
    id: UUID
    status: TicketStatus
    createdBy: UUID
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)