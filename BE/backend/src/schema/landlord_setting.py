from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID
from datetime import datetime
from decimal import Decimal


class LandlordSettingUpdate(BaseModel):
    systemName: Optional[str] = None
    hostName: Optional[str] = None
    hotline: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    curfewTime: Optional[str] = None
    rules: Optional[str] = None

    electricityPrice: Optional[Decimal] = None
    waterPrice: Optional[Decimal] = None
    waterType: Optional[str] = None
    cutoffDate: Optional[int] = None
    dueDate: Optional[int] = None
    lateFeeDaily: Optional[Decimal] = None

    qrTransferPrefix: Optional[str] = None


class LandlordSettingResponse(BaseModel):
    landlordId: UUID
    systemName: Optional[str] = None
    hostName: Optional[str] = None
    hotline: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    curfewTime: Optional[str] = None
    rules: Optional[str] = None

    electricityPrice: Decimal
    waterPrice: Decimal
    waterType: str
    cutoffDate: int
    dueDate: int
    lateFeeDaily: Decimal

    qrTransferPrefix: str
    updatedAt: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
