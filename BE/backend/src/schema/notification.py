from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID


class NotificationCreate(BaseModel):
    title: str
    content: str
    type: str = "SYSTEM"
    receiverId: UUID


class NotificationResponse(NotificationCreate):
    id: UUID
    senderId: Optional[UUID] = None
    isRead: bool
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)