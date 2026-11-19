from typing import List
from uuid import UUID

from pydantic import BaseModel


class MeterReadingItem(BaseModel):
    roomId: UUID
    serviceId: UUID
    oldValue: int
    newValue: int


class MeterReadingSave(BaseModel):
    billingMonth: str
    items: List[MeterReadingItem]
