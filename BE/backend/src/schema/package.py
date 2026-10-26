from pydantic import BaseModel, ConfigDict, field_serializer
from typing import Optional
from datetime import datetime
from uuid import UUID
from decimal import Decimal

class PackageCreate(BaseModel):
    name: str
    price: Decimal
    durationDays: int
    maxHouses: int
    maxRooms: int
    description: Optional[str] = None

class PackageResponse(PackageCreate):
    id: UUID
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)
    @field_serializer('price')
    def serialize_price(self, price: Decimal, _info):
        return float(price)