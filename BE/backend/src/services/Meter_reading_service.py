from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import InvoiceStatus
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Meter_reading import MeterReading
from src.models.Room import Room
from src.models.Service import Service
from src.models.User import User
from src.schema.meter_reading import MeterReadingSave
from src.services.Invoice_service import sync_unpaid_invoices


def validate_billing_month(billing_month: str) -> None:
    parts = billing_month.split("-")
    if len(parts) != 2 or not parts[0].isdigit() or not parts[1].isdigit():
        raise ValueError("Tháng phải có dạng YYYY-MM")

    month = int(parts[1])
    if month < 1 or month > 12:
        raise ValueError("Tháng phải có dạng YYYY-MM")


def get_previous_month(billing_month: str) -> str:
    validate_billing_month(billing_month)

    year, month = (int(part) for part in billing_month.split("-"))
    if month == 1:
        return f"{year - 1}-12"
    return f"{year}-{month - 1:02d}"


def get_next_month(billing_month: str) -> str:
    """Chỉ số tháng này được dùng để tính hoá đơn tháng sau."""
    validate_billing_month(billing_month)

    year, month = (int(part) for part in billing_month.split("-"))
    if month == 12:
        return f"{year + 1}-01"
    return f"{year}-{month + 1:02d}"


def _get_readings_by_room_and_service(
    session: Session, room_ids: list[UUID], billing_month: str
) -> dict:
    readings = session.scalars(
        select(MeterReading).where(
            MeterReading.roomId.in_(room_ids),
            MeterReading.billingMonth == billing_month,
        )
    ).all()

    readings_by_key = {}
    for reading in readings:
        readings_by_key[(reading.roomId, reading.serviceId)] = reading
    return readings_by_key


# Endpoint: GET /meter-reading — Meter_reading_router.get_meter_readings
# Việc làm: Lấy chỉ số điện/nước các phòng của landlord theo tháng (kèm chỉ số kỳ trước).
def get_meter_readings_for_landlord(
    session: Session, landlord_id: UUID, billing_month: str
) -> dict:
    previous_month = get_previous_month(billing_month)
    next_month = get_next_month(billing_month)

    houses = session.scalars(
        select(House).where(House.landlord_id == landlord_id).order_by(House.name)
    ).all()
    if not houses:
        return {"billingMonth": billing_month, "houses": [], "rows": []}

    house_by_id = {house.id: house for house in houses}
    house_ids = list(house_by_id.keys())

    rooms = session.scalars(
        select(Room).where(Room.houseId.in_(house_ids)).order_by(Room.name)
    ).all()
    room_ids = [room.id for room in rooms]

    metered_services = session.scalars(
        select(Service)
        .where(Service.houseId.in_(house_ids), Service.isMetered.is_(True))
        .order_by(Service.name)
    ).all()

    metered_services_by_house = {}
    for service in metered_services:
        metered_services_by_house.setdefault(service.houseId, []).append(service)

    active_contract_by_room = {}
    for contract in session.scalars(
        select(Contract).where(
            Contract.roomId.in_(room_ids),
            Contract.isActive.is_(True),
        )
    ).all():
        active_contract_by_room[contract.roomId] = contract

    contract_ids = [contract.id for contract in active_contract_by_room.values()]

    # Chỉ số tháng billing_month được dùng cho hoá đơn tháng kế tiếp.
    # Chỉ khoá sửa khi hoá đơn tháng kế tiếp đã thanh toán (PAID).
    next_invoice_by_contract = {
        invoice.contractId: invoice
        for invoice in session.scalars(
            select(Invoice).where(
                Invoice.contractId.in_(contract_ids),
                Invoice.billingMonth == next_month,
            )
        ).all()
    }

    main_tenant_name_by_contract = {}
    for contract_id, tenant_name in session.execute(
        select(ContractTenant.contractId, User.name)
        .join(User, User.id == ContractTenant.tenantId)
        .where(
            ContractTenant.contractId.in_(contract_ids),
            ContractTenant.isActive.is_(True),
        )
        .order_by(ContractTenant.isMainTenant.desc())
    ).all():
        if contract_id not in main_tenant_name_by_contract:
            main_tenant_name_by_contract[contract_id] = tenant_name

    readings_this_month = _get_readings_by_room_and_service(
        session, room_ids, billing_month
    )
    readings_previous_month = _get_readings_by_room_and_service(
        session, room_ids, previous_month
    )

    result_rows = []
    for room in rooms:
        contract = active_contract_by_room.get(room.id)
        if contract is None:
            continue

        house = house_by_id[room.houseId]
        for service in metered_services_by_house.get(room.houseId, []):
            existing_reading = readings_this_month.get((room.id, service.id))
            if existing_reading is not None:
                old_value = existing_reading.oldValue
                new_value = existing_reading.newValue
            else:
                previous_reading = readings_previous_month.get((room.id, service.id))
                if previous_reading is not None and previous_reading.newValue is not None:
                    old_value = previous_reading.newValue
                else:
                    old_value = 0
                new_value = None

            next_invoice = next_invoice_by_contract.get(contract.id)
            locked = (
                next_invoice is not None
                and next_invoice.status == InvoiceStatus.PAID
            )

            result_rows.append(
                {
                    "id": f"{room.id}:{service.id}",
                    "roomId": str(room.id),
                    "roomName": room.name,
                    "houseId": str(house.id),
                    "houseName": house.name,
                    "tenantName": main_tenant_name_by_contract.get(contract.id),
                    "serviceId": str(service.id),
                    "serviceName": service.name,
                    "unit": service.unit,
                    "price": float(service.price),
                    "oldValue": old_value,
                    "newValue": new_value,
                    "hasInvoice": locked,
                    "locked": locked,
                    "nextBillingMonth": next_month,
                    "nextInvoiceStatus": (
                        next_invoice.status.value if next_invoice is not None else None
                    ),
                }
            )

    return {
        "billingMonth": billing_month,
        "nextBillingMonth": next_month,
        "houses": [{"id": str(house.id), "name": house.name} for house in houses],
        "rows": result_rows,
    }


# Endpoint: PUT /meter-reading — Meter_reading_router.save_meter_readings
# Việc làm: Lưu chỉ số điện/nước tháng M; chỉ số này sẽ cộng vào hoá đơn tháng M+1.
# Chỉ chặn sửa khi hoá đơn tháng M+1 đã PAID; nếu hoá đơn tháng M+1 còn UNPAID thì tự tính lại.
def save_meter_readings_for_landlord(
    session: Session, landlord_id: UUID, payload: MeterReadingSave
) -> dict:
    # Kiểm tra billingMonth đúng dạng YYYY-MM (sai thì ValueError, router trả 400)
    validate_billing_month(payload.billingMonth)
    if not payload.items:
        raise ValueError("Chưa có chỉ số nào để lưu")

    invoice_month = get_next_month(payload.billingMonth)
    saved_count = 0
    affected_contract_ids: list[UUID] = []

    for reading_input in payload.items:
        room = session.scalars(
            select(Room)
            .join(House, House.id == Room.houseId) # check rang buoc
            .where(Room.id == reading_input.roomId, House.landlord_id == landlord_id)
        ).first()

        if room is None:
            raise PermissionError("Không có quyền ghi chỉ số cho phòng này")

        service = session.get(Service, reading_input.serviceId)
        if service is None or service.houseId != room.houseId or not service.isMetered:
            raise PermissionError("Dịch vụ không thuộc phòng này")

        if reading_input.newValue < reading_input.oldValue:
            raise ValueError(f"Chỉ số mới của phòng {room.name} nhỏ hơn chỉ số cũ")

        contract = session.scalars(
            select(Contract).where(
                Contract.roomId == room.id,
                Contract.isActive.is_(True),
            )
        ).first()
        if contract is not None:
            next_invoice = session.scalar(
                select(Invoice).where(
                    Invoice.contractId == contract.id,
                    Invoice.billingMonth == invoice_month,
                )
            )
            if next_invoice is not None and next_invoice.status == InvoiceStatus.PAID:
                raise ValueError(
                    f"Phòng {room.name} đã thanh toán hoá đơn tháng {invoice_month}, "
                    f"không sửa được chỉ số tháng {payload.billingMonth}"
                )
            if contract.id not in affected_contract_ids:
                affected_contract_ids.append(contract.id)

        existing_reading = session.scalars(
            select(MeterReading).where(
                MeterReading.roomId == reading_input.roomId,
                MeterReading.serviceId == reading_input.serviceId,
                MeterReading.billingMonth == payload.billingMonth,
            )
        ).first()

        if existing_reading is None:
            session.add(
                MeterReading(
                    billingMonth=payload.billingMonth,
                    oldValue=reading_input.oldValue,
                    newValue=reading_input.newValue,
                    roomId=reading_input.roomId,
                    serviceId=reading_input.serviceId,
                )
            )
        else:
            existing_reading.oldValue = reading_input.oldValue
            existing_reading.newValue = reading_input.newValue

        saved_count += 1

    # autoflush=False nên phải flush để bản ghi chỉ số mới hiện ra khi tính lại hoá đơn
    session.flush()
    updated_invoices = sync_unpaid_invoices(session, affected_contract_ids, invoice_month)
    session.commit()
    return {
        "billingMonth": payload.billingMonth,
        "invoiceMonth": invoice_month,
        "saved": saved_count,
        "updatedInvoices": updated_invoices,
    }
