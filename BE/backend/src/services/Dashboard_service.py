from sqlalchemy import select, func, text, or_, case
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from uuid import UUID


from src.models.Invoice import Invoice
from src.models.Enum import InvoiceStatus
from src.models.User import User
from src.models.Room import Room
from src.models.Ticket import Ticket
from src.models.Subcription import Subscription
from src.models.Subcription_payment import SubscriptionPayment
from src.models.House import House
from src.models.Package import Package
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from src.models.Expense import Expense

def _get_role(session: Session, user_id: UUID | None) -> str | None:
    if not user_id:
        return None
    return session.scalar(select(User.role).where(User.id == user_id))


def _has_scope(session: Session, user_id: UUID | None, allowed_roles: set[str]) -> bool:
    return _get_role(session, user_id) in allowed_roles


# Endpoint: GET /admin/dashboard/alerts — admin_router.get_alerts
# Việc làm: Dashboard admin: các cảnh báo cần xử lý (chủ trọ chờ duyệt, gói sắp hết...).
def get_dashboard_alerts(session: Session, admin_id: UUID) -> dict | None:
    if not _has_scope(session, admin_id, {"SUPER_ADMIN"}):
        return None

    now = datetime.utcnow()
    seven_days = now + timedelta(days=7)
    pending_landlords = session.scalar(
        select(func.count()).select_from(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
    ) or 0

    # Đếm TẤT CẢ ticket đang OPEN, không phụ thuộc ticket được giao cho admin nào
    open_tickets = session.scalar(
        select(func.count()).select_from(Ticket)
        .where(Ticket.status == "OPEN")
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


# Endpoint: GET /admin/dashboard/chart — admin_router.get_chart
# Việc làm: Dashboard admin: doanh thu & chi phí 6 tháng gần nhất.
def get_revenue_chart(session: Session, admin_id: UUID) -> list | None:
    """Doanh thu & chi phí 6 tháng gần nhất (gồm tháng hiện tại).

    Doanh thu = tiền chủ trọ trả gói (giống trang dòng tiền).
    Chi phí  = chi phí vận hành admin đang đăng nhập tự nhập (giống trang dòng tiền).
    """
    if not _has_scope(session, admin_id, {"SUPER_ADMIN"}):
        return None

    now = datetime.now()
    month_index = now.year * 12 + (now.month - 1)
    start_index = month_index - 5
    start_year, start_month = divmod(start_index, 12)
    start = datetime(start_year, start_month + 1, 1, tzinfo=timezone.utc)

    revenue_rows = session.execute(
        select(
            func.to_char(SubscriptionPayment.paymentDate, 'YYYY-MM').label('month'),
            func.sum(SubscriptionPayment.amount).label('revenue'),
        )
        .where(
            SubscriptionPayment.status == 'COMPLETED',
            SubscriptionPayment.paymentDate >= start,
        )
        .group_by(func.to_char(SubscriptionPayment.paymentDate, 'YYYY-MM'))
    ).all()
    expense_rows = session.execute(
        select(
            func.to_char(Expense.expenseDate, 'YYYY-MM').label('month'),
            func.sum(Expense.amount).label('expense'),
        )
        .where(
            Expense.landlordId == admin_id,
            Expense.expenseDate >= start,
        )
        .group_by(func.to_char(Expense.expenseDate, 'YYYY-MM'))
    ).all()

    revenue_by_month = {r.month: float(r.revenue or 0) for r in revenue_rows}
    expense_by_month = {r.month: float(r.expense or 0) for r in expense_rows}

    chart = []
    for offset in range(6):
        year, month_zero_based = divmod(start_index + offset, 12)
        month = month_zero_based + 1
        key = f"{year}-{month:02d}"
        chart.append({
            "month": f"T{month}",
            "revenue": round(revenue_by_month.get(key, 0) / 1_000_000, 2),
            "expenses": round(expense_by_month.get(key, 0) / 1_000_000, 2),
        })
    return chart


# Endpoint: GET /admin/dashboard/categorychart — admin_router.get_chart
# Việc làm: Dashboard admin: biểu đồ số gói dịch vụ theo từng gói.
def get_categoryChart_admin(session: Session, admin_id: UUID) -> list | None:
    if not _has_scope(session, admin_id, {"SUPER_ADMIN"}):
        return None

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

    # Chủ trọ ACTIVE nhưng chưa có gói ACTIVE -> vẫn phải hiện trong biểu đồ,
    # nếu không tổng ở đây sẽ lệch với thẻ "Tổng chủ trọ".
    missing_subs = session.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role == "LANDLORD",
            User.status == "ACTIVE",
            ~select(Subscription.id)
            .where(
                Subscription.landlordId == User.id,
                Subscription.status == "ACTIVE",
            )
            .exists(),
        )
    ) or 0

    total = sum(r.count for r in rows) + missing_subs
    total = total or 1

    COLORS = {
        "Gói Cơ Bản":    {"color": "#61afef", "bgClass": "bg-blue-500"},
        "Gói Pro":       {"color": "#98c379", "bgClass": "bg-emerald-500"},
        "Gói Enterprise":{"color": "#e5c07b", "bgClass": "bg-amber-500"},
        "Chưa dùng gói": {"color": "#94a3b8", "bgClass": "bg-slate-400"},
    }
    chart = [
        {
            "label": r.label,
            "count": r.count,
            "percent": round(r.count * 100 / total),
            "color": COLORS.get(r.label, {}).get("color", "#94a3b8"),
            "bgClass": COLORS.get(r.label, {}).get("bgClass", "bg-slate-400"),
        }
        for r in rows
    ]
    if missing_subs:
        chart.append({
            "label": "Chưa dùng gói",
            "count": missing_subs,
            "percent": round(missing_subs * 100 / total),
            "color": COLORS["Chưa dùng gói"]["color"],
            "bgClass": COLORS["Chưa dùng gói"]["bgClass"],
        })
    return chart


# Endpoint: GET /admin/dashboard/stats — admin_router.get_stats
# Việc làm: Dashboard admin: số liệu tổng quan (chủ trọ, khách thuê, doanh thu...).
def get_dashboard_stat(session: Session, admin_id: UUID) -> dict | None:
    if not _has_scope(session, admin_id, {"SUPER_ADMIN"}):
        return None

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

# Endpoint: GET /admin/dashboard/pending-landlords — admin_router.get_chart
# Việc làm: Dashboard admin: danh sách chủ trọ đang chờ duyệt.
def get_PendingLandlord(session: Session, admin_id: UUID) -> dict | None:
    if not _has_scope(session, admin_id, {"SUPER_ADMIN"}):
        return None

    pending_landlords = session.scalars(
        select(User)
        .where(User.role == "LANDLORD", User.status == "PENDING")
        .order_by(User.createdAt.desc())
        .limit(5)
    ).all()


    data = [
        {
            "id": str(user.id),
            "name": user.name or "Chủ trọ",
            "email": user.email,
            "phone": user.phone or "Chưa cập nhật",
            "package": "Chưa đăng ký",
            "time": str(user.createdAt) if user.createdAt else "Mới đây",
            "status": user.status,
        }
        for user in pending_landlords
    ]

    return {
        "total": len(data),
        "data": data
    }


# Endpoint: GET /landlord/dashboard/alerts — landlord_router.get_alerts
# Việc làm: Dashboard chủ trọ: cảnh báo (ticket mở, hoá đơn quá hạn, gói sắp hết...).
def get_landlord_alerts(session: Session, landlord_id: UUID) -> dict | None:
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    now = datetime.now(timezone.utc)
    in_30_days = now + timedelta(days=30)
    current_month = now.strftime("%Y-%m")

    open_tickets = session.scalar(
        select(func.count())
        .select_from(Ticket)
        .outerjoin(Room, Room.id == Ticket.roomId)
        .where(
            Ticket.status == "OPEN",
            or_(
                Ticket.assignedTo == landlord_id,
                Room.landlordId == landlord_id,
            ),
        )
    ) or 0

    unpaid_count = session.scalar(
        select(func.count())
        .select_from(Invoice)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            Invoice.billingMonth == current_month,
            Invoice.status == InvoiceStatus.UNPAID,
        )
    ) or 0

    unpaid_amount = session.scalar(
        select(func.coalesce(
            func.sum(Invoice.totalAmount - Invoice.amountPaid), 0
        ))
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            Invoice.billingMonth == current_month,
            Invoice.status == InvoiceStatus.UNPAID,
        )
    ) or 0

    expiring_contracts = session.scalar(
        select(func.count())
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            Contract.endDate >= now,
            Contract.endDate <= in_30_days,
        )
    ) or 0

    return {
        "openTickets": open_tickets,
        "unpaidInvoices": unpaid_count,
        "unpaidAmount": float(unpaid_amount),
        "expiringContracts": expiring_contracts,
    }


# Endpoint: GET /landlord/dashboard/stats — landlord_router.get_stats
# Việc làm: Dashboard chủ trọ: thống kê tổng quan (nhà, phòng, khách thuê, doanh thu...).
def get_landlord_stats(session: Session, landlord_id: UUID) -> dict | None:
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    total_houses = session.scalar(
        select(func.count()).select_from(House)
        .where(House.landlord_id == landlord_id)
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

    total_tenants = session.scalar(
        select(func.count(func.distinct(ContractTenant.tenantId)))
        .select_from(ContractTenant)
        .join(Contract, Contract.id == ContractTenant.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            ContractTenant.isActive.is_(True),
        )
    ) or 0

    occupancy_rate = (
        round(rented_rooms / total_rooms * 100, 1) if total_rooms else 0
    )

    return {
        "totalHouses": total_houses,
        "totalRooms": total_rooms,
        "rentedRooms": rented_rooms,
        "emptyRooms": empty_rooms,
        "maintenanceRooms": maintenance_rooms,
        "totalTenants": total_tenants,
        "occupancyRate": occupancy_rate,
    }



_PALETTE = [
    {"color": "#61afef", "bgClass": "bg-blue-500"},
    {"color": "#98c379", "bgClass": "bg-emerald-500"},
    {"color": "#e5c07b", "bgClass": "bg-amber-500"},
    {"color": "#c678dd", "bgClass": "bg-purple-500"},
    {"color": "#56b6c2", "bgClass": "bg-teal-500"},
    {"color": "#e06c75", "bgClass": "bg-red-500"},
]


# Endpoint: GET /landlord/dashboard/roundchart — landlord_router.get_round_chart
# Việc làm: Dashboard chủ trọ: biểu đồ tròn hiệu suất theo từng dãy trọ.
def get_round_chart_house_effectiveness(
    session: Session,
    landlord_id: UUID,
    billing_month: str | None = None,
) -> dict | None:
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    if billing_month is None:
        billing_month = datetime.now(timezone.utc).strftime("%Y-%m")

    rows = session.execute(
        select(
            House.id.label("house_id"),
            House.name.label("house_name"),
            func.coalesce(func.sum(Invoice.amountPaid), 0).label("revenue"),
            func.count(func.distinct(Room.id)).label("total_rooms"),
            func.count(func.distinct(
                func.nullif(Room.status, None)
            )).label("_dummy"),
        )
        .select_from(House)
        .outerjoin(Room, Room.houseId == House.id)
        .outerjoin(Contract, Contract.roomId == Room.id)
        .outerjoin(
            Invoice,
            (Invoice.contractId == Contract.id)
            & (Contract.isActive == True)
            & (Invoice.billingMonth == billing_month),
        )
        .where(House.landlord_id == landlord_id)
        .group_by(House.id, House.name)
    ).all()

    total_rooms_all = session.scalar(
        select(func.count(Room.id)).where(Room.landlordId == landlord_id)
    ) or 0

    if not rows:
        return {
            "billingMonth": billing_month,
            "totalRevenue": 0,
            "totalRooms": total_rooms_all,
            "slices": [],
        }

    rented_map = {}
    for r in session.execute(
        select(Room.houseId, func.count(Room.id))
        .where(Room.landlordId == landlord_id, Room.status == "RENTED")
        .group_by(Room.houseId)
    ).all():
        rented_map[r[0]] = r[1]

    total_revenue = sum(float(r.revenue or 0) for r in rows)

    if total_revenue == 0:
        return {
            "billingMonth": billing_month,
            "totalRevenue": 0,
            "totalRooms": total_rooms_all,
            "slices": [],
            "message": f"Chưa có doanh thu tháng {billing_month}",
        }

    slices = []
    for i, r in enumerate(sorted(rows, key=lambda x: float(x.revenue or 0), reverse=True)):
        revenue = float(r.revenue or 0)

        rented = rented_map.get(r.house_id, 0)
        occupancy = round(rented * 100 / r.total_rooms, 1) if r.total_rooms else 0
        avg_per_room = round(revenue / r.total_rooms, 0) if r.total_rooms else 0
        palette = _PALETTE[i % len(_PALETTE)]

        slices.append({
            "houseId": str(r.house_id),
            "label": r.house_name,
            "value": revenue,
            "percent": round(revenue * 100 / total_revenue, 1),
            "totalRooms": r.total_rooms,
            "rentedRooms": rented,
            "occupancyRate": occupancy,
            "avgPerRoom": avg_per_room,
            "color": palette["color"],
            "bgClass": palette["bgClass"],
        })

    most_effective = max(slices, key=lambda s: s["avgPerRoom"]) if slices else None

    avg_all = total_revenue / total_rooms_all if total_rooms_all else 0
    for s in slices:
        s["effectiveness"] = (
            "HIGH" if s["avgPerRoom"] >= avg_all * 1.3
            else "LOW" if s["avgPerRoom"] <= avg_all * 0.7
            else "MEDIUM"
        )

    return {
        "billingMonth": billing_month,
        "totalRevenue": total_revenue,
        "totalRooms": total_rooms_all,
        "avgPerRoomAll": round(avg_all, 0),
        "mostEffective": most_effective,
        "slices": slices,
    }

# Endpoint: GET /landlord/dashboard/revenue — landlord_router.get_revenue
# Việc làm: Dashboard chủ trọ: doanh thu 6 tháng gần nhất theo tháng hoá đơn.
def get_landlord_revenue(session: Session, landlord_id: UUID) -> dict | None:
    """Doanh thu 6 tháng gần nhất của chủ trọ.

    Doanh thu = tổng tiền đã thanh toán trên hoá đơn (Invoice.amountPaid)
    theo **tháng hoá đơn** — khớp với thẻ "Doanh thu tháng", thẻ chi tiết
    từng dãy nhà trọ và thẻ người thuê. Không dùng tiền thu thực tế theo
    ngày thanh toán (trang dòng tiền) vì số hai trang này định nghĩa khác
    và có thể lệch do khách trả trễ hoá đơn tháng trước.
    """
    if not _has_scope(session, landlord_id, {"LANDLORD"}):
        return None

    now = datetime.now(timezone.utc)
    current_month = now.strftime("%Y-%m")
    current_month = now.strftime("%Y-%m")
    month_index = now.year * 12 + (now.month - 1)
    six_months_ago = (now - timedelta(days=183)).strftime("%Y-%m")

    monthly_revenue = session.scalar(
        select(func.coalesce(func.sum(Invoice.amountPaid), 0))
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            Invoice.billingMonth == current_month,
        )
    ) or 0

    rows = session.execute(
        select(
            Invoice.billingMonth.label("month"),
            func.coalesce(func.sum(Invoice.amountPaid), 0).label("revenue"),
        )
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .where(
            Room.landlordId == landlord_id,
            Contract.isActive == True,
            Invoice.billingMonth >= six_months_ago,
        )
        .group_by(Invoice.billingMonth)
        .order_by(Invoice.billingMonth)
    ).all()

    revenue_by_month = {r.month: float(r.revenue or 0) for r in rows}
    chart = []
    for offset in range(6):
        year, month_zero_based = divmod(month_index - 5 + offset, 12)
        chart.append({
            "month": f"T{month_zero_based + 1}",
            "revenue": round(revenue_by_month.get(f"{year}-{month_zero_based + 1:02d}", 0) / 1_000_000, 2),
            "expenses": 0,
        })

    return {
        "currentMonth": round(float(monthly_revenue), 2),
        "billingMonth": current_month,
        "chart": chart,
    }