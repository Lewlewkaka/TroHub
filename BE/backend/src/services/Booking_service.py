from datetime import datetime, timedelta
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Enum import RoomStatus
from src.models.House import House
from src.models.Notification import Notification
from src.models.Room import Room
from src.models.User import User
from src.schema.booking import BookingRequest


# Endpoint: POST /api/rooms/{room_id}/book — Room_router.book_room
# Việc làm: Khách TENANT đặt phòng tức thì: tạo Contract active + ContractTenant, phòng RENTED, báo chủ trọ, trả contractId.
def instant_book_room(
    session: Session,
    tenant_id: UUID,
    room_id: UUID,
    data: BookingRequest,
) -> dict:
    # ĐƯỜNG KHÁCH THUÊ TỰ ĐẶT PHÒNG TỨC THÌ (chỉ TENANT, gọi qua POST /api/rooms/{room_id}/book).
    # Khác với Contract_service.create_contract (chủ trọ lập thủ công):
    #   1. Khoá dòng phòng (with_for_update) để 2 khách không đặt cùng lúc.
    #   2. Phòng phải tồn tại, status = EMPTY và isListing = True.
    #   3. Tài khoản khách phải ACTIVE.
    #   4. Khách chưa có hợp đồng nào isActive = True (luật 1 khách - 1 phòng).
    #   5. Tự tạo Contract: startDate = now, endDate = now + 180 ngày,
    #      deposit = room.price, isActive = True + ContractTenant chính.
    #   6. Chuyển phòng sang RENTED và gửi Notification cho chủ trọ
    #      (fullName/phone/note trong BookingRequest chỉ dùng cho nội dung thông báo).
    #   7. Trả về contractId để FE hiện xác nhận đặt phòng thành công.
    # HẠN CHẾ: không có bước chủ trọ duyệt; mặc định 180 ngày/cọc = giá phòng;
    # không kiểm tra gói dịch vụ của chủ trọ trực tiếp (dựa vào trạng thái phòng);
    # chưa có giao dịch cọc hay file/chữ ký hợp đồng.
    try:
        # Khóa phòng để 2 khách không thể đặt cùng lúc
        room = session.scalar(
            select(Room).where(Room.id == room_id).with_for_update()
        )
        if room is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy phòng")
        if room.status != RoomStatus.EMPTY:
            raise HTTPException(status_code=400, detail="Phòng đã có người thuê")
        if not room.isListing:
            raise HTTPException(status_code=400, detail="Phòng này hiện không được đăng tin")

        tenant_user = session.get(User, tenant_id)
        if tenant_user is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy khách thuê")
        if tenant_user.status != "ACTIVE":
            raise HTTPException(
                status_code=403, detail="Tài khoản của bạn không thể đặt phòng lúc này"
            )

        # Kiểm tra khách thuê đã có hợp đồng active chưa
        existing = session.scalar(
            select(Contract)
            .join(ContractTenant, ContractTenant.contractId == Contract.id)
            .where(
                ContractTenant.tenantId == tenant_id,
                ContractTenant.isActive.is_(True),
                Contract.isActive.is_(True),
            )
        )
        if existing:
            raise HTTPException(
                status_code=409, detail="Bạn đã có hợp đồng thuê phòng"
            )

        house = session.get(House, room.houseId)
        if house is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhà trọ")

        now = datetime.utcnow()
        contract = Contract(
            startDate=now,
            endDate=now + timedelta(days=180),
            deposit=room.price,
            isActive=True,
            roomId=room.id,
        )
        session.add(contract)
        session.flush()

        session.add(
            ContractTenant(
                contractId=contract.id,
                tenantId=tenant_id,
                isMainTenant=True,
            )
        )

        room.status = RoomStatus.RENTED

        room_uuid = room.id
        room_name = room.name
        contract_id = contract.id

        content = (
            f"{data.fullName} vừa đặt phòng {room.name} ({house.name}). "
            f"SĐT Zalo: {data.phone}."
        )
        if data.note:
            content = f"{content}\nGhi chú: {data.note}"

        session.add(
            Notification(
                title="Có khách đặt phòng tức thì",
                content=content,
                type="ANNOUNCEMENT",
                senderId=tenant_id,
                receiverId=house.landlord_id,
            )
        )

        session.commit()

        return {
            "message": "Đặt phòng thành công",
            "roomId": str(room_uuid),
            "roomName": room_name,
            "contractId": str(contract_id),
            "status": RoomStatus.RENTED.value,
        }
    except HTTPException:
        session.rollback()
        raise
    except Exception as error:
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Đặt phòng thất bại: {error}")


# Endpoint: POST /api/rooms/{room_id}/viewing-request — Room_router.request_viewing
# Việc làm: Khách gửi yêu cầu xem phòng: chỉ tạo Notification cho chủ trọ, không tạo hợp đồng.
def request_room_viewing(
    session: Session,
    room_id: UUID,
    data: BookingRequest,
) -> dict:
    try:
        room = session.get(Room, room_id)
        if room is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy phòng")

        house = session.get(House, room.houseId)
        if house is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy nhà trọ")

        room_name = room.name

        content = (
            f"{data.fullName} muốn ghé xem phòng {room_name} ({house.name}). "
            f"SĐT Zalo: {data.phone}."
        )
        if data.note:
            content = f"{content}\nGhi chú: {data.note}"

        session.add(
            Notification(
                title="Khách đăng ký xem phòng",
                content=content,
                type="ANNOUNCEMENT",
                receiverId=house.landlord_id,
            )
        )

        session.commit()

        return {
            "message": "Đã gửi yêu cầu xem phòng",
            "roomName": room_name,
        }
    except HTTPException:
        session.rollback()
        raise
    except Exception as error:
        session.rollback()
        raise HTTPException(status_code=500, detail=f"Gửi yêu cầu thất bại: {error}")
