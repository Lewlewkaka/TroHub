from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from uuid import UUID
from sqlalchemy import and_, delete, or_, select
from sqlalchemy.exc import IntegrityError

from sqlalchemy.orm import Session

from src.models.Invoice import Invoice
from src.models.Invoice_detail import InvoiceDetail
from src.models.Invoice_payment import InvoicePayment
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Meter_reading import MeterReading
from src.models.Notification import Notification
from src.models.Room import Room
from src.models.House import House
from src.models.Service import Service
from src.models.Service_registration import ServiceRegistration
from src.models.User import User
from src.models.Enum import InvoiceStatus


def _validate_billing_month(billing_month: str) -> None:
    if len(billing_month) != 7 or billing_month[4] != "-":
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")
    try:
        month = int(billing_month[5:])
    except ValueError:
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")
    if month < 1 or month > 12:
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")


def _previous_month(billing_month: str) -> str:
    """Tháng dùng để lấy chỉ số điện/nước của hoá đơn tháng billing_month."""
    _validate_billing_month(billing_month)
    year, month = (int(part) for part in billing_month.split("-"))
    if month == 1:
        return f"{year - 1}-12"
    return f"{year}-{month - 1:02d}"


def _month_label(billing_month: str) -> str:
    return f"{billing_month[5:7]}/{billing_month[:4]}"


# Endpoint: GET /invoice/all — Invoice_router.list_invoices
# Việc làm: Danh sách hoá đơn của landlord (lọc theo billing_month/status/house).
def get_invoice_list(
    session: Session,
    landlord_id: UUID,
    billing_month: Optional[str] = None,
    status: Optional[InvoiceStatus] = None,
    house_id: Optional[UUID] = None,
) -> List[dict]:
    conditions = [House.landlord_id == landlord_id]
    if billing_month is not None:
        conditions.append(Invoice.billingMonth == billing_month)
    if status is not None:
        conditions.append(Invoice.status == status)
    if house_id is not None:
        conditions.append(House.id == house_id)

    stmt = (
        select(
            Invoice,
            Room.name.label("room_name"),
            House.name.label("house_name"),
        )
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(*conditions)
        .order_by(Invoice.billingMonth.desc(), Invoice.createdAt.desc())
    )
    rows = session.execute(stmt).all()

    invoice_ids = [row.Invoice.id for row in rows]
    contract_ids = [row.Invoice.contractId for row in rows]
    details_map = _get_details_map(session, invoice_ids)
    tenant_map = _get_tenant_map(session, contract_ids)

    result = []
    for row in rows:
        invoice = row.Invoice
        tenant = tenant_map.get(invoice.contractId) or {}
        result.append({
            "id": invoice.id,
            "billingMonth": invoice.billingMonth,
            "totalAmount": float(invoice.totalAmount),
            "amountPaid": float(invoice.amountPaid),
            "status": invoice.status,
            "paymentProof": invoice.paymentProof,
            "contractId": invoice.contractId,
            "createdAt": invoice.createdAt,
            "updatedAt": invoice.updatedAt,
            "roomName": row.room_name,
            "houseName": row.house_name,
            "tenantName": invoice.tenantNameSnapshot or tenant.get("name"),
            "tenantPhone": tenant.get("phone"),
            "tenantNames": tenant.get("tenantNames", []),
            "coTenantNames": tenant.get("coTenantNames", []),
            "details": details_map.get(invoice.id, []),
        })
    return result


def _get_details_map(session: Session, invoice_ids: list[UUID]) -> dict:
    if not invoice_ids:
        return {}
    rows = session.execute(
        select(InvoiceDetail, Service.unit)
        .outerjoin(Service, Service.id == InvoiceDetail.serviceId)
        .where(InvoiceDetail.invoiceId.in_(invoice_ids))
        .order_by(InvoiceDetail.invoiceId, InvoiceDetail.type, InvoiceDetail.name)
    ).all()
    result: dict = {}
    for detail, unit in rows:
        result.setdefault(detail.invoiceId, []).append({
            "id": detail.id,
            "name": detail.name,
            "type": _detail_type(detail.type, unit),
            "quantity": float(detail.quantity),
            "unitPrice": float(detail.unitPrice),
            "total": float(detail.total),
        })
    return result


def _detail_type(detail_type: str, unit: Optional[str]) -> str:
    if detail_type == "ROOM":
        return "RENT"
    if detail_type == "SERVICE" and unit:
        normalized = unit.strip().lower()
        if normalized == "kwh":
            return "ELECTRICITY"
        if normalized in ("m3", "m³"):
            return "WATER"
    return detail_type


def _get_tenant_map(session: Session, contract_ids: list[UUID]) -> dict:
    """Người thuê chính + danh sách người ở ghép của từng hợp đồng.

    Hoá đơn gắn với hợp đồng/phòng nên mọi người trong hợp đồng dùng chung
    một hoá đơn. `name`/`phone` là người thuê chính; `tenantNames` gồm tất cả
    thành viên; `coTenantNames` là các thành viên ở ghép (không phải chính).
    """
    if not contract_ids:
        return {}
    rows = session.execute(
        select(
            ContractTenant.contractId,
            ContractTenant.isMainTenant,
            User.name,
            User.phone,
        )
        .join(User, User.id == ContractTenant.tenantId)
        .where(
            ContractTenant.contractId.in_(contract_ids),
            ContractTenant.isActive.is_(True),
        )
        .order_by(ContractTenant.contractId, ContractTenant.isMainTenant.desc())
    ).all()
    result: dict = {}
    for row in rows:
        entry = result.get(row.contractId)
        if entry is None:
            entry = {
                "name": row.name,
                "phone": row.phone,
                "tenantNames": [],
                "coTenantNames": [],
            }
            result[row.contractId] = entry
        entry["tenantNames"].append(row.name)
        if not row.isMainTenant:
            entry["coTenantNames"].append(row.name)
    return result


def _resolve_contract(session: Session, landlord_id: UUID, contract_id: UUID):
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(Contract.id == contract_id)
    ).first()
    if row is None:
        raise ValueError("Hợp đồng không tồn tại")
    contract, room, house = row
    if house.landlord_id != landlord_id:
        raise PermissionError("Bạn không có quyền lập hoá đơn cho hợp đồng này")
    if not contract.isActive:
        raise ValueError("Hợp đồng đã kết thúc, không thể lập hoá đơn")
    return contract, room, house


def _build_invoice_context(
    session: Session,
    room_ids: list[UUID],
    contract_ids: list[UUID],
    house_ids: list[UUID],
    billing_month: str,
) -> dict:
    """Nạp trước dữ liệu cần cho việc tính hoá đơn (chỉ số tháng trước, dịch vụ, đăng ký).

    Gom thành vài truy vấn theo lô để màn hình giỏ hoá đơn không bị N+1.
    """
    reading_month = _previous_month(billing_month)
    metered_by_house: dict = {}
    default_by_house: dict = {}
    reading_by_key: dict = {}
    registrations_by_contract: dict = {}

    house_ids = list(dict.fromkeys(house_ids))
    room_ids = list(dict.fromkeys(room_ids))
    contract_ids = list(dict.fromkeys(contract_ids))

    if house_ids:
        services = session.scalars(
            select(Service)
            .where(Service.houseId.in_(house_ids))
            .order_by(Service.name)
        ).all()
        for service in services:
            if service.isMetered:
                metered_by_house.setdefault(service.houseId, []).append(service)
            elif service.isDefault:
                default_by_house.setdefault(service.houseId, []).append(service)

    if room_ids:
        rows = session.execute(
            select(MeterReading, Service)
            .join(Service, Service.id == MeterReading.serviceId)
            .where(
                MeterReading.roomId.in_(room_ids),
                MeterReading.billingMonth == reading_month,
            )
        ).all()
        for reading, _service in rows:
            reading_by_key[(reading.roomId, reading.serviceId)] = reading

    if contract_ids:
        rows = session.execute(
            select(ServiceRegistration, Service)
            .join(Service, Service.id == ServiceRegistration.serviceId)
            .where(
                ServiceRegistration.contractId.in_(contract_ids),
                ServiceRegistration.billingMonth == billing_month,
                ServiceRegistration.status == "ACTIVE",
            )
            .order_by(Service.name)
        ).all()
        for registration, service in rows:
            registrations_by_contract.setdefault(registration.contractId, []).append(
                (registration, service)
            )

    return {
        "billing_month": billing_month,
        "reading_month": reading_month,
        "metered_by_house": metered_by_house,
        "default_by_house": default_by_house,
        "reading_by_key": reading_by_key,
        "registrations_by_contract": registrations_by_contract,
    }


def _collect_invoice_lines(
    session: Session,
    contract: Contract,
    room: Room,
    house: House,
    billing_month: str,
    context: dict | None = None,
) -> tuple[list, list]:
    """Tính các dòng tiền của hoá đơn tháng billing_month.

    - Tiền phòng, dịch vụ mặc định, dịch vụ đăng ký: tính theo tháng billing_month.
    - Điện/nước: lấy chỉ số của tháng TRƯỚC (billing_month - 1).
    - Thiếu chỉ số tháng trước KHÔNG chặn hoá đơn: trả về dòng tạm 0đ trong `pending`
      để hoá đơn vẫn tính được các khoản còn lại (kiểu giỏ hàng).
    """
    if context is None:
        context = _build_invoice_context(
            session, [room.id], [contract.id], [house.id], billing_month
        )

    reading_month = context["reading_month"]
    room_price = Decimal(room.price)
    lines = [{
        "name": f"Tiền phòng {room.name}",
        "type": "ROOM",
        "unit": None,
        "quantity": Decimal("1"),
        "unitPrice": room_price,
        "total": room_price,
        "serviceId": None,
        "readingMonth": None,
    }]

    pending: list = []
    metered_service_ids = set()
    for service in context["metered_by_house"].get(house.id, []):
        metered_service_ids.add(service.id)
        reading = context["reading_by_key"].get((room.id, service.id))
        if reading is None or reading.newValue is None:
            pending.append({
                "serviceId": str(service.id),
                "name": service.name,
                "unit": service.unit,
                "readingMonth": reading_month,
                "message": (
                    f"Chưa chốt chỉ số {service.name} tháng {_month_label(reading_month)}"
                ),
            })
            continue
        quantity = Decimal(reading.newValue - reading.oldValue) # tinh dien nuoc = so moi - so cu x gia tien
        if quantity < 0:
            pending.append({
                "serviceId": str(service.id),
                "name": service.name,
                "unit": service.unit,
                "readingMonth": reading_month,
                "message": (
                    f"Chỉ số {service.name} tháng {_month_label(reading_month)} không hợp lệ"
                ),
            })
            continue
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "unit": service.unit,
            "quantity": quantity,
            "unitPrice": unit_price,
            "total": (quantity * unit_price).quantize(Decimal("0.01")),
            "serviceId": service.id,
            "readingMonth": reading_month,
        })

    for service in context["default_by_house"].get(house.id, []):
        if service.id in metered_service_ids:
            continue
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "unit": service.unit,
            "quantity": Decimal("1"),
            "unitPrice": unit_price,
            "total": unit_price,
            "serviceId": service.id,
            "readingMonth": None,
        })

    for registration, service in context["registrations_by_contract"].get(contract.id, []):
        if service.id in metered_service_ids:
            continue
        quantity = Decimal(registration.quantity)
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "unit": service.unit,
            "quantity": quantity,
            "unitPrice": unit_price,
            "total": (quantity * unit_price).quantize(Decimal("0.01")),
            "serviceId": service.id,
            "readingMonth": None,
        })

    return lines, pending


def _format_invoice_details(lines: list) -> list:
    return [
        {
            "name": line["name"],
            "type": _detail_type(line["type"], line.get("unit")),
            "quantity": float(line["quantity"]),
            "unitPrice": float(line["unitPrice"]),
            "total": float(line["total"]),
        }
        for line in lines
    ]


def _build_invoice_data(
    session: Session,
    landlord_id: UUID,
    contract_id: UUID,
    billing_month: str,
    check_existing: bool = True,
) -> tuple[dict, list]:
    _validate_billing_month(billing_month)

    contract, room, house = _resolve_contract(session, landlord_id, contract_id)
    if check_existing:
        existing = session.scalar(
            select(Invoice.id)
            .where(Invoice.contractId == contract.id, Invoice.billingMonth == billing_month)
            .limit(1)
        )
        if existing is not None:
            raise ValueError(f"Hoá đơn tháng {billing_month} của phòng {room.name} đã tồn tại")

    lines, pending = _collect_invoice_lines(session, contract, room, house, billing_month)
    total_amount = sum((line["total"] for line in lines), Decimal("0"))

    info = {
        "contractId": str(contract.id),
        "billingMonth": billing_month,
        "readingMonth": _previous_month(billing_month),
        "roomId": str(room.id),
        "roomName": room.name,
        "houseId": str(house.id),
        "houseName": house.name,
        "totalAmount": float(total_amount),
        "pending": pending,
        "hasPending": bool(pending),
        "details": _format_invoice_details(lines),
    }
    return info, lines


def _existing_invoice_map(session: Session, contract_id: UUID, billing_month: str) -> dict:
    invoice = session.scalar(
        select(Invoice).where(
            Invoice.contractId == contract_id,
            Invoice.billingMonth == billing_month,
        )
    )
    if invoice is None:
        return {}
    return {
        "id": str(invoice.id),
        "status": (
            invoice.status.value if hasattr(invoice.status, "value") else str(invoice.status)
        ),
        "totalAmount": float(invoice.totalAmount),
        "amountPaid": float(invoice.amountPaid),
        "details": _get_details_map(session, [invoice.id]).get(invoice.id, []),
    }


def _apply_existing_invoice(info: dict, existing: dict) -> None:
    """Nếu tháng đã có hoá đơn, preview hiển thị đúng số tiền đã chốt trên hoá đơn.

    Hoá đơn UNPAID sẽ tự đồng bộ khi ghi chỉ số / đổi dịch vụ; còn hoá đơn đã
    lưu là con số khách nhìn thấy để thanh toán nên không lấy tạm tính realtime
    đè lên.
    """
    if not existing:
        info["invoice"] = None
        return
    info["invoice"] = {
        "id": existing["id"],
        "status": existing["status"],
        "totalAmount": existing["totalAmount"],
        "amountPaid": existing["amountPaid"],
    }
    info["totalAmount"] = existing["totalAmount"]
    if existing.get("details"):
        info["details"] = existing["details"]


# Endpoint: GET /invoice/preview — Invoice_router.preview_invoice
# Việc làm: Tính trước hoá đơn 1 hợp đồng trong tháng (kiểu giỏ hàng, KHÔNG lưu DB).
def preview_invoice(session: Session, landlord_id: UUID, contract_id: UUID, billing_month: str) -> dict:
    info, _ = _build_invoice_data(
        session, landlord_id, contract_id, billing_month, check_existing=False
    )
    # _resolve_contract đã kiểm tra quyền và trả về hợp đồng; lấy lại id hợp đồng từ info
    contract_uuid = UUID(info["contractId"])
    existing = _existing_invoice_map(session, contract_uuid, billing_month)
    _apply_existing_invoice(info, existing)
    return info


# Endpoint: GET /invoice/my/preview — Invoice_router.preview_my_invoice
# Việc làm: Khách thuê xem trước hoá đơn tháng của hợp đồng đang hiệu lực (giỏ hàng).
def preview_my_invoice(session: Session, tenant_id: UUID, billing_month: str) -> dict:
    _validate_billing_month(billing_month)
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            ContractTenant.tenantId == tenant_id,
            ContractTenant.isActive.is_(True),
            Contract.isActive.is_(True),
        )
        .order_by(Contract.createdAt.desc())
    ).first()
    if row is None:
        raise ValueError("Bạn chưa có hợp đồng thuê phòng")

    contract, _room, house = row
    info, _ = _build_invoice_data(
        session, house.landlord_id, contract.id, billing_month, check_existing=False
    )
    existing = _existing_invoice_map(session, contract.id, billing_month)
    _apply_existing_invoice(info, existing)
    return info


# Endpoint: POST /invoice — Invoice_router.create_invoice
# Việc làm: Tạo hoá đơn cho 1 hợp đồng theo tháng (chặn trùng tháng).
def _build_tenant_name_snapshot(session: Session, contract_id: UUID) -> Optional[str]:
    rows = session.execute(
        select(User.name, ContractTenant.isMainTenant)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .where(
            ContractTenant.contractId == contract_id,
            ContractTenant.isActive.is_(True),
        )
        .order_by(ContractTenant.isMainTenant.desc(), User.name)
    ).all()
    if not rows:
        return None
    main_name = rows[0].name
    co_names = [r.name for r in rows[1:]]
    if co_names:
        return f"{main_name} (Ở ghép: {', '.join(co_names)})"
    return main_name


def create_invoice_for_contract(
    session: Session,
    landlord_id: UUID,
    contract_id: UUID,
    billing_month: str,
    notify_user: Optional[User] = None,
) -> dict:
    data, lines = _build_invoice_data(session, landlord_id, contract_id, billing_month)
    tenant_snapshot = _build_tenant_name_snapshot(session, contract_id)

    try:
        invoice = Invoice(
            billingMonth=billing_month,
            totalAmount=Decimal(str(data["totalAmount"])),
            amountPaid=Decimal("0"),
            status=InvoiceStatus.UNPAID,
            tenantNameSnapshot=tenant_snapshot,
            contractId=contract_id,
        )
        session.add(invoice)
        session.flush()

        for line in lines:
            session.add(InvoiceDetail(
                name=line["name"],
                quantity=Decimal(line["quantity"]),
                unitPrice=Decimal(line["unitPrice"]),
                total=Decimal(line["total"]),
                type=line["type"],
                invoiceId=invoice.id,
                serviceId=line["serviceId"],
            ))
        if notify_user is not None:
            _notify_tenants(session, notify_user, data)
        session.commit()
        session.refresh(invoice)
    except IntegrityError:
        session.rollback()
        raise ValueError("Hoá đơn tháng này đã tồn tại")
    except Exception:
        session.rollback()
        raise

    return {
        "id": str(invoice.id),
        "billingMonth": invoice.billingMonth,
        "totalAmount": float(invoice.totalAmount),
        "amountPaid": float(invoice.amountPaid),
        "status": invoice.status,
        "contractId": str(invoice.contractId),
        "createdAt": invoice.createdAt.isoformat() if invoice.createdAt else None,
        "roomName": data["roomName"],
        "houseName": data["houseName"],
        "readingMonth": data.get("readingMonth"),
        "pending": data.get("pending", []),
        "details": data["details"],
    }


def get_invoice_board(session: Session, landlord_id: UUID, billing_month: str) -> dict:
    """Màn hình hoá đơn tháng: trả ĐẦY ĐỦ tất cả phòng của chủ trọ.

    Mỗi phòng thuộc 1 trong 3 nhóm:
    - Có hoá đơn tháng này (kể cả phòng đã trả/đổi hợp đồng): trả thông tin hoá đơn.
    - Đang có hợp đồng active nhưng chưa có hoá đơn: trả nháp tính realtime,
      `canCreate=True` để FE hiện nút tạo hoá đơn riêng cho phòng đó.
    - Không có hợp đồng active và chưa có hoá đơn: vẫn trả về để danh sách đủ
      phòng, `canCreate=False` (phòng trống/bảo trì không lập hoá đơn được).

    Điện/nước của nháp lấy theo chỉ số tháng trước; thiếu chỉ số ghi vào
    `pending`, không chặn việc tạo hoá đơn.
    """
    _validate_billing_month(billing_month)
    reading_month = _previous_month(billing_month)

    # Toàn bộ phòng của landlord (không chỉ phòng đang thuê).
    room_rows = session.execute(
        select(Room, House)
        .join(House, House.id == Room.houseId)
        .where(House.landlord_id == landlord_id)
        .order_by(House.name, Room.name)
    ).all()
    room_ids = [row.Room.id for row in room_rows]
    house_ids = [row.House.id for row in room_rows]

    # Hợp đồng đang active của từng phòng (mỗi phòng tối đa 1 HĐ active).
    active_by_room: dict = {}
    if room_ids:
        active_contracts = session.scalars(
            select(Contract)
            .where(
                Contract.roomId.in_(room_ids),
                Contract.isActive.is_(True),
            )
            .order_by(Contract.createdAt.desc())
        ).all()
        for contract in active_contracts:
            active_by_room.setdefault(contract.roomId, contract)

    # Hoá đơn của tháng, gắn qua Contract để biết thuộc phòng nào.
    invoices_by_room: dict = {}
    if room_ids:
        invoice_rows = session.execute(
            select(Invoice, Contract.roomId)
            .join(Contract, Contract.id == Invoice.contractId)
            .where(
                Contract.roomId.in_(room_ids),
                Invoice.billingMonth == billing_month,
            )
            .order_by(Invoice.createdAt.desc())
        ).all()
        for invoice, room_id in invoice_rows:
            invoices_by_room.setdefault(room_id, []).append(invoice)

    active_contracts = list(active_by_room.values())
    active_contract_ids = [contract.id for contract in active_contracts]
    invoice_contract_ids = [
        invoice.contractId
        for room_invoices in invoices_by_room.values()
        for invoice in room_invoices
    ]
    tenant_map = _get_tenant_map(
        session, active_contract_ids + invoice_contract_ids
    )
    details_map = _get_details_map(
        session,
        [
            invoice.id
            for room_invoices in invoices_by_room.values()
            for invoice in room_invoices
        ],
    )

    context = _build_invoice_context(
        session,
        room_ids,
        active_contract_ids,
        house_ids,
        billing_month,
    )

    items = []
    draft_count = 0
    draft_total = Decimal("0")
    pending_room_count = 0
    unpaid_count = 0
    unpaid_total = Decimal("0")
    paid_total = Decimal("0")
    empty_room_count = 0
    invoiced_count = 0

    for room, house in room_rows:
        active_contract = active_by_room.get(room.id)
        room_invoices = invoices_by_room.get(room.id, [])

        existing_invoice = None
        if active_contract is not None:
            existing_invoice = next(
                (
                    invoice
                    for invoice in room_invoices
                    if invoice.contractId == active_contract.id
                ),
                None,
            )
        elif room_invoices:
            # Phòng đã trả/đổi hợp đồng nhưng tháng này vẫn còn hoá đơn cũ.
            existing_invoice = room_invoices[0]

        tenant_contract_id = (
            existing_invoice.contractId
            if existing_invoice is not None
            else (active_contract.id if active_contract is not None else None)
        )
        tenant = tenant_map.get(tenant_contract_id) or {}
        room_status = (
            room.status.value
            if hasattr(room.status, "value")
            else str(room.status)
        )
        base_item = {
            "roomId": str(room.id),
            "roomName": room.name,
            "houseId": str(house.id),
            "houseName": house.name,
            "roomStatus": room_status,
            "hasContract": active_contract is not None,
            "contractId": (
                str(active_contract.id)
                if active_contract is not None
                else (
                    str(existing_invoice.contractId)
                    if existing_invoice is not None
                    else None
                )
            ),
            "tenantName": tenant.get("name"),
            "tenantPhone": tenant.get("phone"),
            "tenantNames": tenant.get("tenantNames", []),
            "coTenantNames": tenant.get("coTenantNames", []),
            "billingMonth": billing_month,
            "readingMonth": reading_month,
        }

        if existing_invoice is not None:
            invoiced_count += 1
            invoice_status = (
                existing_invoice.status.value
                if hasattr(existing_invoice.status, "value")
                else str(existing_invoice.status)
            )
            is_unpaid = invoice_status == "UNPAID"
            if is_unpaid:
                unpaid_count += 1
                unpaid_total += Decimal(existing_invoice.totalAmount)
            else:
                paid_total += Decimal(existing_invoice.totalAmount)

            pending = []
            if active_contract is not None and is_unpaid:
                _lines, pending = _collect_invoice_lines(
                    session,
                    active_contract,
                    room,
                    house,
                    billing_month,
                    context=context,
                )
                if pending:
                    pending_room_count += 1
            item = {
                **base_item,
                "id": str(existing_invoice.id),
                "hasInvoice": True,
                "canCreate": False,
                "invoiceId": str(existing_invoice.id),
                "status": invoice_status,
                "totalAmount": float(existing_invoice.totalAmount),
                "amountPaid": float(existing_invoice.amountPaid),
                "details": details_map.get(existing_invoice.id, []),
                "pending": pending,
                "hasPending": bool(pending),
                "paymentProof": existing_invoice.paymentProof,
                "createdAt": (
                    existing_invoice.createdAt.isoformat()
                    if existing_invoice.createdAt
                    else None
                ),
                "updatedAt": (
                    existing_invoice.updatedAt.isoformat()
                    if existing_invoice.updatedAt
                    else None
                ),
            }
        elif active_contract is not None:
            lines, pending = _collect_invoice_lines(
                session,
                active_contract,
                room,
                house,
                billing_month,
                context=context,
            )
            total_amount = sum(
                (line["total"] for line in lines), Decimal("0")
            )
            draft_count += 1
            draft_total += total_amount
            if pending:
                pending_room_count += 1
            item = {
                **base_item,
                "id": None,
                "hasInvoice": False,
                "canCreate": True,
                "invoiceId": None,
                "status": "DRAFT",
                "totalAmount": float(total_amount),
                "amountPaid": 0.0,
                "details": _format_invoice_details(lines),
                "pending": pending,
                "hasPending": bool(pending),
                "paymentProof": None,
                "createdAt": None,
                "updatedAt": None,
            }
        else:
            empty_room_count += 1
            item = {
                **base_item,
                "id": None,
                "hasInvoice": False,
                "canCreate": False,
                "invoiceId": None,
                "status": "NO_CONTRACT",
                "totalAmount": 0.0,
                "amountPaid": 0.0,
                "details": [],
                "pending": [],
                "hasPending": False,
                "paymentProof": None,
                "createdAt": None,
                "updatedAt": None,
            }
        items.append(item)

    return {
        "billingMonth": billing_month,
        "readingMonth": reading_month,
        "items": items,
        "summary": {
            "roomCount": len(room_rows),
            "activeContractCount": len(active_contracts),
            "invoicedCount": invoiced_count,
            "draftCount": draft_count,
            "draftTotal": float(draft_total),
            "emptyRoomCount": empty_room_count,
            "pendingRoomCount": pending_room_count,
            "unpaidCount": unpaid_count,
            "unpaidTotal": float(unpaid_total),
            "paidTotal": float(paid_total),
        },
    }


def sync_unpaid_invoices(
    session: Session, contract_ids: list[UUID], billing_month: str
) -> int:
    """Tính lại chi tiết các hoá đơn còn UNPAID của các hợp đồng trong tháng.

    Dùng khi chỉ số điện/nước hoặc đăng ký dịch vụ thay đổi: hoá đơn chưa thu tiền
    tự cập nhật theo (giống cập nhật giỏ hàng); hoá đơn đã PAID thì giữ nguyên.
    Trả về số hoá đơn đã cập nhật.
    """
    contract_ids = list(dict.fromkeys(contract_ids))
    if not contract_ids:
        return 0
    _validate_billing_month(billing_month)

    rows = session.execute(
        select(Invoice, Contract, Room, House)
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            Invoice.contractId.in_(contract_ids),
            Invoice.billingMonth == billing_month,
        )
    ).all()
    unpaid_rows = [row for row in rows if row.Invoice.status != InvoiceStatus.PAID]
    if not unpaid_rows:
        return 0

    context = _build_invoice_context(
        session,
        [row.Room.id for row in unpaid_rows],
        [row.Contract.id for row in unpaid_rows],
        [row.House.id for row in unpaid_rows],
        billing_month,
    )

    updated = 0
    for row in unpaid_rows:
        invoice, contract, room, house = row.Invoice, row.Contract, row.Room, row.House
        lines, _pending = _collect_invoice_lines(
            session, contract, room, house, billing_month, context=context
        )
        session.execute(delete(InvoiceDetail).where(InvoiceDetail.invoiceId == invoice.id))
        for line in lines:
            session.add(InvoiceDetail(
                name=line["name"],
                quantity=Decimal(line["quantity"]),
                unitPrice=Decimal(line["unitPrice"]),
                total=Decimal(line["total"]),
                type=line["type"],
                invoiceId=invoice.id,
                serviceId=line["serviceId"],
            ))
        invoice.totalAmount = sum((Decimal(line["total"]) for line in lines), Decimal("0"))
        invoice.amountPaid = Decimal("0")
        updated += 1

    session.flush()
    return updated


def _notify_tenants(session: Session, landlord: User, invoice_data: dict) -> int:
    tenants = session.scalars(
        select(User)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .where(
            ContractTenant.contractId == UUID(invoice_data["contractId"]),
            ContractTenant.isActive.is_(True),
        )
    ).all()

    month_label = _month_label(invoice_data["billingMonth"])
    amount = f"{invoice_data['totalAmount']:,.0f}".replace(",", ".")
    pending = invoice_data.get("pending") or []
    pending_note = ""
    if pending:
        pending_names = ", ".join(item["name"] for item in pending)
        reading_month = invoice_data.get("readingMonth") or ""
        pending_note = (
            f" Chưa có chỉ số {pending_names} tháng {_month_label(reading_month)}; "
            "hoá đơn sẽ tự cập nhật khi có chỉ số."
        )

    for tenant in tenants:
        session.add(Notification(
            title=f"Hoá đơn tháng {month_label}",
            content=(
                f"Phòng {invoice_data['roomName']} - {invoice_data['houseName']}: "
                f"hoá đơn tháng {month_label} tổng {amount} đ. "
                f"Vui lòng kiểm tra và thanh toán đúng hạn.{pending_note}"
            ),
            type="BILLING",
            senderId=landlord.id,
            receiverId=tenant.id,
            isRead=False,
        ))
    return len(tenants)


def get_invoice_candidates(session: Session, landlord_id: UUID, billing_month: str) -> list:
    rows = session.execute(
        select(
            Contract,
            Room,
            House,
            Invoice.id.label("invoice_id"),
            Invoice.totalAmount.label("invoice_total"),
            Invoice.status.label("invoice_status"),
        )
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .outerjoin(
            Invoice,
            and_(
                Invoice.contractId == Contract.id,
                Invoice.billingMonth == billing_month,
            ),
        )
        .where(House.landlord_id == landlord_id, Contract.isActive.is_(True))
        .order_by(House.name, Room.name)
    ).all()

    contract_ids = [row.Contract.id for row in rows]
    tenant_map = _get_tenant_map(session, contract_ids)

    result = []
    for row in rows:
        tenant = tenant_map.get(row.Contract.id) or {}
        result.append({
            "contractId": str(row.Contract.id),
            "roomId": str(row.Room.id),
            "roomName": row.Room.name,
            "roomPrice": float(row.Room.price),
            "houseName": row.House.name,
            "tenantName": tenant.get("name"),
            "tenantPhone": tenant.get("phone"),
            "tenantNames": tenant.get("tenantNames", []),
            "coTenantNames": tenant.get("coTenantNames", []),
            "hasInvoice": row.invoice_id is not None,
            "invoiceId": str(row.invoice_id) if row.invoice_id else None,
            "invoiceTotal": float(row.invoice_total) if row.invoice_total is not None else None,
            "invoiceStatus": row.invoice_status,
        })
    return result


# Endpoint: POST /invoice/generate-all — Invoice_router.generate_all_invoices
# Việc làm: Xuất hoá đơn cả loạt cho mọi hợp đồng active trong tháng; phòng lỗi vào failed[] nhưng cả lô vẫn chạy.
def create_invoices_for_month(session: Session, landlord: User, billing_month: str) -> dict:
    candidates = get_invoice_candidates(session, landlord.id, billing_month)

    created = []
    skipped = 0
    failed = []
    notified = 0
    pending_rooms = []

    for item in candidates:
        if item["hasInvoice"]:
            skipped += 1
            continue
        try:
            invoice_data = create_invoice_for_contract(
                session, landlord.id, UUID(item["contractId"]), billing_month
            )
        except PermissionError as error:
            failed.append({"roomName": item["roomName"], "error": str(error)})
            continue
        except ValueError as error:
            failed.append({"roomName": item["roomName"], "error": str(error)})
            continue

        if invoice_data.get("pending"):
            pending_rooms.append({
                "roomName": item["roomName"],
                "pending": invoice_data["pending"],
            })

        try:
            notified += _notify_tenants(session, landlord, invoice_data)
            session.commit()
        except Exception:
            session.rollback()

        created.append(invoice_data)

    month_label = f"{billing_month[5:7]}/{billing_month[:4]}"
    session.add(Notification(
        title=f"Đã tạo hoá đơn tháng {month_label}",
        content=(
            f"Đã tạo {len(created)} hoá đơn, bỏ qua {skipped} phòng đã có hoá đơn"
            + (f", {len(pending_rooms)} phòng chưa có chỉ số điện/nước" if pending_rooms else "")
            + (f", {len(failed)} phòng lỗi" if failed else "")
            + f". Đã gửi {notified} thông báo tới khách thuê."
        ),
        type="BILLING",
        senderId=None,
        receiverId=landlord.id,
        isRead=False,
    ))
    try:
        session.commit()
    except Exception:
        session.rollback()

    return {
        "billingMonth": billing_month,
        "createdCount": len(created),
        "skippedCount": skipped,
        "notifiedCount": notified,
        "failed": failed,
        "pendingCount": len(pending_rooms),
        "pending": pending_rooms,
    }


# Endpoint: POST /invoice/me/pay — Invoice_router.pay_my_invoice
# Việc làm: Khách thuê tự ghi nhận thanh toán hoá đơn tháng hiện tại (tạo InvoicePayment, đánh dấu PAID, báo chủ trọ).
def pay_current_invoice(
    session: Session, tenant_id: UUID, proof_url: Optional[str] = None
) -> dict:
    row = session.execute(
        select(Contract, Room, House, ContractTenant)
        .select_from(Contract)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(
            ContractTenant.tenantId == tenant_id,
            ContractTenant.isActive.is_(True),
            Contract.isActive.is_(True),
        )
        .order_by(Contract.createdAt.desc())
    ).first()
    if row is None:
        raise ValueError("Bạn chưa có hợp đồng thuê phòng")

    contract, room, house, my_link = row
    billing_month = datetime.now().strftime("%Y-%m")

    invoice = session.scalar(
        select(Invoice).where(
            Invoice.contractId == contract.id,
            Invoice.billingMonth == billing_month,
        )
    )
    if invoice is None:
        try:
            create_invoice_for_contract(
                session, house.landlord_id, contract.id, billing_month
            )
        except ValueError as error:
            raise ValueError(f"Không tạo được hoá đơn tháng này: {error}")
        invoice = session.scalar(
            select(Invoice).where(
                Invoice.contractId == contract.id,
                Invoice.billingMonth == billing_month,
            )
        )

    if invoice is None:
        raise ValueError("Không tạo được hoá đơn tháng này")
    if invoice.status == InvoiceStatus.PAID:
        raise ValueError("Hoá đơn tháng này đã được thanh toán")
    if Decimal(invoice.totalAmount) <= 0:
        raise ValueError("Hoá đơn không có số tiền cần thanh toán")

    invoice.amountPaid = invoice.totalAmount
    invoice.status = InvoiceStatus.PAID
    invoice.paymentProof = proof_url
    session.add(
        InvoicePayment(
            invoiceId=invoice.id,
            amount=invoice.totalAmount,
            paymentMethod="Chuyển khoản QR",
            status="COMPLETED",
            note=f"Khách thuê thanh toán hoá đơn tháng {billing_month}",
            proofUrl=proof_url,
            createdBy=tenant_id,
        )
    )

    # Thông báo cho chủ trọ + các thành viên khác trong hợp đồng (trừ người thanh toán)
    tenant_user = session.get(User, tenant_id)
    if tenant_user:
        session.add(
            Notification(
                title="Khách thuê đã thanh toán hoá đơn",
                content=(
                    f"{tenant_user.name} đã thanh toán hoá đơn tháng {billing_month} "
                    f"phòng {room.name} ({house.name}): "
                    f"{invoice.totalAmount:,.0f} đ"
                ),
                type="BILLING",
                senderId=tenant_id,
                receiverId=house.landlord_id,
            )
        )
        other_links = session.scalars(
            select(ContractTenant).where(
                ContractTenant.contractId == contract.id,
                ContractTenant.isActive.is_(True),
                ContractTenant.tenantId != tenant_id,
            )
        ).all()
        payer_title = (
            "Người thuê chính đã thanh toán hoá đơn"
            if my_link.isMainTenant
            else "Thành viên đã thanh toán hoá đơn"
        )
        for link in other_links:
            session.add(
                Notification(
                    title=payer_title,
                    content=(
                        f"{tenant_user.name} đã thanh toán hoá đơn tháng {billing_month} "
                        f"phòng {room.name} ({house.name}): "
                        f"{invoice.totalAmount:,.0f} đ"
                    ),
                    type="BILLING",
                    senderId=tenant_id,
                    receiverId=link.tenantId,
                )
            )

    session.commit()

    return {
        "message": "Thanh toán thành công",
        "invoiceId": str(invoice.id),
        "billingMonth": invoice.billingMonth,
        "roomName": room.name,
        "amount": float(invoice.totalAmount),
        "status": "PAID",
    }


# Endpoint: POST /invoice/{invoice_id}/pay — Invoice_router.collect_invoice_payment
# Việc làm: Chủ trọ/admin thu tiền hoá đơn: ghi InvoicePayment, cập nhật amountPaid/PAID, chặn thu lần 2.
def collect_invoice_payment(
    session: Session,
    actor_id: UUID,
    invoice_id: UUID,
    payment_method: Optional[str] = None,
    is_admin: bool = False,
) -> dict:
    """Chủ trọ xác nhận đã thu tiền một hoá đơn UNPAID.

    Ghi nhận một InvoicePayment COMPLETED bằng toàn bộ số tiền còn lại,
    cập nhật hoá đơn sang PAID và gửi thông báo cho người thuê.
    """
    row = session.execute(
        select(Invoice, Contract, Room, House)
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(Invoice.id == invoice_id)
        .with_for_update()
    ).first()
    if row is None:
        raise LookupError("Không tìm thấy hoá đơn")

    invoice, contract, room, house = row
    if not is_admin and house.landlord_id != actor_id:
        raise PermissionError("Bạn không có quyền thu tiền hoá đơn này")
    if invoice.status == InvoiceStatus.PAID:
        raise ValueError("Hoá đơn đã được thanh toán")

    total_amount = Decimal(str(invoice.totalAmount))
    if total_amount <= 0:
        raise ValueError("Hoá đơn không có số tiền cần thanh toán")
    paid_amount = Decimal(str(invoice.amountPaid or 0))
    remaining = total_amount - paid_amount
    if remaining <= 0:
        raise ValueError("Hoá đơn đã được thanh toán")

    method = (payment_method or "").strip() or "Tiền mặt"
    now = datetime.now(timezone.utc)
    invoice.amountPaid = total_amount
    invoice.status = InvoiceStatus.PAID

    payment = InvoicePayment(
        invoiceId=invoice.id,
        amount=remaining,
        paymentMethod=method,
        paymentDate=now,
        status="COMPLETED",
        note=f"Chủ trọ xác nhận thu tiền hoá đơn tháng {invoice.billingMonth}",
        createdBy=actor_id,
    )
    session.add(payment)

    tenants = session.scalars(
        select(User)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
        )
    ).all()

    month_label = f"{invoice.billingMonth[5:7]}/{invoice.billingMonth[:4]}"
    amount_label = f"{total_amount:,.0f}".replace(",", ".") # bien 2500000 thanh 2.500.000
    for tenant in tenants:
        session.add(
            Notification(
                title="Chủ trọ đã xác nhận thu tiền",
                content=(
                    f"Hoá đơn tháng {month_label} phòng {room.name} ({house.name}) "
                    f"đã được chủ trọ xác nhận thanh toán: {amount_label} đ."
                ),
                type="BILLING",
                senderId=actor_id,
                receiverId=tenant.id,
                isRead=False,
            )
        )

    try:
        session.commit()
    except Exception:
        session.rollback()
        raise

    return {
        "message": "Xác nhận thu tiền thành công",
        "invoiceId": str(invoice.id),
        "billingMonth": invoice.billingMonth,
        "roomName": room.name,
        "houseName": house.name,
        "amountPaid": float(invoice.totalAmount),
        "status": "PAID",
        "paymentId": str(payment.id),
        "paymentMethod": method,
        "paymentDate": now.isoformat(),
    }


# Endpoint: GET /invoice/my — Invoice_router.get_my_invoices
# Việc làm: Danh sách hoá đơn của khách thuê đang đăng nhập.
def get_tenant_invoices(session: Session, tenant_id: UUID) -> List[dict]:
    rows = session.execute(
        select(Invoice, Room, House, InvoicePayment)
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .outerjoin(InvoicePayment, InvoicePayment.invoiceId == Invoice.id)
        .where(
            ContractTenant.tenantId == tenant_id,
            or_(
                ContractTenant.isActive.is_(True),
                ContractTenant.leftAt.is_(None),
                Invoice.createdAt <= ContractTenant.leftAt,
            ),
        )
        .order_by(Invoice.createdAt.desc())
    ).all()

    result = []
    for invoice, room, house, payment in rows:
        result.append(
            {
                "id": str(invoice.id),
                "billingMonth": invoice.billingMonth,
                "totalAmount": float(invoice.totalAmount),
                "amountPaid": float(invoice.amountPaid),
                "status": invoice.status,
                "paymentProof": invoice.paymentProof,
                "tenantName": invoice.tenantNameSnapshot,
                "createdAt": invoice.createdAt.isoformat() # do JSON ko co datatype cho date
                if invoice.createdAt
                else None,
                "contractId": str(invoice.contractId),
                "room": {
                    "id": str(room.id),
                    "name": room.name,
                },
                "house": {
                    "id": str(house.id),
                    "name": house.name,
                    "address": house.address,
                },
                "payment": {
                    "id": str(payment.id) if payment else None,
                    "amount": float(payment.amount) if payment else None,
                    "method": payment.paymentMethod if payment else None,
                    "status": payment.status if payment else None,
                    "paymentDate": payment.paymentDate.isoformat()
                    if payment and payment.paymentDate
                    else None,
                },
            }
        )
    return result

# Chủ trọ xem danh sách hoá đơn	get_invoice_list
# Tính tiền hoá đơn (phòng + điện + nước + dịch vụ)	_collect_invoice_lines
# Xem trước / tạo hoá đơn 1 hợp đồng	preview_invoice / create_invoice_for_contract
# Tạo hàng loạt cho cả tháng	create_invoices_for_month
# Tenant tự trả tiền	pay_current_invoice
# Chủ trọ xác nhận thu tiền	collect_invoice_payment
# Tenant xem hoá đơn của mình	get_tenant_invoices