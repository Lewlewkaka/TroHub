from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus, InvoiceStatus, TicketStatus

class ContractCreate(BaseModel):
    startDate: datetime
    endDate: datetime
    deposit: Decimal
    roomId: UUID
    tenantIds: List[UUID]
    mainTenantId: Optional[UUID] = None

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
