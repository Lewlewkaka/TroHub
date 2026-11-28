from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any, List
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from src.models.Enum import RoomStatus
from src.schema.amenity import AmenityResponse
from src.schema.house import HouseResponse


class RoomImageSchema(BaseModel):
    id: UUID
    url: str
    isMain: bool
    model_config = ConfigDict(from_attributes=True)


class RoomLandlordInfo(BaseModel):
    name: str
    phone: Optional[str] = None
    avatar: Optional[str] = None


class RoomHouseInfo(BaseModel):
    address: str


class RoomCreate(BaseModel):
    name: str
    price: Decimal
    deposit: Decimal
    area: Optional[float] = None
    capacity: Optional[int] = None
    description: Optional[Dict[str, Any]] = None
    houseId: UUID
    categoryId: Optional[UUID] = None
    imageUrl: Optional[str] = None


class RoomResponse(RoomCreate):
    id: UUID
    status: RoomStatus
    landlordId: UUID
    createdAt: datetime
    updatedAt: datetime
    images: List[str] = []
    isListing: bool = True
    model_config = ConfigDict(from_attributes=True)


class RoomListingResponse(BaseModel):
    id: str
    name: str
    area: Optional[float] = None
    capacity: Optional[int] = None
    price: float
    createdAt: Optional[str] = None
    categoryId: Optional[str] = None
    categoryName: Optional[str] = None
    images: List[str] = []
    house: RoomHouseInfo
    landlord: RoomLandlordInfo

class RoomDetailResponse(BaseModel):
    id: UUID
    name: str
    status: RoomStatus
    area: Optional[float] = None
    capacity: Optional[int] = None
    price: float
    deposit: float
    categoryId: Optional[UUID] = None
    categoryName: Optional[str] = None
    description: Optional[Dict[str, Any]] = None
    house: HouseResponse
    amenities: List[AmenityResponse] = []
    images: List[RoomImageSchema] = []
    landlord: RoomLandlordInfo
    isListing: bool = True
    reviews: List[Any] = []

    model_config = ConfigDict(from_attributes=True)