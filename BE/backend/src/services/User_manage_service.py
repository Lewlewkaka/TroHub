from sqlalchemy import select, func, and_
from sqlalchemy.orm import Session

from src.models.User import User
from src.models.Room import Room
from src.models.House import House
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.RoomCategory import RoomCategory
from src.models.Invoice import Invoice
from src.models.Subcription import Subscription
from src.models.Package import Package

def get_all_active_users(session: Session) -> list:
    current_month = func.to_char(func.now(), 'YYYY-MM')
    
    tenant_stmt = (
        select(
            User.id, User.name, User.phone, User.email, User.role, 
            Room.name.label("roomName"), Room.capacity, 
            House.name.label("houseName"), 
            RoomCategory.name.label("categoryName"), 
            Contract.id.label("contractId"), Contract.startDate
        )
        .select_from(User)
        .outerjoin(ContractTenant, ContractTenant.tenantId == User.id)
        # SỬA LỖI NHÂN BẢN: Bắt buộc chỉ JOIN với hợp đồng đang ACTIVE
        .outerjoin(Contract, and_(Contract.id == ContractTenant.contractId, Contract.isActive == True))
        .outerjoin(Room, Room.id == Contract.roomId)
        .outerjoin(House, House.id == Room.houseId)
        .outerjoin(RoomCategory, RoomCategory.id == Room.categoryId)
        .where(User.status == "ACTIVE", User.role == "TENANT")
        .order_by(User.createdAt.desc())
    )
    tenant_rows = session.execute(tenant_stmt).mappings().all()

    # DÙNG DICT ĐỂ ÉP LỌC TRÙNG LẶP: Dù DB có bao nhiêu dòng trùng, chỉ lấy 1 người/1 ID
    unique_tenants = {}
    for r in tenant_rows:
        if r.id not in unique_tenants:
            paid_count = session.scalar(
                select(func.count()).select_from(Invoice)
                .where(Invoice.contractId == r.contractId, Invoice.billingMonth == current_month, Invoice.status == "PAID")
            ) if r.contractId else 0
            
            unique_tenants[r.id] = {
                "id": str(r.id), "name": r.name, "phone": r.phone or "Chưa có", "email": r.email, "role": r.role,
                "roomName": r.roomName, "capacity": r.capacity, "houseName": r.houseName, "categoryName": r.categoryName,
                "startDate": r.startDate.isoformat() if r.startDate else None,
                "paymentStatus": "PAID" if paid_count > 0 else "UNPAID",
            }
            
    # --- XỬ LÝ CHỦ TRỌ (LANDLORD) ---
    landlords = session.scalars(
        select(User).where(User.status == "ACTIVE", User.role == "LANDLORD").order_by(User.createdAt.desc())
    ).all()

    # Đổ mảng user đã được lọc sạch trùng lặp vào kết quả
    result = list(unique_tenants.values()) 
    
    for u in landlords:
        house_count = session.scalar(select(func.count()).select_from(House).where(House.landlord_id == u.id)) or 0
        pkg_name = session.scalar(
            select(Package.name).join(Subscription, Subscription.packageId == Package.id)
            .where(Subscription.landlordId == u.id, Subscription.status == "ACTIVE").limit(1)
        )
        result.append({
            "id": str(u.id), "name": u.name, "phone": u.phone or "Chưa có", "email": u.email, "role": "LANDLORD",
            "roomName": None, "capacity": None, "houseName": f"{house_count} dãy trọ", "categoryName": pkg_name or "Chưa đăng ký gói",
            "startDate": None, "paymentStatus": "PAID",
        })

    return result

def get_active_landlords(session: Session) -> list:
    landlords = session.scalars(select(User).where(User.role == "LANDLORD", User.status == "ACTIVE").order_by(User.createdAt.desc())).all()
    result = []
    for u in landlords:
        house_count = session.scalar(select(func.count()).select_from(House).where(House.landlord_id == u.id)) or 0
        pkg_name = session.scalar(select(Package.name).join(Subscription, Subscription.packageId == Package.id).where(Subscription.landlordId == u.id, Subscription.status == "ACTIVE").limit(1))
        result.append({
            "id": str(u.id), "name": u.name, "phone": u.phone or "Chưa có", "email": u.email, "role": "LANDLORD",
            "status": u.status, "houseCount": house_count, "packageName": pkg_name or "Chưa đăng ký gói",
        })
    return result

def get_pending_users(session: Session) -> list:
    # Lấy CHÍNH XÁC những user có status là PENDING
    users = session.scalars(select(User).where(User.status == "PENDING").order_by(User.createdAt.desc())).all()
    return [{
        "id": str(u.id), "name": u.name, "email": u.email, "phone": u.phone or "Chưa có",
        "role": u.role, "status": u.status, "createdAt": u.createdAt.isoformat() if u.createdAt else None,
    } for u in users]