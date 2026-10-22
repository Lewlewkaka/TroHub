from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

class InvoiceCreate(BaseModel):
    billingMonth: str
    totalAmount: Decimal
    contractId: UUID

class InvoiceResponse(InvoiceCreate):
    id: UUID
    amountPaid: Decimal
    status: InvoiceStatus
    paymentProof: Optional[str] = None
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)