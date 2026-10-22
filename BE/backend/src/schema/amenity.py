from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID


class AmenityCreate(BaseModel):
    name: str
    iconName: Optional[str] = None


class AmenityResponse(AmenityCreate):
    id: UUID
    model_config = ConfigDict(from_attributes=True)
