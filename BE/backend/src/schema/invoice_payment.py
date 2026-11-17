from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, Literal
from datetime import datetime
from uuid import UUID
from decimal import Decimal

PaymentStatus = Literal["COMPLETED", "PENDING", "FAILED"]


class InvoicePaymentCreate(BaseModel):
    invoiceId: UUID
    amount: Decimal = Field(gt=0)
    paymentMethod: Optional[str] = None
    paymentDate: Optional[datetime] = None
    note: Optional[str] = None
    proofUrl: Optional[str] = None


class InvoicePaymentResponse(BaseModel):
    id: UUID
    invoiceId: UUID
    amount: Decimal
    paymentMethod: Optional[str] = None
    paymentDate: datetime
    status: PaymentStatus
    note: Optional[str] = None
    proofUrl: Optional[str] = None
    createdBy: Optional[UUID] = None
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)
