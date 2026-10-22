from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.service import ServiceCreate, ServiceResponse
from src.models.Service import Service
from uuid import UUID


# Lấy thông tin 1 dịch vụ theo id
def get_service(session: Session, service_id: UUID) -> Optional[ServiceResponse]:
    stmt = session.query(Service).where(Service.id == service_id)
    service = session.scalars(stmt).one_or_none()
    if service is None:
        return None
    return ServiceResponse.model_validate(service)


# Lấy danh sách dịch vụ (có thể lọc theo houseId)
def get_services(session: Session, house_id: Optional[UUID] = None) -> List[ServiceResponse]:
    stmt = session.query(Service)
    if house_id is not None:
        stmt = stmt.where(Service.houseId == house_id)
    services = session.scalars(stmt).all()
    return [ServiceResponse.model_validate(s) for s in services]


# Tạo dịch vụ mới
def add_service(session: Session, service_create: ServiceCreate) -> ServiceResponse:
    service = Service(**service_create.model_dump())
    session.add(service)
    session.commit()
    session.refresh(service)
    return ServiceResponse.model_validate(service)


# Xóa dịch vụ theo id
def delete_service(session: Session, service_id: UUID) -> Optional[ServiceResponse]:
    stmt = session.query(Service).where(Service.id == service_id)
    service_deleted = session.scalars(stmt).one_or_none()
    if service_deleted is None:
        return None
    session.delete(service_deleted)
    session.commit()
    return ServiceResponse.model_validate(service_deleted)


# Cập nhật dịch vụ theo id
def update_service(
    session: Session,
    service_id: UUID,
    new_service: ServiceCreate,
) -> Optional[ServiceResponse]:
    stmt = session.query(Service).where(Service.id == service_id)
    service_updated = session.scalars(stmt).one_or_none()
    if service_updated is None:
        return None
    for key, value in new_service.model_dump().items():
        setattr(service_updated, key, value)
    session.commit()
    session.refresh(service_updated)
    return ServiceResponse.model_validate(service_updated)
