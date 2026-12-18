from sqlalchemy import select, union_all, literal, null
from sqlalchemy.orm import Session
from uuid import UUID

from src.models.Invoice_payment import InvoicePayment
from src.models.Invoice import Invoice
from src.models.Contract import Contract
from src.models.Room import Room
from src.models.User import User
from src.models.Contract_tenant import ContractTenant
from src.models.Subcription_payment import SubscriptionPayment
from src.models.Subcription import Subscription
from src.models.Expense import Expense

# Endpoint: GET /expenses/cashflow — CashFlow_router.get_cashflow_data
# Việc làm: Tổng hợp dòng tiền theo khoảng thời gian: thu từ hoá đơn/thanh toán, chi từ Expense, gộp bằng union_all.
# Mỗi nhánh đều có cột house_id (dãy nhà) để lọc theo dãy; nhánh không thuộc dãy nào thì ghi null() (NULL).
def get_cashflow(session: Session, user_id: UUID, role: str, house_id: UUID | None = None):
    # ═══════════════════════════════════════════════════
    # KỊCH BẢN 1: LANDLORD XEM DÒNG TIỀN CỦA MÌNH
    # ═══════════════════════════════════════════════════
    if role == "LANDLORD":
        # 1. Nhánh TIỀN VÀO (Thu tiền phòng) — có Room nên lấy được dãy
        inflow = (
            select(
                InvoicePayment.id,
                InvoicePayment.amount,
                InvoicePayment.paymentDate,
                literal("IN").label("type"),
                InvoicePayment.paymentMethod.label("method"),
                InvoicePayment.note.label("description"),
                User.name.label("partner_name"),
                literal("Khách thuê").label("partner_role"),
                Room.name.label("room_name"),
                Room.houseId.label("house_id"),
            )
            .join(Invoice, Invoice.id == InvoicePayment.invoiceId)
            .join(Contract, Contract.id == Invoice.contractId)
            .join(Room, Room.id == Contract.roomId)
            .outerjoin(ContractTenant, (ContractTenant.contractId == Contract.id) & (ContractTenant.isMainTenant == True))
            .outerjoin(User, User.id == ContractTenant.tenantId)
            .where(
                Room.landlordId == user_id,
                Contract.isActive == True,
                InvoicePayment.status == "COMPLETED",
            )
        )

        # 2. Nhánh TIỀN RA 1 (Mua gói) — không thuộc dãy nào nên house_id = NULL
        outflow_sub = (
            select(
                SubscriptionPayment.id,
                SubscriptionPayment.amount,
                SubscriptionPayment.paymentDate,
                literal("OUT").label("type"),
                SubscriptionPayment.paymentMethod.label("method"),
                literal("Thanh toán gói dịch vụ").label("description"),
                literal("Hệ thống").label("partner_name"),
                literal("Mua gói").label("partner_role"),
                literal("").label("room_name"),
                null().label("house_id"),
            )
            .join(Subscription, Subscription.id == SubscriptionPayment.subscriptionId)
            .where(Subscription.landlordId == user_id, SubscriptionPayment.status == "COMPLETED")
        )

        # 3. Nhánh TIỀN RA 2 (Chi phí sửa chữa) — không chọn phòng thì house_id = NULL
        outflow_exp = (
            select(
                Expense.id,
                Expense.amount,
                Expense.expenseDate.label("paymentDate"),
                literal("OUT").label("type"),
                literal("Tiền mặt").label("method"),
                Expense.title.label("description"),
                Expense.payeeName.label("partner_name"),
                Expense.category.label("partner_role"),
                Room.name.label("room_name"),
                Room.houseId.label("house_id"),
            )
            .outerjoin(Room, Room.id == Expense.roomId)
            .where(Expense.landlordId == user_id)
        )

        # Gộp 3 nhánh
        combined = union_all(inflow, outflow_sub, outflow_exp).alias("cashflow")

    # ═══════════════════════════════════════════════════
    # KỊCH BẢN 2: ADMIN XEM DÒNG TIỀN TOÀN HỆ THỐNG
    # ═══════════════════════════════════════════════════
    else: # role == "SUPER_ADMIN"
        # 1. Nhánh TIỀN VÀO CỦA ADMIN (Landlord mua gói)
        inflow = (
            select(
                SubscriptionPayment.id,
                SubscriptionPayment.amount,
                SubscriptionPayment.paymentDate,
                literal("IN").label("type"),
                SubscriptionPayment.paymentMethod.label("method"),
                literal("Thu tiền bán gói dịch vụ").label("description"),
                User.name.label("partner_name"), # Tên chủ trọ
                literal("Chủ trọ").label("partner_role"),
                literal("").label("room_name"),
                null().label("house_id"),
            )
            .join(Subscription, Subscription.id == SubscriptionPayment.subscriptionId)
            .join(User, User.id == Subscription.landlordId)
            .where(SubscriptionPayment.status == "COMPLETED")
        )

        # 2. Nhánh TIỀN RA CỦA ADMIN (Chi phí vận hành - Admin tự nhập)
        outflow = (
            select(
                Expense.id,
                Expense.amount,
                Expense.expenseDate.label("paymentDate"),
                literal("OUT").label("type"),
                literal("Tiền mặt").label("method"),
                Expense.title.label("description"),
                Expense.payeeName.label("partner_name"),
                Expense.category.label("partner_role"),
                literal("").label("room_name"),
                null().label("house_id"),
            )
            .where(Expense.landlordId == user_id) # Admin tự nhập chi phí
        )

        combined = union_all(inflow, outflow).alias("cashflow")

    # ═══════════════════════════════════════════════════
    # PHẦN CHUNG: LỌC THEO DÃY, SORT VÀ TÍNH TỔNG
    # ═══════════════════════════════════════════════════
    stmt = select(combined).order_by(combined.c.paymentDate.desc())

    # Lọc theo dãy: dòng có house_id = NULL (mua gói, chi phí chung) tự bị loại
    if house_id is not None and role == "LANDLORD":
        stmt = stmt.where(combined.c.house_id == house_id)

    results = session.execute(stmt).all()

    total_in = sum(float(r.amount) for r in results if r.type == "IN")
    total_out = sum(float(r.amount) for r in results if r.type == "OUT")

    return {
        "summary": {
            "totalIn": total_in,
            "totalOut": total_out,
            "profit": total_in - total_out
        },
        "transactions": [
            {
                "id": str(r.id),
                "amount": float(r.amount),
                "date": r.paymentDate.isoformat(),
                "method": r.method or "Không xác định",
                "type": r.type,
                "description": r.description,
                "partnerName": r.partner_name or "Không xác định",
                "partnerRole": r.partner_role,
                "roomName": r.room_name if r.room_name else "",
                "houseId": str(r.house_id) if r.house_id else None
            }
            for r in results
        ]
    }
