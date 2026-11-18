from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, Literal
from datetime import datetime
from uuid import UUID
from decimal import Decimal


class ServiceRegistrationCreate(BaseModel):
    contractId: UUID
    serviceId: UUID
    billingMonth: str = Field(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
    quantity: Decimal = Field(default=Decimal("1"), gt=0)


class ServiceRegistrationResponse(BaseModel):
    id: UUID
    contractId: UUID
    serviceId: UUID
    billingMonth: str
    quantity: Decimal
    status: Literal["ACTIVE", "CANCELLED"]
    requestedBy: Optional[UUID] = None
    createdAt: datetime
    updatedAt: datetime
    model_config = ConfigDict(from_attributes=True)
