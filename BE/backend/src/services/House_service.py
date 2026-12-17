from typing import List, Optional
from uuid import UUID
from datetime import datetime

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from src.models.User import User
from src.models.House import House
from src.models.Room import Room
from src.models.Contract import Contract
from src.models.Invoice import Invoice
from src.models.Enum import InvoiceStatus
from src.schema.house import HouseCreate, HouseResponse


def _get_role(session: Session, user_id: UUID | None) -> str | None:
    if not user_id:
        return None
    return session.scalar(select(User.role).where(User.id == user_id))

def _has_scope(session: Session, user_id: UUID | None, allowed_roles: set[str]) -> bool:
    return _get_role(session, user_id) in allowed_roles


def get_house(session: Session, house_id: UUID, landlord_id: UUID) -> Optional[HouseResponse]:
    house = session.scalar(
        select(House).where(House.id == house_id, House.landlord_id == landlord_id)
    )
    if house is None:
        return None
    return HouseResponse.model_validate(house)


def _batch_house_monthly_revenue(
    session: Session, house_ids: list, month: str
) -> dict:
    """Tiền đã thu (đã thanh toán) trong tháng hiện tại, cộng theo từng dãy trọ.
    Chỉ cộng phần đã thanh toán, bỏ qua hóa đơn chưa thanh toán."""
    if not house_ids:
        return {}
    rows = session.execute(
        select(Room.houseId, func.coalesce(func.sum(Invoice.amountPaid), 0))
        .join(Contract, Contract.roomId == Room.id)
        .join(Invoice, Invoice.contractId == Contract.id)
        .where(
            Room.houseId.in_(house_ids),
            Contract.isActive == True,
            Invoice.billingMonth == month,
            Invoice.status == InvoiceStatus.PAID,
            Invoice.amountPaid > 0,
        )
        .group_by(Room.houseId)
    ).all()
    return {str(hid): float(amount or 0) for hid, amount in rows}


# Endpoint: GET /house/all — House_router.get_all_house
# Việc làm: Danh sách dãy trọ của landlord kèm thống kê phòng/doanh thu.
def get_houses(session: Session, landlord_id: UUID) -> List[dict]:
    stmt = (
        select(
            House,
            func.count(Room.id).label("room_count"),
            func.count(Room.id).filter(Room.status == "RENTED").label("occupied_rooms"),
            func.count(Room.id).filter(Room.status == "EMPTY").label("empty_rooms"),
            func.count(Room.id).filter(Room.status == "MAINTENANCE").label("maintenance_rooms"),
            func.coalesce(func.min(Room.price), 0).label("price_from"),
            func.coalesce(func.max(Room.price), 0).label("price_to"),
        )
        .outerjoin(Room, Room.houseId == House.id)
        .where(House.landlord_id == landlord_id)
        .group_by(House.id)
        .order_by(House.createdAt.desc())
    )

    results = session.execute(stmt).all()
    house_ids = [row.House.id for row in results]
    current_month = datetime.now().strftime("%Y-%m")
    monthly_revenue = _batch_house_monthly_revenue(session, house_ids, current_month)
    houses_data = []

    for row in results:
        house = row.House
        room_count = row.room_count
        occupied = row.occupied_rooms
        empty = row.empty_rooms
        maintenance = row.maintenance_rooms
        occupancy_rate = round((occupied / room_count * 100)) if room_count > 0 else 0

        houses_data.append({
            "id": str(house.id),
            "name": house.name,
            "address": house.address,
            "createdAt": house.createdAt.isoformat() if house.createdAt else None,
            "updatedAt": house.updatedAt.isoformat() if house.updatedAt else None,
            "roomCount": room_count,
            "occupiedRooms": occupied,
            "emptyRooms": empty,
            "maintenanceRooms": maintenance,
            "occupancyRate": occupancy_rate,
            "priceFrom": float(row.price_from) if row.price_from else 0,
            "priceTo": float(row.price_to) if row.price_to else 0,
            "monthlyRevenue": monthly_revenue.get(str(house.id), 0.0),
            "status": "EMPTY_HOUSE" if room_count == 0 else "ACTIVE",
        })
    return houses_data


# Endpoint: POST /house — House_router.create_house
# Việc làm: Tạo dãy trọ mới cho landlord.
def add_house(session: Session, house_create: HouseCreate, landlord_id: UUID) -> HouseResponse:
    house = House(**house_create.model_dump(), landlord_id=landlord_id)
    session.add(house)
    session.commit()
    session.refresh(house)
    return HouseResponse.model_validate(house)


# Endpoint: DELETE /house/{house_id} — House_router.delete_house
# Việc làm: Xoá dãy trọ.
def delete_house(session: Session, house_id: UUID) -> Optional[HouseResponse]:
    house_deleted = session.get(House, house_id)
    if house_deleted is None:
        return None
    deleted = HouseResponse.model_validate(house_deleted)

    session.delete(house_deleted)
    session.commit()
    return deleted


# Endpoint: PUT /house/{house_id} — House_router.update_house
# Việc làm: Cập nhật thông tin dãy trọ.
def update_house(session: Session, house_id: UUID, new_house: HouseCreate) -> Optional[HouseResponse]:
    house_updated = session.get(House, house_id)
    if house_updated is None:
        return None
    try:
        for key, value in new_house.model_dump().items():
            setattr(house_updated, key, value)
        session.commit()
        session.refresh(house_updated)
        return HouseResponse.model_validate(house_updated)
    except Exception as e:
        session.rollback()
        raise e