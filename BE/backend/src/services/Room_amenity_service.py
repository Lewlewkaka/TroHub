from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.room_amenity import RoomAmenityCreate, RoomAmenityResponse
from src.models.Room_amenity import RoomAmenity
from uuid import UUID


# Lấy danh sách liên kết tiện nghi của phòng (có thể lọc theo roomId hoặc amenityId)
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


# Gắn tiện ích vào phòng
def add_room_amenity(
    session: Session,
    room_amenity: RoomAmenityCreate,
) -> RoomAmenityResponse:
    link = RoomAmenity(**room_amenity.model_dump())
    session.add(link)
    session.commit()
    return RoomAmenityResponse.model_validate(link)


# Gỡ bỏ tiện ích khỏi phòng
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


# Cập nhật toàn bộ tiện ích cho 1 phòng (đồng bộ danh sách)
def set_room_amenities(
    session: Session,
    room_id: UUID,
    amenity_ids: List[UUID],
) -> List[RoomAmenityResponse]:
    # Xóa các tiện ích cũ của phòng
    session.query(RoomAmenity).where(RoomAmenity.roomId == room_id).delete()
    
    # Thêm danh sách tiện ích mới
    new_links = [RoomAmenity(roomId=room_id, amenityId=aid) for aid in amenity_ids]
    session.add_all(new_links)
    session.commit()
    return [RoomAmenityResponse.model_validate(l) for l in new_links]
