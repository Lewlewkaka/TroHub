from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import Optional

class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: Optional[str] = "MAINTENANCE"
    roomId: Optional[UUID] = None
    payeeName: Optional[str] = None
    expenseDate: Optional[datetime] = None

class ExpenseResponse(BaseModel):
    id: UUID
    title: str
    amount: float
    category: str
    expenseDate: datetime
    roomId: Optional[UUID] = None
    payeeName: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
