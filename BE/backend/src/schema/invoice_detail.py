from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

class InvoiceDetailCreate(BaseModel):
    name: str
    quantity: float         # số lượng, không phải tiền → giữ float
    unitPrice: Decimal
    total: Decimal
    type: str = "SERVICE"
    invoiceId: UUID
    serviceId: Optional[UUID] = None

class InvoiceDetailResponse(InvoiceDetailCreate):
    id: UUID
    model_config = ConfigDict(from_attributes=True)