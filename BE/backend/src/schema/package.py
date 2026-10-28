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

class PackageUpdate(PackageCreate):
    name: Optional[str] = None
    price: Optional[Decimal] = None
    durationDays: Optional[int] = None
    maxHouses: Optional[int] = None
    maxRooms: Optional[int] = None
    description: Optional[str] = None