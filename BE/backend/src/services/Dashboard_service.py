from sqlalchemy import select, func, text
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from uuid import UUID

from src.models.User import User
from src.models.Room import Room
from src.models.Ticket import Ticket
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.House import House
from src.models.Package import Package


def get_dashboard_alerts(session: Session, admin_id: UUID) -> dict:
    """
    Chỉ trả 3 số cho banner alerts.
    Response: { pendingLandlords, openTickets, expiringSubscriptions }
    Dùng cho endpoint: GET /admin/dashboard/alerts
    """
    now = datetime.utcnow()
    seven_days = now + timedelta(days=7)
    pending_landlords = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
    ) or 0

    admin_ids = [
        UUID("11111111-1111-1111-1111-111111111111"),
        UUID("11111111-1111-1111-1111-111111111112"),
    ]
    open_tickets = session.scalar(
        select(func.count()).select_from(Ticket)
        .where(
            Ticket.status == "OPEN",
            Ticket.assignedTo.in_(admin_ids),
        )
    ) or 0
    expiring_subs = session.scalar(
        select(func.count()).select_from(Subscription)
        .where(
            Subscription.status == "ACTIVE",
            Subscription.endDate <= seven_days,
            Subscription.endDate >= now,
        )
    ) or 0
    return {
        "pendingLandlords": pending_landlords,
        "openTickets": open_tickets,
        "expiringSubscriptions": expiring_subs,
    }


def get_revenue_chart(session: Session) -> list:
    """Doanh thu 6 tháng gần đây"""
    rows = session.execute(
        select(
            func.to_char(SubscriptionPayment.paymentDate, 'YYYY-MM').label('month'),
            func.sum(SubscriptionPayment.amount).label('revenue'),
        )
        .where(
            SubscriptionPayment.status == 'COMPLETED',
            SubscriptionPayment.paymentDate >= func.now() - text("INTERVAL '6 months'"),
        )
        .group_by(func.to_char(SubscriptionPayment.paymentDate, 'YYYY-MM'))
        .order_by(func.to_char(SubscriptionPayment.paymentDate, 'YYYY-MM'))
    ).all()
    return [
        {
            "month": f"T{int(r.month.split('-')[1])}",  # "2026-10" → "T10"
            "revenue": round(float(r.revenue or 0) / 1_000_000, 1),
            "expenses": round(float(r.revenue or 0) / 1_000_000 * 0.6, 1),
        }
        for r in rows
    ]


def get_categoryChart_admin(session: Session) -> list:
    """Phân bố landlord theo gói — dùng cho donut chart"""
    rows = session.execute(
        select(
            Package.name.label("label"),
            func.count(Subscription.id).label("count"),
        )
        .select_from(Package)
        .outerjoin(
            Subscription,
            (Subscription.packageId == Package.id) & (Subscription.status == "ACTIVE")
        )
        .group_by(Package.id, Package.name)
        .order_by(Package.price)
    ).all()
    # Tính tổng để tính phần trăm
    total = sum(r.count for r in rows) or 1  # Tránh chia 0
    # Map màu theo gói
    COLORS = {
        "Gói Cơ Bản":    {"color": "#6366f1", "bgClass": "bg-indigo-500"},
        "Gói Pro":       {"color": "#10b981", "bgClass": "bg-emerald-500"},
        "Gói Enterprise":{"color": "#f59e0b", "bgClass": "bg-amber-500"},
    }
    return [
        {
            "label": r.label,
            "count": r.count,
            "percent": round(r.count * 100 / total),
            "color": COLORS.get(r.label, {}).get("color", "#94a3b8"),
            "bgClass": COLORS.get(r.label, {}).get("bgClass", "bg-slate-400"),
        }
        for r in rows
    ]


def get_dashboard_stat(session: Session, admin_id: UUID) -> dict:
    total_landlord = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "LANDLORD", User.status == "ACTIVE")
    ) or 0
    
    total_tenant = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "TENANT", User.status == "ACTIVE")
    ) or 0
    
    total_room = session.scalar(
        select(func.count()).select_from(Room)
    ) or 0
    

    now = datetime.now()
    monthly_revenue = session.scalar(
        select(func.coalesce(func.sum(SubscriptionPayment.amount), 0))
        .where(
            SubscriptionPayment.status == "COMPLETED",
            func.extract("month", SubscriptionPayment.paymentDate) == now.month,
            func.extract("year", SubscriptionPayment.paymentDate) == now.year,
        )
    ) or 0

    return {
        "totalLandlords": total_landlord,
        "totalTenants": total_tenant,
        "totalRooms": total_room,
        "monthlyRevenue": float(monthly_revenue),
    }

def get_PendingLandlord(session: Session) -> dict:
    pending_landlords = session.scalars(
        select(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
        .order_by(User.createdAt.desc())
        .limit(5)
    ).all()

    # Biến đổi danh sách Object User thành danh sách Dict
    data = [
        {
            "id": str(user.id),
            "name": user.name or "Chủ trọ",        # Sửa thành user.name
            "email": user.email,
            "phone": user.phone or "Chưa cập nhật", # Sửa thành user.phone
            "package": "Chưa đăng ký",
            "time": str(user.createdAt) if user.createdAt else "Mới đây", # Ép kiểu chuỗi cho an toàn 100%
            "status": user.status,
        }
        for user in pending_landlords
    ]

    return {
        "total": len(data),
        "data": data
    }

# ============================================================
# ADMIN DASHBOARD (FULL) — endpoint /dashboard
# ============================================================
def get_admin_dashboard(session: Session, admin_id: UUID) -> dict:
    now = datetime.utcnow()
    seven_days = now + timedelta(days=7)

    # Alerts
    pending_landlords = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
    ) or 0
    open_tickets = session.scalar(
        select(func.count()).select_from(Ticket)
        .where(Ticket.status == "OPEN", Ticket.assignedTo == admin_id)
    ) or 0
    expiring_subs = session.scalar(
        select(func.count()).select_from(Subscription)
        .where(
            Subscription.status == "ACTIVE",
            Subscription.endDate <= seven_days,
            Subscription.endDate >= now,
        )
    ) or 0

    # Stats
    total_landlords = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "LANDLORD", User.status == "ACTIVE")
    ) or 0
    total_tenants = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "TENANT", User.status == "ACTIVE")
    ) or 0
    total_rooms = session.scalar(select(func.count()).select_from(Room)) or 0

    monthly_revenue = session.scalar(
        select(func.coalesce(func.sum(SubscriptionPayment.amount), 0))
        .where(
            SubscriptionPayment.status == "COMPLETED",
            func.date_trunc("month", SubscriptionPayment.paymentDate)
                == func.date_trunc("month", func.now()),
        )
    ) or 0

    # Landlord chờ duyệt (5 cái mới)
    recent_landlords_rows = session.scalars(
        select(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
        .order_by(User.createdAt.desc())
        .limit(5)
    ).all()

    return {
        "role": "SUPER_ADMIN",
        "alerts": {
            "pendingLandlords": pending_landlords,
            "openTickets": open_tickets,
            "expiringSubscriptions": expiring_subs,
        },
        "stats": {
            "totalLandlords": total_landlords,
            "totalTenants": total_tenants,
            "totalRooms": total_rooms,
            "monthlyRevenue": float(monthly_revenue),
        },
        "recentLandlords": [
            {
                "id": str(u.id),
                "name": u.name,
                "email": u.email,
                "phone": u.phone,
                "createdAt": u.createdAt.isoformat() if u.createdAt else None,
            }
            for u in recent_landlords_rows
        ],
    }


# ============================================================
# LANDLORD DASHBOARD
# ============================================================
def get_landlord_dashboard(session: Session, landlord_id: UUID) -> dict:
    total_houses = session.scalar(
        select(func.count()).select_from(House)
        .where(House.landlordId == landlord_id)
    ) or 0

    total_rooms = session.scalar(
        select(func.count()).select_from(Room)
        .where(Room.landlordId == landlord_id)
    ) or 0

    rented_rooms = session.scalar(
        select(func.count()).select_from(Room)
        .where(Room.landlordId == landlord_id, Room.status == "RENTED")
    ) or 0
    empty_rooms = session.scalar(
        select(func.count()).select_from(Room)
        .where(Room.landlordId == landlord_id, Room.status == "EMPTY")
    ) or 0
    maintenance_rooms = session.scalar(
        select(func.count()).select_from(Room)
        .where(Room.landlordId == landlord_id, Room.status == "MAINTENANCE")
    ) or 0

    from src.models.Contract import Contract
    from src.models.Contract_tenant import ContractTenant

    total_tenants = session.scalar(
        select(func.count(func.distinct(ContractTenant.tenantId)))
        .select_from(ContractTenant)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(Room.landlordId == landlord_id, Contract.isActive == True)
    ) or 0

    open_tickets = session.scalar(
        select(func.count()).select_from(Ticket)
        .where(Ticket.assignedTo == landlord_id, Ticket.status == "OPEN")
    ) or 0

    return {
        "role": "LANDLORD",
        "alerts": {
            "openTickets": open_tickets,
            "unpaidInvoices": 0,
            "expiringContracts": 0,
        },
        "stats": {
            "totalHouses": total_houses,
            "totalRooms": total_rooms,
            "rentedRooms": rented_rooms,
            "emptyRooms": empty_rooms,
            "maintenanceRooms": maintenance_rooms,
            "totalTenants": total_tenants,
        },
        "occupancy": {
            "rate": round(rented_rooms / total_rooms * 100, 0) if total_rooms else 0,
            "rented": rented_rooms,
            "empty": empty_rooms,
            "maintenance": maintenance_rooms,
        },
    }

def get_tenant_dashboard(session: Session, tenant_id: UUID) -> dict:
    """
    Dashboard cho tenant:
    - Số ticket đang mở
    - Thông tin hợp đồng hiện tại
    """
    from src.models.Contract import Contract
    from src.models.Contract_tenant import ContractTenant

    # Đếm ticket của tenant đang OPEN/IN_PROGRESS
    open_tickets = session.scalar(
        select(func.count()).select_from(Ticket)
        .where(
            Ticket.createdBy == tenant_id,
            Ticket.status.in_(["OPEN", "IN_PROGRESS"]),
        )
    ) or 0

    return {
        "role": "TENANT",
        "alerts": {
            "openTickets": open_tickets,
            "unpaidInvoices": 0,  # TODO: query Invoice UNPAID
        },
        "stats": {
            "monthlyRent": 0,     # TODO: query từ Contract
            "deposit": 0,          # TODO
        },
    }