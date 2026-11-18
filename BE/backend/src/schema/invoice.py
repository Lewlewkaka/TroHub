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


class InvoiceGenerateRequest(BaseModel):
    contractId: UUID
    billingMonth: str


class InvoiceGenerateAllRequest(BaseModel):
    billingMonth: str

class InvoiceResponse(InvoiceCreate):
    id: UUID
    amountPaid: Decimal
    status: InvoiceStatus
    paymentProof: Optional[str] = None
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)

class InvoiceDetailItem(BaseModel):
    id: UUID
    name: str
    type: str
    quantity: Decimal
    unitPrice: Decimal
    total: Decimal

class InvoiceListItem(BaseModel):
    id: UUID
    billingMonth: str
    totalAmount: Decimal
    amountPaid: Decimal
    status: InvoiceStatus
    paymentProof: Optional[str] = None
    contractId: UUID
    createdAt: datetime
    updatedAt: datetime
    roomName: str
    houseName: str
    tenantName: Optional[str] = None
    tenantPhone: Optional[str] = None
    details: List[InvoiceDetailItem] = []