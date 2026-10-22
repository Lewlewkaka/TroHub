from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID


class MeterReadingCreate(BaseModel):
    billingMonth: str
    oldValue: int
    newValue: Optional[int] = None
    roomId: UUID
    serviceId: UUID


class MeterReadingResponse(MeterReadingCreate):
    id: UUID
    model_config = ConfigDict(from_attributes=True)