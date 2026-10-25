from sqlalchemy import Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from src.config.database import Base

class RoomAmenity(Base):
    __tablename__ = "RoomAmenity"
    roomId = Column(UUID(as_uuid=True), ForeignKey("Room.id", ondelete="CASCADE"), primary_key=True)
    amenityId = Column(UUID(as_uuid=True), ForeignKey("Amenity.id", ondelete="CASCADE"), primary_key=True)