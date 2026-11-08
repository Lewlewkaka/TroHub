from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any, Union
from uuid import UUID
from datetime import datetime


class HouseCreate(BaseModel):
    name: str
    address: str
    rules: Optional[Any] = None


class HouseResponse(HouseCreate):
    id: UUID
    landlord_id: UUID
    createdAt: datetime
    updatedAt: datetime
    model_config = ConfigDict(from_attributes=True)