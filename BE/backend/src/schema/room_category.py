from pydantic import BaseModel, ConfigDict
from typing import Optional
from uuid import UUID


class RoomCategoryCreate(BaseModel):
    name: str
    descript: Optional[str] = None


class RoomCategoryResponse(RoomCategoryCreate):
    id: UUID
    landlord_id: UUID
    model_config = ConfigDict(from_attributes=True)