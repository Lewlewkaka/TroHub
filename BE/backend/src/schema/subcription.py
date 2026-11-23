from pydantic import BaseModel, ConfigDict
from datetime import datetime
from uuid import UUID


class SubscriptionCreate(BaseModel):
    landlordId: UUID
    packageId: UUID
    startDate: datetime
    endDate: datetime


class SubscriptionResponse(SubscriptionCreate):
    id: UUID
    status: str
    autoRenew: bool = True
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)