from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.room_amenity import RoomAmenityCreate, RoomAmenityResponse
from src.models.Room_amenity import RoomAmenity
from uuid import UUID



def get_room_amenities(
    session: Session,
    room_id: Optional[UUID] = None,
    amenity_id: Optional[UUID] = None,
) -> List[RoomAmenityResponse]:
    stmt = session.query(RoomAmenity)
    if room_id is not None:
        stmt = stmt.where(RoomAmenity.roomId == room_id)
    if amenity_id is not None:
        stmt = stmt.where(RoomAmenity.amenityId == amenity_id)
    links = session.scalars(stmt).all()
    return [RoomAmenityResponse.model_validate(l) for l in links]



def add_room_amenity(
    session: Session,
    room_amenity: RoomAmenityCreate,
) -> RoomAmenityResponse:
    link = RoomAmenity(**room_amenity.model_dump())
    session.add(link)
    session.commit()
    return RoomAmenityResponse.model_validate(link)



def delete_room_amenity(
    session: Session,
    room_id: UUID,
    amenity_id: UUID,
) -> bool:
    stmt = session.query(RoomAmenity).where(
        RoomAmenity.roomId == room_id,
        RoomAmenity.amenityId == amenity_id,
    )
    link = session.scalars(stmt).one_or_none()
    if link is None:
        return False
    session.delete(link)
    session.commit()
    return True



def set_room_amenities(
    session: Session,
    room_id: UUID,
    amenity_ids: List[UUID],
) -> List[RoomAmenityResponse]:

    session.query(RoomAmenity).where(RoomAmenity.roomId == room_id).delete()


    new_links = [RoomAmenity(roomId=room_id, amenityId=aid) for aid in amenity_ids]
    session.add_all(new_links)
    session.commit()
    return [RoomAmenityResponse.model_validate(l) for l in new_links]
