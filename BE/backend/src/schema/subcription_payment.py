from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID
from decimal import Decimal

class SubscriptionPaymentCreate(BaseModel):
    subscriptionId: UUID
    amount: Decimal
    paymentMethod: Optional[str] = None

class SubscriptionPaymentResponse(SubscriptionPaymentCreate):
    id: UUID
    paymentDate: datetime
    status: str
    model_config = ConfigDict(from_attributes=True)