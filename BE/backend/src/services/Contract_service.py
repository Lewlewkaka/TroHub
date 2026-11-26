from datetime import datetime
from typing import List, Optional
from uuid import UUID

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import RoomStatus
from src.models.House import House
from src.models.Invoice import Invoice
from src.models.Notification import Notification
from src.models.Room import Room
from src.models.User import User
from src.schema.contract import ContractCreate, ContractUpdate


def get_contracts(
    session: Session,
    landlord_id: UUID,
    room_id: Optional[UUID] = None,
    is_active: Optional[bool] = None,
) -> List[dict]:
    conditions = [
        House.landlord_id == landlord_id,
    ]
    if room_id is not None:
        conditions.append(Contract.roomId == room_id)
    if is_active is not None:
        conditions.append(Contract.isActive == is_active)

    stmt = (
        select(
            Contract,
            Room.name.label("room_name"),
            Room.price.label("room_price"),
            House.name.label("house_name"),
        )
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(*conditions)
        .order_by(Contract.createdAt.desc())
    )
    rows = session.execute(stmt).all()
    contract_ids = [row.Contract.id for row in rows]
    tenants_map = _get_tenants_map(session, contract_ids)
    return [
        {
            "id": str(row.Contract.id),
            "roomId": str(row.Contract.roomId),
            "roomName": row.room_name,
            "houseName": row.house_name,
            "startDate": row.Contract.startDate.isoformat() if row.Contract.startDate else None,
            "endDate": row.Contract.endDate.isoformat() if row.Contract.endDate else None,
            "deposit": float(row.Contract.deposit),
            "roomPrice": float(row.room_price) if row.room_price is not None else None,
            "isActive": row.Contract.isActive,
            "createdAt": row.Contract.createdAt.isoformat() if row.Contract.createdAt else None,
            "tenants": tenants_map.get(row.Contract.id, []),
        }
        for row in rows
    ]


def _get_tenants_map(session: Session, contract_ids: list[UUID]) -> dict:
    if not contract_ids:
        return {}
    rows = session.execute(
        select(
            ContractTenant.contractId,
            User.id,
            User.name,
            User.phone,
            ContractTenant.isMainTenant,
        )
        .join(User, User.id == ContractTenant.tenantId)
        .where(ContractTenant.contractId.in_(contract_ids))
    ).all()
    result: dict = {}
    for r in rows:
        result.setdefault(r.contractId, []).append({
            "tenantId": str(r.id),
            "name": r.name,
            "phone": r.phone,
            "isMainTenant": r.isMainTenant,
        })
    return result


def get_tenants_for_contract(session: Session) -> List[dict]:
    rows = session.execute(
        select(
            User.id,
            User.name,
            User.phone,
            User.email,
            Room.name.label("room_name"),
            House.name.label("house_name"),
        )
        .select_from(User)
        .outerjoin(ContractTenant, ContractTenant.tenantId == User.id)
        .outerjoin(
            Contract,
            and_(
                Contract.id == ContractTenant.contractId,
                Contract.isActive.is_(True),
            ),
        )
        .outerjoin(Room, Room.id == Contract.roomId)
        .outerjoin(House, House.id == Room.houseId)
        .where(User.role == "TENANT", User.status == "ACTIVE")
        .order_by(User.name)
    ).all()

    result = {}
    for row in rows:
        if row.id in result:
            continue
        result[row.id] = {
            "id": str(row.id),
            "name": row.name,
            "phone": row.phone,
            "email": row.email,
            "roomName": row.room_name,
            "houseName": row.house_name,
        }
    return list(result.values())


def _get_contract_detail(session: Session, landlord_id: UUID, contract_id: UUID):
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(Contract.id == contract_id)
    ).first()
    if row is None:
        raise ValueError("Hợp đồng không tồn tại")
    if row.House.landlord_id != landlord_id:
        raise PermissionError("Bạn không có quyền với hợp đồng này")
    return row.Contract, row.Room, row.House


def _contract_to_dict(session: Session, contract: Contract, room: Room, house: House) -> dict:
    tenants = _get_tenants_map(session, [contract.id]).get(contract.id, [])
    return {
        "id": str(contract.id),
        "roomId": str(room.id),
        "roomName": room.name,
        "houseName": house.name,
        "startDate": contract.startDate.isoformat() if contract.startDate else None,
        "endDate": contract.endDate.isoformat() if contract.endDate else None,
        "deposit": float(contract.deposit),
        "roomPrice": float(room.price) if room.price is not None else None,
        "isActive": contract.isActive,
        "createdAt": contract.createdAt.isoformat() if contract.createdAt else None,
        "tenants": tenants,
    }


def _to_naive(value: datetime) -> datetime:
    if value.tzinfo is not None:
        return value.replace(tzinfo=None)
    return value


def create_contract(session: Session, landlord_id: UUID, payload: ContractCreate) -> dict:
    row = session.execute(
        select(Room, House)
        .join(House, House.id == Room.houseId)
        .where(Room.id == payload.roomId)
    ).first()
    if row is None:
        raise ValueError("Phòng không tồn tại")
    room, house = row
    if house.landlord_id != landlord_id:
        raise PermissionError("Phòng không thuộc quyền quản lý của bạn")

    tenant_ids = list(dict.fromkeys(payload.tenantIds))
    if not tenant_ids:
        raise ValueError("Phải chọn ít nhất 1 khách thuê")

    main_tenant_id = payload.mainTenantId or tenant_ids[0]
    if main_tenant_id not in tenant_ids:
        raise ValueError("Người đại diện phải nằm trong danh sách khách thuê")

    if _to_naive(payload.endDate) <= _to_naive(payload.startDate):
        raise ValueError("Ngày kết thúc phải sau ngày bắt đầu")

    tenants = session.scalars(
        select(User).where(
            User.id.in_(tenant_ids),
            User.role == "TENANT",
            User.status == "ACTIVE",
        )
    ).all()
    if len(tenants) != len(tenant_ids):
        raise PermissionError("Có khách thuê không hợp lệ hoặc đã bị khoá")

    active_contract_id = session.scalar(
        select(Contract.id).where(
            Contract.roomId == room.id,
            Contract.isActive.is_(True),
        )
    )
    if active_contract_id is not None:
        raise ValueError(f"Phòng {room.name} đang có người thuê")

    contract = Contract(
        startDate=_to_naive(payload.startDate),
        endDate=_to_naive(payload.endDate),
        deposit=payload.deposit,
        isActive=True,
        roomId=room.id,
    )
    session.add(contract)
    session.flush()

    for tenant in tenants:
        session.add(
            ContractTenant(
                contractId=contract.id,
                tenantId=tenant.id,
                isMainTenant=tenant.id == main_tenant_id,
            )
        )

    room.status = RoomStatus.RENTED
    session.commit()
    session.refresh(contract)
    return _contract_to_dict(session, contract, room, house)


def update_contract(
    session: Session, landlord_id: UUID, contract_id: UUID, payload: ContractUpdate
) -> dict:
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    if not contract.isActive:
        raise ValueError("Hợp đồng đã kết thúc, không sửa được")

    new_end_date = payload.endDate
    if new_end_date is not None:
        if _to_naive(new_end_date) <= _to_naive(contract.startDate):
            raise ValueError("Ngày kết thúc phải sau ngày bắt đầu")
        contract.endDate = _to_naive(new_end_date)

    if payload.deposit is not None:
        contract.deposit = payload.deposit

    contract.updatedAt = datetime.utcnow()
    session.commit()
    session.refresh(contract)
    return _contract_to_dict(session, contract, room, house)


def terminate_contract(session: Session, landlord_id: UUID, contract_id: UUID) -> dict:
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    if not contract.isActive:
        raise ValueError("Hợp đồng đã được thanh lý trước đó")

    contract.isActive = False
    contract.updatedAt = datetime.utcnow()
    room.status = RoomStatus.EMPTY

    session.add(
        Notification(
            title="Hợp đồng đã kết thúc",
            content=f"Hợp đồng phòng {room.name} ({house.name}) đã được thanh lý.",
            type="ANNOUNCEMENT",
            senderId=None,
            receiverId=house.landlord_id,
        )
    )

    # Thông báo cho tất cả khách thuê trong hợp đồng
    tenant_links = session.scalars(
        select(ContractTenant).where(ContractTenant.contractId == contract.id)
    ).all()
    for link in tenant_links:
        session.add(
            Notification(
                title="Hợp đồng đã kết thúc",
                content=f"Hợp đồng phòng {room.name} ({house.name}) đã được chủ trọ thanh lý.",
                type="ANNOUNCEMENT",
                senderId=house.landlord_id,
                receiverId=link.tenantId,
            )
        )

    unpaid_invoices = session.scalars(
        select(Invoice).where(
            Invoice.contractId == contract.id,
            Invoice.status.in_(["UNPAID", "PARTIAL"]),
        )
    ).all()
    unpaid_amount = sum(float(invoice.totalAmount) - float(invoice.amountPaid) for invoice in unpaid_invoices)

    session.commit()
    return {
        "id": str(contract.id),
        "roomName": room.name,
        "houseName": house.name,
        "isActive": False,
        "unpaidCount": len(unpaid_invoices),
        "unpaidAmount": unpaid_amount,
    }


def terminate_contract_by_tenant(session: Session, tenant_id: UUID) -> dict:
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
        raise ValueError("Bạn không có hợp đồng thuê đang hoạt động")

    contract, room, house = row
    tenant = session.get(User, tenant_id)
    tenant_name = tenant.name if tenant else "Khách thuê"

    links = session.scalars(
        select(ContractTenant).where(ContractTenant.contractId == contract.id)
    ).all()

    unpaid_invoices = session.scalars(
        select(Invoice).where(
            Invoice.contractId == contract.id,
            Invoice.status.in_(["UNPAID", "PARTIAL"]),
        )
    ).all()
    unpaid_amount = sum(
        float(invoice.totalAmount) - float(invoice.amountPaid)
        for invoice in unpaid_invoices
    )

    left_room = len(links) > 1
    if left_room:
        for link in links:
            if link.tenantId != tenant_id:
                continue
            if link.isMainTenant:
                remaining = next(
                    (item for item in links if item.tenantId != tenant_id), None
                )
                if remaining is not None:
                    remaining.isMainTenant = True
            session.delete(link)
            break
        title = "Khách thuê rời phòng"
        content = (
            f"{tenant_name} đã rời khỏi hợp đồng thuê phòng "
            f"{room.name} ({house.name})."
        )
    else:
        contract.isActive = False
        contract.updatedAt = datetime.utcnow()
        room.status = RoomStatus.EMPTY

        session.add(
            Notification(
                title="Hợp đồng đã kết thúc",
                content=f"Hợp đồng phòng {room.name} ({house.name}) đã được thanh lý.",
                type="ANNOUNCEMENT",
                senderId=tenant_id,
                receiverId=house.landlord_id,
            )
        )
        title = "Khách thuê trả phòng"
        content = (
            f"{tenant_name} đã hủy thuê phòng {room.name} ({house.name})."
        )

    session.commit()
    return {
        "id": str(contract.id),
        "roomName": room.name,
        "houseName": house.name,
        "isActive": contract.isActive,
        "leftRoom": left_room,
        "unpaidCount": len(unpaid_invoices),
        "unpaidAmount": unpaid_amount,
    }


def get_tenant_active_contract(session: Session, tenant_id: UUID) -> Optional[dict]:
    row = session.execute(
        select(Contract, Room, House)
        .select_from(Contract)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(ContractTenant.tenantId == tenant_id, Contract.isActive.is_(True))
        .order_by(Contract.createdAt.desc())
    ).first()

    if not row:
        return None

    contract, room, house = row
    landlord = session.get(User, house.landlord_id)
    tenant_user = session.get(User, tenant_id)

    start_str = contract.startDate.strftime("%d/%m/%Y") if contract.startDate else ""
    end_str = contract.endDate.strftime("%d/%m/%Y") if contract.endDate else ""

    latest_invoice = session.execute(
        select(Invoice)
        .where(Invoice.contractId == contract.id)
        .order_by(Invoice.billingMonth.desc(), Invoice.createdAt.desc())
        .limit(1)
    ).scalar_one_or_none()

    rules_text = (
        "\n".join(house.rules)
        if isinstance(house.rules, list) and house.rules
        else (
            "1. Thanh toán tiền phòng đúng hạn từ ngày 01 đến ngày 05 hàng tháng.\n"
            "2. Giữ gìn vệ sinh chung, không gây ồn ào sau 23h đêm.\n"
            "3. Không tự ý sửa chữa, thay đổi kết cấu phòng khi chưa có sự đồng ý của chủ trọ.\n"
            "4. Tắt các thiết bị điện, khóa vòi nước khi ra khỏi phòng.\n"
            "5. Tuân thủ các quy định về an toàn phòng cháy chữa cháy và an ninh trật tự."
        )
    )

    return {
        "id": str(contract.id),
        "status": "Đang hiệu lực" if contract.isActive else "Đã kết thúc",
        "roomNumber": room.name,
        "roomId": str(room.id),
        "houseName": house.name,
        "houseAddress": house.address,
        "landlord": {
            "name": landlord.name if landlord else "Chủ trọ",
            "phone": landlord.phone if landlord else "",
            "cccd": landlord.cccd or "Chưa cập nhật",
            "cccdIssueDate": landlord.cccdIssueDate.strftime("%d/%m/%Y") if landlord and landlord.cccdIssueDate else "—",
            "cccdIssuePlace": landlord.cccdIssuePlace or "—",
            "address": landlord.address or "Chưa cập nhật",
        },
        "tenant": {
            "name": tenant_user.name if tenant_user else "Khách thuê",
            "phone": tenant_user.phone if tenant_user else "",
            "cccd": tenant_user.cccd or "Chưa cập nhật",
            "cccdIssueDate": tenant_user.cccdIssueDate.strftime("%d/%m/%Y") if tenant_user and tenant_user.cccdIssueDate else "—",
            "cccdIssuePlace": tenant_user.cccdIssuePlace or "—",
            "dob": tenant_user.dob.strftime("%Y") if tenant_user and tenant_user.dob else "—",
            "gender": tenant_user.gender or "—",
            "address": tenant_user.address or "Chưa cập nhật",
        },
        "financial": {
            "price": f"{int(room.price):,}".replace(",", ".") + " đ/tháng" if room.price else "0 đ/tháng",
            "deposit": f"{int(contract.deposit):,}".replace(",", ".") + " đ" if contract.deposit else "0 đ",
            "rawPrice": float(room.price) if room.price else 0,
            "rawDeposit": float(contract.deposit) if contract.deposit else 0,
        },
        "duration": {
            "startDate": start_str,
            "endDate": end_str,
        },
        "rules": rules_text,
        "latestInvoice": {
            "id": str(latest_invoice.id),
            "billingMonth": latest_invoice.billingMonth,
            "totalAmount": float(latest_invoice.totalAmount),
            "amountPaid": float(latest_invoice.amountPaid),
            "status": latest_invoice.status.value if hasattr(latest_invoice.status, "value") else str(latest_invoice.status),
        } if latest_invoice else None,
    }
