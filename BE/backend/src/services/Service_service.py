from typing import List, Optional
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from src.models.House import House
from src.models.Meter_reading import MeterReading
from src.models.Service import Service
from src.schema.service import ServiceCreate


def _service_to_dict(service: Service, house_name: Optional[str]) -> dict:
    return {
        "id": str(service.id),
        "name": service.name,
        "unit": service.unit,
        "price": float(service.price),
        "isMetered": bool(service.isMetered),
        "isDefault": bool(service.isDefault),
        "houseId": str(service.houseId),
        "houseName": house_name,
    }


# Endpoint: GET /service — Service_router.get_all_service
# Việc làm: Danh sách dịch vụ của landlord (lọc theo houseId).
def get_services(
    session: Session,
    landlord_id: UUID,
    house_id: Optional[UUID] = None,
) -> List[dict]:
    query = (
        select(Service, House.name.label("houseName"))
        .join(House, House.id == Service.houseId)
        .where(House.landlord_id == landlord_id)
        .order_by(House.name, Service.name)
    )
    if house_id is not None:
        query = query.where(Service.houseId == house_id)

    results = session.execute(query).all()
    return [
        _service_to_dict(service, house_name)
        for service, house_name in results
    ]


# Endpoint: POST /service — Service_router.create_service
# Việc làm: Thêm dịch vụ mới cho dãy trọ.
def add_service(
    session: Session,
    service_data: ServiceCreate,
    landlord_id: UUID,
) -> Optional[dict]:
    house = session.scalar(
        select(House).where(
            House.id == service_data.houseId,
            House.landlord_id == landlord_id,
        )
    )
    if house is None:
        return None

    service_name = service_data.name.strip()
    if not service_name:
        raise ValueError("Tên dịch vụ không được để trống")
    if service_data.price < 0:
        raise ValueError("Đơn giá phải lớn hơn hoặc bằng 0")

    existing_service = session.scalar(
        select(Service.id).where(
            Service.houseId == service_data.houseId,
            func.lower(Service.name) == service_name.lower(),
        )
    )
    if existing_service is not None:
        raise ValueError(f'Dịch vụ "{service_name}" đã tồn tại trong dãy trọ này')

    new_service = Service(**service_data.model_dump())
    new_service.name = service_name
    session.add(new_service)
    session.commit()
    session.refresh(new_service)
    return _service_to_dict(new_service, house.name)


# Endpoint: PUT /service/{service_id} — Service_router.update_service
# Việc làm: Cập nhật dịch vụ (kiểm tra dịch vụ thuộc landlord).
def update_service(
    session: Session,
    service_id: UUID,
    new_data: ServiceCreate,
    landlord_id: UUID,
) -> Optional[dict]:
    result = session.execute(
        select(Service, House.name.label("houseName"))
        .join(House, House.id == Service.houseId)
        .where(Service.id == service_id, House.landlord_id == landlord_id)
    ).first()
    if result is None:
        return None
    service, _ = result

    new_house = session.scalar(
        select(House).where(
            House.id == new_data.houseId,
            House.landlord_id == landlord_id,
        )
    )
    if new_house is None:
        return None

    service_name = new_data.name.strip()
    if not service_name:
        raise ValueError("Tên dịch vụ không được để trống")
    if new_data.price < 0:
        raise ValueError("Đơn giá phải lớn hơn hoặc bằng 0")

    existing_service = session.scalar(
        select(Service.id).where(
            Service.houseId == new_data.houseId,
            func.lower(Service.name) == service_name.lower(),
            Service.id != service_id,
        )
    )
    if existing_service is not None:
        raise ValueError(f'Dịch vụ "{service_name}" đã tồn tại trong dãy trọ này')

    service.name = service_name
    service.unit = new_data.unit.strip()
    service.price = new_data.price
    service.isMetered = new_data.isMetered
    service.isDefault = new_data.isDefault
    service.houseId = new_data.houseId
    session.commit()
    session.refresh(service)
    return _service_to_dict(service, new_house.name)


# Endpoint: DELETE /service/{service_id} — Service_router.delete_service
# Việc làm: Xoá dịch vụ (kiểm tra dịch vụ thuộc landlord).
def delete_service(
    session: Session,
    service_id: UUID,
    landlord_id: UUID,
) -> Optional[dict]:
    result = session.execute(
        select(Service, House.name.label("houseName"))
        .join(House, House.id == Service.houseId)
        .where(Service.id == service_id, House.landlord_id == landlord_id)
    ).first()
    if result is None:
        return None
    service, house_name = result

    meter_reading_count = session.scalar(
        select(func.count(MeterReading.id)).where(
            MeterReading.serviceId == service.id
        )
    )
    if meter_reading_count:
        raise ValueError("Dịch vụ đã được dùng để ghi chỉ số, không thể xóa")

    deleted_service = _service_to_dict(service, house_name)
    session.delete(service)
    session.commit()
    return deleted_service
