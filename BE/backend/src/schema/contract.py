from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

class ContractCreate(BaseModel):
    startDate: datetime
    endDate: datetime
    deposit: Decimal
    roomId: UUID
    tenantId: UUID
    coTenantIds: Optional[List[UUID]] = None

class ContractTenantAdd(BaseModel):
    tenantId: UUID

class ContractUpdate(BaseModel):
    endDate: Optional[datetime] = None
    deposit: Optional[Decimal] = None

class ContractTerminate(BaseModel):
    note: Optional[str] = None

class ContractResponse(BaseModel):
    id: UUID
    startDate: datetime
    endDate: datetime
    deposit: Decimal
    isActive: bool
    roomId: UUID
    createdAt: datetime
    model_config = ConfigDict(from_attributes=True)
