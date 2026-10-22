from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID
from typing import Optional


class RoomImageCreate(BaseModel):
    url: str
    isMain: bool = False
    roomId: UUID


class RoomImageResponse(BaseModel):
    id: UUID
    url: str
    isMain: bool
    roomId: UUID
    createdAt: datetime

    model_config = ConfigDict(from_attributes=True)