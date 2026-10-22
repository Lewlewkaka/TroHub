from pydantic import BaseModel, ConfigDict
from uuid import UUID


class RoomAmenityCreate(BaseModel):
    roomId: UUID
    amenityId: UUID


class RoomAmenityResponse(RoomAmenityCreate):
    model_config = ConfigDict(from_attributes=True)