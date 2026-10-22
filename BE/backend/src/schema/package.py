from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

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