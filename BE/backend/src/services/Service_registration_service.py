from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import InvoiceStatus
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Notification import Notification
from src.models.Room import Room
from src.models.Service import Service
from src.models.Service_registration import ServiceRegistration
from src.models.User import User
from src.schema.service_registration import ServiceRegistrationCreate
from src.services.Invoice_service import sync_unpaid_invoices

MONTHS_AHEAD = 12


def _month_index(billing_month: str) -> int:
    year, month = billing_month.split("-")
    return int(year) * 12 + int(month)


def _allowed_months() -> list[str]:
    now = datetime.now()
    result = []
    year, month = now.year, now.month
    for _ in range(MONTHS_AHEAD):
        result.append(f"{year:04d}-{month:02d}")
        month += 1
        if month > 12:
            month = 1
            year += 1
    return result


def _ensure_contract_of_tenant(session: Session, contract_id: UUID, tenant_id: UUID) -> Contract:
    contract = session.get(Contract, contract_id)
    if contract is None:
        raise ValueError("Hợp đồng không tồn tại")
    linked = session.get(ContractTenant, (contract_id, tenant_id))
    if linked is None or not linked.isActive:
        raise PermissionError("Bạn không thuộc hợp đồng này")
    if not contract.isActive:
        raise ValueError("Hợp đồng đã kết thúc, không thể đăng ký dịch vụ")
    return contract


def _ensure_invoice_not_paid(session: Session, contract_id: UUID, billing_month: str) -> None:
    """Hoá đơn đã thanh toán thì khoá, không cho thay đổi dịch vụ.

    Nếu hoá đơn tháng đó mới lập và còn UNPAID thì vẫn cho đổi đăng ký dịch vụ;
    sau đó `sync_unpaid_invoices` sẽ tự tính lại hoá đơn (kiểu giỏ hàng).
    """
    invoice = session.scalar(
        select(Invoice).where(
            Invoice.contractId == contract_id,
            Invoice.billingMonth == billing_month,
        )
    )
    if invoice is not None and invoice.status == InvoiceStatus.PAID:
        raise ValueError(
            "Hoá đơn tháng này đã được thanh toán, không thể thay đổi đăng ký dịch vụ"
        )


def _serialize(
    session: Session,
    registration: ServiceRegistration,
    service: Service,
    room: Room,
    house: House,
    viewer_id: Optional[UUID] = None,
    is_main_tenant: bool = False,
    is_landlord: bool = False,
) -> dict:
    requester_name = None
    if registration.requestedBy:
        requester_name = session.scalar(
            select(User.name).where(User.id == registration.requestedBy)
        )
    can_cancel = registration.status == "ACTIVE" and (
        is_landlord
        or is_main_tenant
        or (viewer_id is not None and registration.requestedBy == viewer_id)
    )
    return {
        "id": str(registration.id),
        "contractId": str(registration.contractId),
        "serviceId": str(registration.serviceId),
        "billingMonth": registration.billingMonth,
        "quantity": float(registration.quantity),
        "status": registration.status,
        "requestedBy": str(registration.requestedBy) if registration.requestedBy else None,
        "requestedByName": requester_name,
        "canCancel": bool(can_cancel),
        "createdAt": registration.createdAt.isoformat() if registration.createdAt else None,
        "updatedAt": registration.updatedAt.isoformat() if registration.updatedAt else None,
        "serviceName": service.name,
        "serviceUnit": service.unit,
        "servicePrice": float(service.price),
        "isMetered": bool(service.isMetered),
        "roomId": str(room.id),
        "roomName": room.name,
        "houseId": str(house.id),
        "houseName": house.name,
        "estimatedTotal": float(Decimal(registration.quantity) * Decimal(service.price)),
    }


def _base_query():
    return (
        select(ServiceRegistration, Service, Room, House)
        .select_from(ServiceRegistration)
        .join(Service, Service.id == ServiceRegistration.serviceId)
        .join(Contract, Contract.id == ServiceRegistration.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
    )


# Endpoint: GET /service-registration/my — Service_registration_router.get_my_registrations
# Việc làm: Danh sách đăng ký dịch vụ của khách thuê (lọc theo billing_month).
def get_registrations_for_tenant(session: Session, tenant_id: UUID, billing_month: Optional[str] = None) -> list[dict]:
    conditions = [
        ContractTenant.tenantId == tenant_id,
        ContractTenant.isActive.is_(True),
    ]
    if billing_month is not None:
        conditions.append(ServiceRegistration.billingMonth == billing_month)

    rows = session.execute(
        _base_query()
        .join(ContractTenant, ContractTenant.contractId == ServiceRegistration.contractId)
        .where(*conditions)
        .order_by(ServiceRegistration.billingMonth.desc(), ServiceRegistration.createdAt.desc())
    ).all()

    main_contract_ids = set(
        session.scalars(
            select(ContractTenant.contractId).where(
                ContractTenant.tenantId == tenant_id,
                ContractTenant.isActive.is_(True),
                ContractTenant.isMainTenant.is_(True),
            )
        ).all()
    )
    return [
        _serialize(
            session,
            reg,
            service,
            room,
            house,
            viewer_id=tenant_id,
            is_main_tenant=reg.contractId in main_contract_ids,
        )
        for reg, service, room, house in rows
    ]


# Endpoint: GET /service-registration/all — Service_registration_router.get_landlord_registrations
# Việc làm: Danh sách đăng ký dịch vụ thuộc nhà của landlord (lọc tháng/trạng thái).
def get_registrations_for_landlord(
    session: Session,
    landlord_id: UUID,
    billing_month: Optional[str] = None,
    status: Optional[str] = None,
) -> list[dict]:
    conditions = [House.landlord_id == landlord_id]
    if billing_month is not None:
        conditions.append(ServiceRegistration.billingMonth == billing_month)
    if status is not None:
        conditions.append(ServiceRegistration.status == status)

    rows = session.execute(
        _base_query().where(*conditions).order_by(
            ServiceRegistration.billingMonth.desc(),
            House.name,
            Room.name,
            Service.name,
        )
    ).all()

    result = []
    for reg, service, room, house in rows:
        item = _serialize(
            session,
            reg,
            service,
            room,
            house,
            viewer_id=landlord_id,
            is_landlord=True,
        )
        tenant = session.execute(
            select(User.name, User.phone)
            .join(ContractTenant, ContractTenant.tenantId == User.id)
            .where(
                ContractTenant.contractId == reg.contractId,
                ContractTenant.isActive.is_(True),
            )
            .order_by(ContractTenant.isMainTenant.desc())
            .limit(1)
        ).first()
        item["tenantName"] = tenant.name if tenant else None
        item["tenantPhone"] = tenant.phone if tenant else None
        result.append(item)
    return result


# Endpoint: GET /service-registration/overview — Service_registration_router.get_registration_overview
# Việc làm: Tổng quan đăng ký dịch vụ cho khách thuê: HĐ active, dịch vụ đã đăng ký, tháng...
def get_tenant_overview(session: Session, tenant_id: UUID) -> dict:
    contracts = session.execute(
        select(Contract, Room, House, ContractTenant)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            ContractTenant.tenantId == tenant_id,
            ContractTenant.isActive.is_(True),
            Contract.isActive.is_(True),
        )
        .order_by(Contract.createdAt.desc())
    ).all()

    months = _allowed_months()
    result = []
    for contract, room, house, my_link in contracts:
        services = session.scalars(
            select(Service)
            .where(Service.houseId == house.id)
            .order_by(Service.isDefault.desc(), Service.name)
        ).all()

        registrations = session.execute(
            _base_query()
            .where(
                ServiceRegistration.contractId == contract.id,
                ServiceRegistration.billingMonth.in_(months),
            )
            .order_by(Service.name)
        ).all()

        invoiced = session.execute(
            select(Invoice.billingMonth, Invoice.status).where(
                Invoice.contractId == contract.id,
                Invoice.billingMonth.in_(months),
            )
        ).all()
        invoiced_months = [row.billingMonth for row in invoiced]
        locked_months = [
            row.billingMonth for row in invoiced if row.status == InvoiceStatus.PAID
        ]

        landlord = session.get(User, house.landlord_id)
        result.append({
            "id": str(contract.id),
            "isMainTenant": bool(my_link.isMainTenant),
            "roomId": str(room.id),
            "roomName": room.name,
            "roomPrice": float(room.price),
            "houseName": house.name,
            "houseAddress": house.address,
            "landlordName": landlord.name if landlord else None,
            "landlordPhone": landlord.phone if landlord else None,
            "startDate": contract.startDate.isoformat() if contract.startDate else None,
            "endDate": contract.endDate.isoformat() if contract.endDate else None,
            "services": [
                {
                    "id": str(service.id),
                    "name": service.name,
                    "unit": service.unit,
                    "price": float(service.price),
                    "isDefault": bool(service.isDefault),
                    "isMetered": bool(service.isMetered),
                    "isRegisterable": not service.isDefault and not service.isMetered,
                }
                for service in services
            ],
            "registrations": [
                _serialize(
                    session,
                    reg,
                    service,
                    reg_room,
                    reg_house,
                    viewer_id=tenant_id,
                    is_main_tenant=bool(my_link.isMainTenant),
                )
                for reg, service, reg_room, reg_house in registrations
            ],
            "invoicedMonths": list(invoiced_months),
            "lockedMonths": locked_months,
        })

    return {
        "months": months,
        "currentMonth": months[0],
        "contracts": result,
    }


# Endpoint: POST /service-registration — Service_registration_router.create_registration
# Việc làm: Khách đăng ký dịch vụ theo tháng: kiểm tra HĐ của mình, chưa xuất hoá đơn tháng đó...
def create_registration(session: Session, tenant: User, payload: ServiceRegistrationCreate) -> dict:
    if payload.billingMonth not in _allowed_months():
        raise ValueError("Chỉ được đăng ký từ tháng hiện tại đến 12 tháng tiếp theo")

    contract = _ensure_contract_of_tenant(session, payload.contractId, tenant.id)
    _ensure_invoice_not_paid(session, contract.id, payload.billingMonth)

    room = session.get(Room, contract.roomId)
    if room is None:
        raise ValueError("Phòng của hợp đồng không tồn tại")
    house = session.get(House, room.houseId)
    if house is None:
        raise ValueError("Nhà của hợp đồng không tồn tại")

    service = session.get(Service, payload.serviceId)
    if service is None:
        raise ValueError("Dịch vụ không tồn tại")
    if service.houseId != house.id:
        raise ValueError("Dịch vụ không thuộc nhà bạn đang thuê")
    if service.isDefault:
        raise ValueError("Dịch vụ mặc định đã được tính tự động, không cần đăng ký")
    if service.isMetered:
        raise ValueError("Dịch vụ tính theo chỉ số không cần đăng ký, sẽ tính theo đồng hồ")

    existing = session.scalar(
        select(ServiceRegistration).where(
            ServiceRegistration.contractId == contract.id,
            ServiceRegistration.serviceId == service.id,
            ServiceRegistration.billingMonth == payload.billingMonth,
        )
    )

    if existing is not None and existing.status == "ACTIVE":
        raise ValueError("Bạn đã đăng ký dịch vụ này cho tháng này")

    if existing is not None:
        existing.status = "ACTIVE"
        existing.quantity = payload.quantity
        existing.requestedBy = tenant.id
        existing.updatedAt = datetime.now()
        registration = existing
    else:
        registration = ServiceRegistration(
            contractId=contract.id,
            serviceId=service.id,
            billingMonth=payload.billingMonth,
            quantity=payload.quantity,
            status="ACTIVE",
            requestedBy=tenant.id,
        )
        session.add(registration)

    try:
        session.flush()
        # Nếu hoá đơn tháng này đã lập nhưng còn UNPAID thì cộng dịch vụ mới vào hoá đơn
        sync_unpaid_invoices(session, [contract.id], payload.billingMonth)
        session.add(Notification(
            title="Tenant đăng ký dịch vụ",
            content=(
                f"{tenant.name} đăng ký {service.name} cho phòng {room.name} "
                f"tháng {payload.billingMonth} (số lượng {payload.quantity})."
            ),
            type="BILLING",
            senderId=tenant.id,
            receiverId=house.landlord_id,
            isRead=False,
        ))
        # Báo thêm cho các thành viên khác trong hợp đồng (người thuê chính / ở ghép)
        my_link = session.get(ContractTenant, (contract.id, tenant.id))
        member_notification_title = (
            "Người thuê chính đăng ký dịch vụ"
            if my_link is not None and my_link.isMainTenant
            else "Người ở ghép đăng ký dịch vụ"
        )
        other_links = session.scalars(
            select(ContractTenant).where(
                ContractTenant.contractId == contract.id,
                ContractTenant.isActive.is_(True),
                ContractTenant.tenantId != tenant.id,
            )
        ).all()
        for link in other_links:
            session.add(Notification(
                title=member_notification_title,
                content=(
                    f"{tenant.name} đã đăng ký thêm {service.name} cho phòng {room.name} "
                    f"tháng {payload.billingMonth} (số lượng {payload.quantity})."
                ),
                type="BILLING",
                senderId=tenant.id,
                receiverId=link.tenantId,
                isRead=False,
            ))
        session.commit()
    except Exception:
        session.rollback()
        raise

    session.refresh(registration)
    my_link = session.get(ContractTenant, (contract.id, tenant.id))
    return _serialize(
        session,
        registration,
        service,
        room,
        house,
        viewer_id=tenant.id,
        is_main_tenant=bool(my_link and my_link.isMainTenant),
    )


# Endpoint: DELETE /service-registration/{registration_id} — Service_registration_router.cancel_registration
# Việc làm: Huỷ đăng ký dịch vụ (kiểm tra quyền sở hữu và trạng thái).
def cancel_registration(session: Session, user: User, registration_id: UUID) -> dict:
    registration = session.get(ServiceRegistration, registration_id)
    if registration is None:
        raise ValueError("Không tìm thấy đăng ký dịch vụ")
    if registration.status == "CANCELLED":
        raise ValueError("Đăng ký này đã được huỷ")

    contract = session.get(Contract, registration.contractId)
    if contract is None:
        raise ValueError("Hợp đồng không tồn tại")

    room = session.get(Room, contract.roomId)
    house = session.get(House, room.houseId) if room else None
    if house is None:
        raise ValueError("Nhà của hợp đồng không tồn tại")

    linked = None
    if user.role == "TENANT":
        linked = session.get(ContractTenant, (contract.id, user.id))
        if linked is None or not linked.isActive:
            raise PermissionError("Bạn không thuộc hợp đồng này")
        if registration.requestedBy != user.id and not linked.isMainTenant:
            raise PermissionError(
                "Chỉ người đã đăng ký dịch vụ, người thuê chính hoặc chủ trọ mới có quyền huỷ"
            )
    elif user.role != "LANDLORD" or house.landlord_id != user.id:
        raise PermissionError("Bạn không có quyền huỷ đăng ký này")

    billing_month = registration.billingMonth
    _ensure_invoice_not_paid(session, contract.id, billing_month)

    service = session.get(Service, registration.serviceId)
    service_name = service.name if service else "dịch vụ"

    registration.status = "CANCELLED"
    registration.updatedAt = datetime.now()
    try:
        session.flush()
        # Hoá đơn UNPAID của tháng này tự bỏ dòng dịch vụ vừa huỷ
        sync_unpaid_invoices(session, [contract.id], billing_month)

        # Gửi thông báo khi huỷ đăng ký dịch vụ (không báo lại chính người thao tác, tránh trùng)
        notified: set[UUID] = set()

        def notify(receiver_id, title, content):
            if receiver_id is None or receiver_id == user.id or receiver_id in notified:
                return
            notified.add(receiver_id)
            session.add(Notification(
                title=title,
                content=content,
                type="BILLING",
                senderId=user.id,
                receiverId=receiver_id,
                isRead=False,
            ))

        member_links = session.scalars(
            select(ContractTenant).where(
                ContractTenant.contractId == contract.id,
                ContractTenant.isActive.is_(True),
            )
        ).all()

        if user.role == "TENANT":
            notify(
                house.landlord_id,
                "Huỷ đăng ký dịch vụ",
                f"{user.name} đã huỷ đăng ký {service_name} cho phòng {room.name} tháng {billing_month}.",
            )
            for link in member_links:
                notify(
                    link.tenantId,
                    "Thành viên huỷ đăng ký dịch vụ",
                    f"{user.name} đã huỷ đăng ký {service_name} phòng {room.name} tháng {billing_month}.",
                )
            # Người đăng ký có thể đã rời phòng (không còn trong member_links) — vẫn báo cho họ
            notify(
                registration.requestedBy,
                "Đăng ký dịch vụ đã bị huỷ",
                f"{user.name} đã huỷ đăng ký {service_name} phòng {room.name} tháng {billing_month}.",
            )
        else:
            notify(
                registration.requestedBy,
                "Chủ trọ huỷ đăng ký dịch vụ",
                f"Chủ trọ đã huỷ đăng ký {service_name} phòng {room.name} tháng {billing_month}.",
            )
            for link in member_links:
                notify(
                    link.tenantId,
                    "Chủ trọ huỷ đăng ký dịch vụ",
                    f"Chủ trọ đã huỷ đăng ký {service_name} phòng {room.name} tháng {billing_month}.",
                )

        session.commit()
        session.refresh(registration)
    except Exception:
        session.rollback()
        raise

    return _serialize(
        session,
        registration,
        service,
        room,
        house,
        viewer_id=user.id if user.role == "TENANT" else None,
        is_main_tenant=bool(
            user.role == "TENANT" and linked is not None and linked.isMainTenant
        ),
        is_landlord=user.role == "LANDLORD",
    )
