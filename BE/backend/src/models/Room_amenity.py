from uuid import UUID, uuid4
from sqlalchemy import ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from src.config.database import Base

class RoomAmenity(Base):
    __tablename__ = "RoomAmenity"
    roomId: Mapped[UUID] = mapped_column(ForeignKey("Room.id", ondelete="CASCADE"), primary_key=True)
    amenityId: Mapped[UUID] = mapped_column(ForeignKey("Amenity.id", ondelete="CASCADE"), primary_key=True)