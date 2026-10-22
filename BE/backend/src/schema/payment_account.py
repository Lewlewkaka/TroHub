from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime

class PaymentAccountCreate(BaseModel):
    bankName: str
    accountNumber: str
    accountName: str
    branch: Optional[str] = None
    qrCodeUrl: Optional[str] = None
    isActive: bool = True


class PaymentAccountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    userId: UUID
    bankName: str
    accountNumber: str
    accountName: str
    branch: Optional[str] = None
    qrCodeUrl: Optional[str] = None
    isActive: bool
    createdAt: datetime
    updatedAt: datetime