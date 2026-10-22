from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID


class ReviewCreate(BaseModel):
    rating: Optional[int] = None
    comment: Optional[str] = None
    roomId: Optional[UUID] = None
    houseId: Optional[UUID] = None


class ReviewResponse(ReviewCreate):
    id: UUID
    tenantId: UUID
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)