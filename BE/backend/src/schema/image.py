from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID


class ImageCreate(BaseModel):
    url: str
    type: Optional[str] = None
    userId: Optional[UUID] = None
    roomId: Optional[UUID] = None
    ticketId: Optional[UUID] = None
    houseId: Optional[UUID] = None
    reviewId: Optional[UUID] = None


class ImageResponse(ImageCreate):
    id: UUID
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)