from datetime import datetime
from typing import List, Optional
from uuid import UUID

from sqlalchemy import func, select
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
from src.services import Landlord_freeze_service


# Endpoint: GET /contract/all — Contract_router.list_contracts
# Việc làm: Danh sách hợp đồng của landlord, lọc theo room_id / is_active.
def get_contracts(
    session: Session,
    landlord_id: UUID,
    room_id: Optional[UUID] = None,
    is_active: Optional[bool] = None,
) -> List[dict]:
    # Danh sách hợp đồng của chủ trọ: join Contract -> Room -> House,
    # lọc theo House.landlord_id (+ room_id / is_active nếu có), mới nhất trước, gắn tenants theo lô.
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
            Room.capacity.label("room_capacity"),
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
            "capacity": row.room_capacity,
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
    # Lấy người thuê cho nhiều hợp đồng trong 1 query (tránh N+1):
    # trả { contractId: [{tenantId, name, phone, email, isMainTenant}, ...] }
    # Người thuê chính luôn đứng đầu danh sách.
    if not contract_ids:
        return {}
    rows = session.execute(
        select(
            ContractTenant.contractId,
            User.id,
            User.name,
            User.phone,
            User.email,
            ContractTenant.isMainTenant,
        )
        .join(User, User.id == ContractTenant.tenantId)
        .where(
            ContractTenant.contractId.in_(contract_ids),
            ContractTenant.isActive.is_(True),
        )
        .order_by(
            ContractTenant.contractId,
            ContractTenant.isMainTenant.desc(),
            User.name,
        )
    ).all()
    result: dict = {}
    for r in rows:
        result.setdefault(r.contractId, []).append({
            "tenantId": str(r.id),
            "name": r.name,
            "phone": r.phone,
            "email": r.email,
            "isMainTenant": r.isMainTenant,
        })
    return result


# Endpoint: GET /contract/tenants — Contract_router.list_tenants_for_contract
# Việc làm: Danh sách khách TENANT ACTIVE chưa có hợp đồng active (dropdown tạo hợp đồng).
def get_tenants_for_contract(session: Session) -> List[dict]:
    """Khách thuê có thể lập hợp đồng mới: chưa thuê phòng nào đang hoạt động."""
    # Tenant ACTIVE không nằm trong tập tenant của bất kỳ hợp đồng isActive=True nào.
    # Lưu ý: danh sách này không lọc theo landlord (dùng chung toàn hệ thống).
    active_tenant_ids = (
        select(ContractTenant.tenantId)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .where(
            Contract.isActive.is_(True),
            ContractTenant.isActive.is_(True),
        )
    )
    tenants = session.scalars(
        select(User)
        .where(
            User.role == "TENANT",
            User.status == "ACTIVE",
            User.id.not_in(active_tenant_ids),
        )
        .order_by(User.name)
    ).all()
    return [
        {
            "id": str(tenant.id),
            "name": tenant.name,
            "phone": tenant.phone,
            "email": tenant.email,
        }
        for tenant in tenants
    ]


def _get_contract_detail(session: Session, landlord_id: UUID, contract_id: UUID):
    # Lấy Contract + Room + House theo id; kiểm tra tồn tại (ValueError -> 409)
    # và quyền sở hữu qua House.landlord_id (PermissionError -> 403)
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
    # Format 1 hợp đồng thành dict trả về client (cùng cấu trúc item trong get_contracts),
    # kèm danh sách người thuê của hợp đồng
    tenants = _get_tenants_map(session, [contract.id]).get(contract.id, [])
    return {
        "id": str(contract.id),
        "roomId": str(room.id),
        "roomName": room.name,
        "houseName": house.name,
        "capacity": room.capacity,
        "startDate": contract.startDate.isoformat() if contract.startDate else None,
        "endDate": contract.endDate.isoformat() if contract.endDate else None,
        "deposit": float(contract.deposit),
        "roomPrice": float(room.price) if room.price is not None else None,
        "isActive": contract.isActive,
        "createdAt": contract.createdAt.isoformat() if contract.createdAt else None,
        "tenants": tenants,
    }


def _to_naive(value: datetime) -> datetime:
    # Chuẩn hoá datetime về dạng naive (bỏ tzinfo) để so sánh/lưu khớp cột DB không có timezone
    if value.tzinfo is not None:
        return value.replace(tzinfo=None)
    return value


def _ensure_contract_can_edit(
    session: Session, landlord_id: UUID, contract: Contract
) -> None:
    # Hợp đồng đã thanh lý thì chỉ xem thành viên; gói hết hạn thì khóa sửa như update_contract.
    if not contract.isActive:
        raise ValueError("Hợp đồng đã kết thúc, không thể thay đổi người ở ghép")
    if not Landlord_freeze_service.has_active_subscription(session, landlord_id):
        raise ValueError(
            "Gói dịch vụ đã hết hạn. Vui lòng gia hạn để chỉnh sửa hợp đồng."
        )


def _validate_available_tenant(
    session: Session, tenant_id: UUID, exclude_contract_id: Optional[UUID] = None
) -> User:
    # Khách thuê phải là TENANT đang ACTIVE và chưa thuộc hợp đồng active nào khác.
    tenant = session.scalar(
        select(User).where(
            User.id == tenant_id,
            User.role == "TENANT",
            User.status == "ACTIVE",
        )
    )
    if tenant is None:
        raise PermissionError("Khách thuê không hợp lệ hoặc đã bị khoá")

    conditions = [
        ContractTenant.tenantId == tenant_id,
        ContractTenant.isActive.is_(True),
        Contract.isActive.is_(True),
    ]
    if exclude_contract_id is not None:
        conditions.append(Contract.id != exclude_contract_id)
    renting_contract_id = session.scalar(
        select(Contract.id)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .where(*conditions)
    )
    if renting_contract_id is not None:
        raise ValueError(f"Khách thuê {tenant.name} đang thuê phòng khác")
    return tenant


def _ensure_room_capacity(room: Room, new_count: int) -> None:
    # capacity NULL/0 coi như không giới hạn.
    if room.capacity and room.capacity > 0 and new_count > room.capacity:
        raise ValueError(f"Phòng {room.name} chỉ cho tối đa {room.capacity} người ở")


# Endpoint: POST /contract — Contract_router.create_contract
# Việc làm: Chủ trọ lập hợp đồng thủ công: 7 bước kiểm tra, tạo Contract + ContractTenant, phòng RENTED.
def create_contract(session: Session, landlord_id: UUID, payload: ContractCreate) -> dict:
    # Tạo hợp đồng thuê (ghi nhận HĐ giữa landlord và 1 tenant).
    # Đây là đường CHỦ TRỌ LẬP THỦ CÔNG, hiệu lực ngay, không có bước khách xác nhận.
    # Lưu ý: hệ thống còn đường thứ hai là KHÁCH TỰ ĐẶT PHÒNG TỨC THÌ
    # (Booking_service.instant_book_room, gọi qua POST /api/rooms/{room_id}/book):
    # đường đó cũng tự tạo Contract + ContractTenant + chuyển phòng sang RENTED,
    # nhưng không qua duyệt của chủ trọ và mặc định 180 ngày, cọc = giá phòng.
    # -> xem ghi chú HẠN CHẾ ở cuối file.
    # Kiểm tra lần lượt: phòng thuộc landlord -> gói còn hạn -> phòng không frozen
    # -> ngày hợp lệ -> tenant hợp lệ -> phòng chưa có HĐ active -> tenant chưa thuê phòng khác.
    row = session.execute(
        select(Room, House)
        .join(House, House.id == Room.houseId)
        .where(Room.id == payload.roomId)
    ).first()
    # 1) Phòng tồn tại và thuộc nhà của landlord
    if row is None:
        raise ValueError("Phòng không tồn tại")
    room, house = row
    if house.landlord_id != landlord_id:
        raise PermissionError("Phòng không thuộc quyền quản lý của bạn")

    # 2) Gói dịch vụ của landlord còn hạn
    if not Landlord_freeze_service.has_active_subscription(session, landlord_id):
        raise ValueError(
            "Gói dịch vụ đã hết hạn. Vui lòng gia hạn để lập hợp đồng mới."
        )
    # 3) Phòng không bị đóng băng (FROZEN thủ công hoặc *_FROZEN do hết gói)
    if Landlord_freeze_service.is_frozen_status(room.status):
        raise ValueError(
            "Phòng đang tạm đóng do gói dịch vụ đã hết hạn. Vui lòng gia hạn trước."
        )

    tenant_id = payload.tenantId

    # 4) Ngày kết thúc phải sau ngày bắt đầu
    if _to_naive(payload.endDate) <= _to_naive(payload.startDate):
        raise ValueError("Ngày kết thúc phải sau ngày bắt đầu")

    # 5) Tenant phải tồn tại, role TENANT và đang ACTIVE
    tenant = session.scalar(
        select(User).where(
            User.id == tenant_id,
            User.role == "TENANT",
            User.status == "ACTIVE",
        )
    )
    if tenant is None:
        raise PermissionError("Khách thuê không hợp lệ hoặc đã bị khoá")

    # 6) Luật 1 phòng - 1 hợp đồng active
    active_contract_id = session.scalar(
        select(Contract.id).where(
            Contract.roomId == room.id,
            Contract.isActive.is_(True),
        )
    )
    if active_contract_id is not None:
        raise ValueError(f"Phòng {room.name} đang có người thuê")

    # 6b) Chỉ lập hợp đồng cho phòng đang trống (không lập cho phòng bảo trì / đã thuê thủ công)
    if room.status != RoomStatus.EMPTY:
        raise ValueError(
            f"Phòng {room.name} không ở trạng thái trống nên không thể lập hợp đồng"
        )

    # 7) Luật 1 khách - 1 phòng đang thuê (áp dụng cho cả người ở ghép)
    renting_contract_id = session.scalar(
        select(Contract.id)
        .join(ContractTenant, ContractTenant.contractId == Contract.id)
        .where(
            ContractTenant.tenantId == tenant.id,
            ContractTenant.isActive.is_(True),
            Contract.isActive.is_(True),
        )
    )
    if renting_contract_id is not None:
        raise ValueError(f"Khách thuê {tenant.name} đang thuê phòng khác")

    # 8) Người ở ghép (không bắt buộc): hợp lệ, chưa thuê phòng khác, không vượt sức chứa
    co_tenant_ids = list(dict.fromkeys(payload.coTenantIds or []))
    if tenant_id in co_tenant_ids:
        raise ValueError("Người thuê chính không thể nằm trong danh sách người ở ghép")
    _ensure_room_capacity(room, 1 + len(co_tenant_ids))
    co_tenants = [
        _validate_available_tenant(session, co_id)
        for co_id in co_tenant_ids
    ]

    # Tạo Contract + gắn người thuê chính (isMainTenant=True) + người ở ghép + chuyển phòng sang RENTED
    contract = Contract(
        startDate=_to_naive(payload.startDate),
        endDate=_to_naive(payload.endDate),
        deposit=payload.deposit,
        isActive=True,
        roomId=room.id,
    )
    session.add(contract)
    session.flush()

    session.add(
        ContractTenant(
            contractId=contract.id,
            tenantId=tenant.id,
            isMainTenant=True,
        )
    )
    for co_tenant in co_tenants:
        session.add(
            ContractTenant(
                contractId=contract.id,
                tenantId=co_tenant.id,
                isMainTenant=False,
            )
        )

    room.status = RoomStatus.RENTED
    session.commit()
    session.refresh(contract)
    return _contract_to_dict(session, contract, room, house)


# Endpoint: PUT /contract/{contract_id} — Contract_router.update_contract
# Việc làm: Sửa endDate/deposit của hợp đồng đang active (yêu cầu gói còn hạn).
def update_contract(
    session: Session, landlord_id: UUID, contract_id: UUID, payload: ContractUpdate
) -> dict:
    # Sửa hợp đồng đang active: chỉ cho sửa endDate và deposit; yêu cầu gói còn hạn.
    # (Không cho đổi phòng/khách/startDate; không lưu lịch sử thay đổi)
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    if not contract.isActive:
        raise ValueError("Hợp đồng đã kết thúc, không sửa được")
    if not Landlord_freeze_service.has_active_subscription(session, landlord_id):
        raise ValueError(
            "Gói dịch vụ đã hết hạn. Vui lòng gia hạn để chỉnh sửa hợp đồng."
        )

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


# Endpoint: POST /contract/{contract_id}/tenants — Contract_router.add_contract_tenant
# Việc làm: Thêm 1 người ở ghép (isMainTenant=False) vào hợp đồng đang active.
def add_contract_tenant(
    session: Session, landlord_id: UUID, contract_id: UUID, tenant_id: UUID
) -> dict:
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    _ensure_contract_can_edit(session, landlord_id, contract)

    existing_link = session.get(ContractTenant, (contract.id, tenant_id))
    if existing_link is not None and existing_link.isActive:
        raise ValueError("Khách thuê này đã ở trong hợp đồng")

    tenant = _validate_available_tenant(
        session, tenant_id, exclude_contract_id=contract.id
    )

    current_count = session.scalar(
        select(func.count())
        .select_from(ContractTenant)
        .where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
        )
    ) or 0
    _ensure_room_capacity(room, current_count + 1)

    if existing_link is not None:
        existing_link.isActive = True
        existing_link.isMainTenant = False
        existing_link.joinedAt = datetime.utcnow()
        existing_link.leftAt = None
    else:
        session.add(
            ContractTenant(
                contractId=contract.id,
                tenantId=tenant.id,
                isMainTenant=False,
            )
        )
    session.commit()
    return _contract_to_dict(session, contract, room, house)


# Endpoint: DELETE /contract/{contract_id}/tenants/{tenant_id} — Contract_router.remove_contract_tenant
# Việc làm: Gỡ người ở ghép khỏi hợp đồng (soft-leave: isActive=False, không xoá cứng; không cho gỡ người thuê chính).
def remove_contract_tenant(
    session: Session, landlord_id: UUID, contract_id: UUID, tenant_id: UUID
) -> dict:
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    _ensure_contract_can_edit(session, landlord_id, contract)

    link = session.get(ContractTenant, (contract.id, tenant_id))
    if link is None or not link.isActive:
        raise ValueError("Không tìm thấy người thuê trong hợp đồng")
    if link.isMainTenant:
        raise ValueError(
            "Không thể xoá người thuê chính. Hãy chuyển người thuê chính cho người khác trước"
        )

    link.isActive = False
    link.leftAt = datetime.utcnow()
    session.commit()
    return _contract_to_dict(session, contract, room, house)


# Endpoint: PATCH /contract/{contract_id}/tenants/{tenant_id}/main — Contract_router.set_main_tenant
# Việc làm: Đổi người thuê chính của hợp đồng sang 1 thành viên khác.
def set_main_tenant(
    session: Session, landlord_id: UUID, contract_id: UUID, tenant_id: UUID
) -> dict:
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    _ensure_contract_can_edit(session, landlord_id, contract)

    links = session.scalars(
        select(ContractTenant).where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
        )
    ).all()
    target = next((link for link in links if link.tenantId == tenant_id), None)
    if target is None:
        raise ValueError("Không tìm thấy người thuê trong hợp đồng")

    if not target.isMainTenant:
        current_main = next((link for link in links if link.isMainTenant), None)
        if current_main is not None:
            current_main.isMainTenant = False
            # Flush trước để partial unique index không thấy 2 người chính cùng lúc
            session.flush()
        target.isMainTenant = True

    session.commit()
    return _contract_to_dict(session, contract, room, house)


# Endpoint: PATCH /contract/{contract_id}/terminate — Contract_router.terminate_contract
# Việc làm: Chủ trọ thanh lý hợp đồng: isActive=False, trả phòng EMPTY/EMPTY_FROZEN, báo các bên, thống kê nợ.
def terminate_contract(session: Session, landlord_id: UUID, contract_id: UUID) -> dict:
    # Chủ trọ thanh lý hợp đồng: set isActive=False, trả phòng EMPTY/EMPTY_FROZEN,
    # gửi Notification cho landlord + tất cả tenant, thống kê hoá đơn chưa trả
    # (không xoá / không huỷ hoá đơn, không bắt buộc trả hết mới được thanh lý).
    contract, room, house = _get_contract_detail(session, landlord_id, contract_id)
    if not contract.isActive:
        raise ValueError("Hợp đồng đã được thanh lý trước đó")

    contract.isActive = False
    contract.updatedAt = datetime.utcnow()
    # Trả phòng: EMPTY nếu landlord còn gói active, EMPTY_FROZEN nếu gói đã hết hạn
    if Landlord_freeze_service.has_active_subscription(session, landlord_id):
        room.status = RoomStatus.EMPTY
    else:
        room.status = RoomStatus.EMPTY_FROZEN

    # Thông báo cho landlord (senderId=None = hệ thống)
    session.add(
        Notification(
            title="Hợp đồng đã kết thúc",
            content=f"Hợp đồng phòng {room.name} ({house.name}) đã được thanh lý.",
            type="ANNOUNCEMENT",
            senderId=None,
            receiverId=house.landlord_id,
        )
    )

    # Thông báo cho tất cả khách thuê đang ở trong hợp đồng (senderId=landlord)
    tenant_links = session.scalars(
        select(ContractTenant).where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
        )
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
        # Kết thúc HĐ => không còn ai đang ở trong HĐ này
        link.isActive = False
        link.leftAt = datetime.utcnow()

    # Thống kê hoá đơn chưa trả (chỉ đọc, không sửa dữ liệu hoá đơn)
    unpaid_invoices = session.scalars(
        select(Invoice).where(
            Invoice.contractId == contract.id,
            Invoice.status == "UNPAID",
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


# Endpoint: PATCH /contract/me/terminate — Contract_router.terminate_my_contract
# Việc làm: Chỉ người thuê chính mới được thanh lý hợp đồng active; báo chủ trọ + các thành viên đang ở.
def terminate_contract_by_tenant(session: Session, tenant_id: UUID) -> dict:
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
        raise ValueError("Bạn không có hợp đồng thuê đang hoạt động")

    contract, room, house, my_link = row
    if not my_link.isMainTenant:
        raise PermissionError("Chỉ người thuê chính mới có quyền hủy hợp đồng thuê phòng")

    unpaid_invoices = session.scalars(
        select(Invoice).where(
            Invoice.contractId == contract.id,
            Invoice.status == "UNPAID",
        )
    ).all()
    unpaid_amount = sum(
        float(invoice.totalAmount) - float(invoice.amountPaid)
        for invoice in unpaid_invoices
    )

    contract.isActive = False
    contract.updatedAt = datetime.utcnow()
    if Landlord_freeze_service.has_active_subscription(session, house.landlord_id):
        room.status = RoomStatus.EMPTY
    else:
        room.status = RoomStatus.EMPTY_FROZEN

    session.add(
        Notification(
            title="Hợp đồng đã kết thúc",
            content=f"Hợp đồng phòng {room.name} ({house.name}) đã được người thuê chính thanh lý.",
            type="ANNOUNCEMENT",
            senderId=tenant_id,
            receiverId=house.landlord_id,
        )
    )

    # Báo thêm cho các thành viên ở ghép đang ở trong hợp đồng
    other_links = session.scalars(
        select(ContractTenant).where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
            ContractTenant.tenantId != tenant_id,
        )
    ).all()
    for link in other_links:
        session.add(
            Notification(
                title="Hợp đồng đã kết thúc",
                content=f"Hợp đồng phòng {room.name} ({house.name}) đã được người thuê chính hủy.",
                type="ANNOUNCEMENT",
                senderId=tenant_id,
                receiverId=link.tenantId,
            )
        )

    # Kết thúc HĐ => gỡ tất cả thành viên khỏi trạng thái đang thuê
    now = datetime.utcnow()
    for link in other_links:
        link.isActive = False
        link.leftAt = now
    my_link.isActive = False
    my_link.leftAt = now

    session.commit()
    return {
        "id": str(contract.id),
        "roomName": room.name,
        "houseName": house.name,
        "isActive": contract.isActive,
        "unpaidCount": len(unpaid_invoices),
        "unpaidAmount": unpaid_amount,
    }


# Endpoint: PATCH /contract/me/leave — Contract_router.leave_my_contract
# Việc làm: Người ở ghép tự rời phòng (gỡ mình khỏi HĐ bằng isActive=False, không ảnh hưởng người khác).
def leave_contract_by_tenant(session: Session, tenant_id: UUID) -> dict:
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
        raise ValueError("Bạn không có hợp đồng thuê đang hoạt động")

    contract, room, house, my_link = row
    if my_link.isMainTenant:
        raise ValueError(
            "Người thuê chính không thể rời phòng trực tiếp. Vui lòng hủy hợp đồng hoặc chuyển quyền người thuê chính trước."
        )

    my_link.isActive = False
    my_link.leftAt = datetime.utcnow()

    leaver = session.get(User, tenant_id)
    leaver_name = leaver.name if leaver else "Thành viên ở ghép"

    # Báo chủ trọ
    session.add(
        Notification(
            title="Khách ở ghép đã rời phòng",
            content=f"{leaver_name} đã rời khỏi phòng {room.name} ({house.name}).",
            type="ANNOUNCEMENT",
            senderId=tenant_id,
            receiverId=house.landlord_id,
        )
    )

    # Báo những người còn ở lại (người thuê chính + các thành viên ở ghép khác)
    other_links = session.scalars(
        select(ContractTenant).where(
            ContractTenant.contractId == contract.id,
            ContractTenant.isActive.is_(True),
            ContractTenant.tenantId != tenant_id,
        )
    ).all()
    for link in other_links:
        session.add(
            Notification(
                title=(
                    "Người ở ghép đã rời phòng"
                    if link.isMainTenant
                    else "Thành viên đã rời phòng"
                ),
                content=f"{leaver_name} đã rời khỏi phòng {room.name} ({house.name}).",
                type="ANNOUNCEMENT",
                senderId=tenant_id,
                receiverId=link.tenantId,
            )
        )

    session.commit()
    return {
        "id": str(contract.id),
        "message": "Bạn đã rời phòng",
        "roomName": room.name,
        "houseName": house.name,
        "left": True,
    }


# Endpoint: GET /contract/me — Contract_router.get_my_active_contract
# Việc làm: Màn 'Hợp đồng của tôi' của tenant: HĐ active mới nhất + nội quy + hoá đơn.
def get_tenant_active_contract(session: Session, tenant_id: UUID) -> Optional[dict]:
    # Màn "Hợp đồng của tôi" của khách thuê: lấy hợp đồng active mới nhất
    # + thông tin phòng/nhà/landlord/tenant + nội quy + hoá đơn mới nhất.
    # Không có hợp đồng active -> trả None (router trả contract=None).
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

    if not row:
        return None

    contract, room, house, my_link = row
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

    # Nội quy: ưu tiên house.rules; nếu rỗng/không phải list thì dùng 5 nội quy mặc định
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
        "isMainTenant": bool(my_link.isMainTenant),
        "status": "Đang hiệu lực" if contract.isActive else "Đã kết thúc",
        "roomNumber": room.name,
        "roomId": str(room.id),
        "houseName": house.name,
        "houseAddress": house.address,
        "landlord": {
            "name": landlord.name if landlord else "Chủ trọ",
            "email": landlord.email if landlord else "",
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


# ================= TÓM TẮT CÁC HÀM TRONG FILE =================
# get_contracts()                  : Danh sách hợp đồng của landlord (lọc theo nhà, room_id, is_active).
# _get_tenants_map()               : Lấy người thuê cho nhiều hợp đồng trong 1 query (tránh N+1).
# get_tenants_for_contract()       : Danh sách TENANT ACTIVE chưa thuê phòng nào (cho dropdown tạo HĐ).
# _get_contract_detail()           : Lấy Contract+Room+House, kiểm tồn tại + quyền sở hữu của landlord.
# _contract_to_dict()              : Format 1 hợp đồng thành dict trả client.
# _to_naive()                      : Chuẩn hoá datetime bỏ timezone để so sánh/lưu DB.
# create_contract()                : Tạo hợp đồng mới (7 bước kiểm tra) + gắn tenant chính + phòng RENTED.
#                                    (Đường chủ trọ lập thủ công; khách tự đặt phòng xem Booking_service.)
# update_contract()                : Sửa endDate/deposit của hợp đồng đang active (yêu cầu gói còn hạn).
# terminate_contract()             : Landlord thanh lý HĐ, trả phòng, báo landlord + mọi tenant, thống kê nợ.
# terminate_contract_by_tenant()   : Tenant tự thanh lý HĐ active mới nhất, báo landlord, thống kê nợ.
# get_tenant_active_contract()     : View "Hợp đồng của tôi" của tenant (đầy đủ thông tin + nội quy + hoá đơn).
#
# LUẬT NGHIỆP VỤ CHÍNH:
#   - 1 phòng chỉ có 1 hợp đồng isActive=True; 1 khách chỉ thuê 1 phòng đang active.
#   - Hết gói dịch vụ / phòng *_FROZEN hoặc FROZEN -> không được tạo hợp đồng mới.
#   - Thanh lý không xoá dữ liệu: HĐ chỉ chuyển isActive=False, hoá đơn chưa trả vẫn giữ
#     và được trả lên response (unpaidCount/unpaidAmount).
#   - Phòng sau thanh lý: EMPTY nếu landlord còn gói, EMPTY_FROZEN nếu gói hết hạn.
#
# HẠN CHẾ / HƯỚNG PHÁT TRIỂN:
#   - Có 2 đường tạo HĐ đều ACTIVE ngay, không có trạng thái chờ duyệt:
#     (1) chủ trọ lập thủ công (create_contract) — khách không phải xác nhận, không được thông báo;
#     (2) khách tự đặt phòng tức thì (Booking_service.instant_book_room) — chủ trọ không phải duyệt,
#         HĐ mặc định 180 ngày, cọc = giá phòng, có báo cho chủ trọ.
#     Cả hai chưa có file HĐ/chữ ký điện tử.
#   - Chỉ có 2 trạng thái qua boolean isActive (không có PENDING / CANCELLED / TERMINATED),
#     không lưu lịch sử chỉnh sửa (ai sửa gì, khi nào).
#   - Không có bước thanh toán tiền cọc: deposit chỉ là con số trên hợp đồng, chưa gắn giao dịch.
#   - create_contract không khoá dòng nên 2 request đồng thời có thể cùng tạo HĐ active cho 1 phòng/khách.
#   - get_tenants_for_contract trả khách trên toàn hệ thống, không lọc theo landlord.
#   - /contract/all ở router truyền landlord_id=current_user.id cho cả SUPER_ADMIN -> admin thường rỗng.
#   - Thanh lý không huỷ/không xoá hoá đơn chưa trả, không xử lý khấu trừ tiền cọc.
#   - terminate_contract_by_tenant chỉ báo cho landlord, không báo cho các tenant khác trong HĐ.
# ================================================================
