from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID


class ImageCreate(BaseModel):
    url: str

class ImageResponse(BaseModel):
    id: UUID
    url: str
    userId: UUID
    createdAt: datetime

    model_config = ConfigDict(from_attributes=True)