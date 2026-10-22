from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus

class RoomCreate(BaseModel):
    name: str
    price: Decimal
    deposit: Decimal
    area: Optional[float] = None    # diện tích m², không phải tiền → giữ float
    capacity: Optional[int] = None
    description: Optional[Dict[str, Any]] = None
    houseId: UUID
    categoryId: Optional[UUID] = None

class RoomResponse(RoomCreate):
    id: UUID
    status: RoomStatus
    landlordId: UUID
    createdAt: datetime
    updatedAt: datetime
    model_config = ConfigDict(from_attributes=True)
