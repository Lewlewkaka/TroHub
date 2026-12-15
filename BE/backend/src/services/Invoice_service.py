from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from sqlalchemy import select, func, text, or_, case, and_
from uuid import UUID
from sqlalchemy.exc import IntegrityError

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.invoice import InvoiceCreate, InvoiceResponse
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


def get_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    invoice = session.get(Invoice, invoice_id)
    if invoice is None:
        return None
    return InvoiceResponse.model_validate(invoice)


def get_invoices(
    session: Session,
    contract_id: Optional[UUID] = None,
    billing_month: Optional[str] = None,
) -> List[InvoiceResponse]:
    conditions = []
    if contract_id is not None:
        conditions.append(Invoice.contractId == contract_id)
    if billing_month is not None:
        conditions.append(Invoice.billingMonth == billing_month)

    stmt = select(Invoice).where(*conditions)
    
    invoices = session.scalars(stmt).all()
    return [InvoiceResponse.model_validate(inv) for inv in invoices]


def add_invoice(session: Session, invoice_create: InvoiceCreate) -> InvoiceResponse:
    try:
        invoice = Invoice(**invoice_create.model_dump())
        session.add(invoice)
        session.commit()
        session.refresh(invoice)
        return InvoiceResponse.model_validate(invoice)
    except Exception as e:
        session.rollback()
        raise e


def delete_invoice(session: Session, invoice_id: UUID) -> Optional[InvoiceResponse]:
    # Dùng session.get()
    invoice_deleted = session.get(Invoice, invoice_id)
    if invoice_deleted is None:
        return None
    deleted_response = InvoiceResponse.model_validate(invoice_deleted)
    try:
        session.delete(invoice_deleted)
        session.commit()
        return deleted_response
    except Exception as e:
        session.rollback()
        raise e


def update_invoice(
    session: Session,
    invoice_id: UUID,
    new_invoice: InvoiceCreate,
) -> Optional[InvoiceResponse]:
    # Dùng session.get()
    invoice_updated = session.get(Invoice, invoice_id)
    if invoice_updated is None:
        return None

    try:
        for key, value in new_invoice.model_dump(exclude_unset=True).items():
            setattr(invoice_updated, key, value)
        session.commit()
        session.refresh(invoice_updated)
        return InvoiceResponse.model_validate(invoice_updated)
    except Exception as e:
        session.rollback()
        raise e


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
            "tenantName": tenant.get("name"),
            "tenantPhone": tenant.get("phone"),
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
    if not contract_ids:
        return {}
    rows = session.execute(
        select(ContractTenant.contractId, User.name, User.phone)
        .join(User, User.id == ContractTenant.tenantId)
        .where(ContractTenant.contractId.in_(contract_ids))
        .order_by(ContractTenant.contractId, ContractTenant.isMainTenant.desc())
    ).all()
    result: dict = {}
    for row in rows:
        result.setdefault(row.contractId, {"name": row.name, "phone": row.phone})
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


def _collect_invoice_lines(session: Session, contract: Contract, room: Room, house: House, billing_month: str) -> list:
    room_price = Decimal(room.price)
    lines = [{
        "name": f"Tiền phòng {room.name}",
        "type": "ROOM",
        "quantity": Decimal("1"),
        "unitPrice": room_price,
        "total": room_price,
        "serviceId": None,
    }]

    readings = session.execute(
        select(MeterReading, Service)
        .join(Service, Service.id == MeterReading.serviceId)
        .where(MeterReading.roomId == room.id, MeterReading.billingMonth == billing_month)
        .order_by(Service.name)
    ).all()

    reading_by_service_id = {
        reading.serviceId: reading for reading, _ in readings
    }

    metered_services = session.scalars(
        select(Service)
        .where(Service.houseId == house.id, Service.isMetered.is_(True))
        .order_by(Service.name)
    ).all()

    metered_service_ids = set()
    for service in metered_services:
        metered_service_ids.add(service.id)
        reading = reading_by_service_id.get(service.id)
        if reading is None or reading.newValue is None:
            raise ValueError(f"Chưa chốt chỉ số {service.name} tháng {billing_month}")
        quantity = Decimal(reading.newValue - reading.oldValue)
        if quantity < 0:
            raise ValueError(f"Chỉ số {service.name} tháng {billing_month} không hợp lệ")
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "quantity": quantity,
            "unitPrice": unit_price,
            "total": (quantity * unit_price).quantize(Decimal("0.01")),
            "serviceId": service.id,
        })

    default_services = session.scalars(
        select(Service)
        .where(
            Service.houseId == house.id,
            Service.isDefault.is_(True),
            Service.isMetered.is_(False),
        )
        .order_by(Service.name)
    ).all()
    for service in default_services:
        if service.id in metered_service_ids:
            continue
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "quantity": Decimal("1"),
            "unitPrice": unit_price,
            "total": unit_price,
            "serviceId": service.id,
        })

    registrations = session.execute(
        select(ServiceRegistration, Service)
        .join(Service, Service.id == ServiceRegistration.serviceId)
        .where(
            ServiceRegistration.contractId == contract.id,
            ServiceRegistration.billingMonth == billing_month,
            ServiceRegistration.status == "ACTIVE",
        )
        .order_by(Service.name)
    ).all()
    for registration, service in registrations:
        if service.id in metered_service_ids:
            continue
        quantity = Decimal(registration.quantity)
        unit_price = Decimal(service.price)
        lines.append({
            "name": service.name,
            "type": "SERVICE",
            "quantity": quantity,
            "unitPrice": unit_price,
            "total": (quantity * unit_price).quantize(Decimal("0.01")),
            "serviceId": service.id,
        })

    return lines


def _build_invoice_data(session: Session, landlord_id: UUID, contract_id: UUID, billing_month: str) -> tuple[dict, list]:
    if len(billing_month) != 7 or billing_month[4] != "-":
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")
    try:
        month = int(billing_month[5:])
    except ValueError:
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")
    if month < 1 or month > 12:
        raise ValueError("Tháng hoá đơn phải có dạng YYYY-MM")

    contract, room, house = _resolve_contract(session, landlord_id, contract_id)
    existing = session.scalar(
        select(Invoice.id)
        .where(Invoice.contractId == contract.id, Invoice.billingMonth == billing_month)
        .limit(1)
    )
    if existing is not None:
        raise ValueError(f"Hoá đơn tháng {billing_month} của phòng {room.name} đã tồn tại")

    lines = _collect_invoice_lines(session, contract, room, house, billing_month)
    total_amount = sum((line["total"] for line in lines), Decimal("0"))

    info = {
        "contractId": str(contract.id),
        "billingMonth": billing_month,
        "roomId": str(room.id),
        "roomName": room.name,
        "houseId": str(house.id),
        "houseName": house.name,
        "totalAmount": float(total_amount),
        "details": [
            {
                "name": line["name"],
                "type": line["type"],
                "quantity": float(line["quantity"]),
                "unitPrice": float(line["unitPrice"]),
                "total": float(line["total"]),
            }
            for line in lines
        ],
    }
    return info, lines


def preview_invoice(session: Session, landlord_id: UUID, contract_id: UUID, billing_month: str) -> dict:
    info, _ = _build_invoice_data(session, landlord_id, contract_id, billing_month)
    return info


def create_invoice_for_contract(session: Session, landlord_id: UUID, contract_id: UUID, billing_month: str) -> dict:
    data, lines = _build_invoice_data(session, landlord_id, contract_id, billing_month)

    try:
        invoice = Invoice(
            billingMonth=billing_month,
            totalAmount=Decimal(str(data["totalAmount"])),
            amountPaid=Decimal("0"),
            status=InvoiceStatus.UNPAID,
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
        "details": data["details"],
    }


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
            "hasInvoice": row.invoice_id is not None,
            "invoiceId": str(row.invoice_id) if row.invoice_id else None,
            "invoiceTotal": float(row.invoice_total) if row.invoice_total is not None else None,
            "invoiceStatus": row.invoice_status,
        })
    return result


def _notify_tenants(session: Session, landlord: User, invoice_data: dict) -> int:
    tenants = session.scalars(
        select(User)
        .join(ContractTenant, ContractTenant.tenantId == User.id)
        .where(ContractTenant.contractId == UUID(invoice_data["contractId"]))
    ).all()

    month_label = f"{invoice_data['billingMonth'][5:7]}/{invoice_data['billingMonth'][:4]}"
    amount = f"{invoice_data['totalAmount']:,.0f}".replace(",", ".")

    for tenant in tenants:
        session.add(Notification(
            title=f"Hoá đơn tháng {month_label}",
            content=(
                f"Phòng {invoice_data['roomName']} - {invoice_data['houseName']}: "
                f"hoá đơn tháng {month_label} tổng {amount} đ. "
                f"Vui lòng kiểm tra và thanh toán đúng hạn."
            ),
            type="BILLING",
            senderId=landlord.id,
            receiverId=tenant.id,
            isRead=False,
        ))
    return len(tenants)


def create_invoices_for_month(session: Session, landlord: User, billing_month: str) -> dict:
    candidates = get_invoice_candidates(session, landlord.id, billing_month)

    created = []
    skipped = 0
    failed = []
    notified = 0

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
    }


def pay_current_invoice(
    session: Session, tenant_id: UUID, proof_url: Optional[str] = None
) -> dict:
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(ContractTenant.tenantId == tenant_id, Contract.isActive.is_(True))
        .order_by(Contract.createdAt.desc())
    ).first()
    if row is None:
        raise ValueError("Bạn chưa có hợp đồng thuê phòng")

    contract, room, house = row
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

    # Thông báo cho chủ trọ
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

    session.commit()

    return {
        "message": "Thanh toán thành công",
        "invoiceId": str(invoice.id),
        "billingMonth": invoice.billingMonth,
        "roomName": room.name,
        "amount": float(invoice.totalAmount),
        "status": "PAID",
    }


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
        .where(ContractTenant.contractId == contract.id)
    ).all()
    month_label = f"{invoice.billingMonth[5:7]}/{invoice.billingMonth[:4]}"
    amount_label = f"{total_amount:,.0f}".replace(",", ".")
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


def get_tenant_invoices(session: Session, tenant_id: UUID) -> List[dict]:
    rows = session.execute(
        select(Invoice, Room, House, InvoicePayment)
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .outerjoin(
            InvoicePayment,
            InvoicePayment.invoiceId == Invoice.id,
        )
        .where(
            ContractTenant.tenantId == tenant_id,
            Contract.isActive.is_(True),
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
                "createdAt": invoice.createdAt.isoformat()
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