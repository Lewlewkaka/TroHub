from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

class ServiceCreate(BaseModel):
    name: str
    unit: str
    price: Decimal
    isMetered: bool = False
    isDefault: bool = True
    houseId: UUID

class ServiceResponse(ServiceCreate):
    id: UUID
    model_config = ConfigDict(from_attributes=True)

















