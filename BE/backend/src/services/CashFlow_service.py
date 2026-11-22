from sqlalchemy import select, union_all, literal, func
from sqlalchemy.orm import Session
from uuid import UUID

from src.models.Invoice_payment import InvoicePayment
from src.models.Invoice import Invoice
from src.models.Contract import Contract
from src.models.Room import Room
from src.models.User import User
from src.models.Contract_tenant import ContractTenant
from src.models.Expense import Expense

def get_cashflow(session: Session, landlord_id: UUID):
    # 1. Nhánh TIỀN VÀO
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
            Room.name.label("room_name")
        )
        .join(Invoice, Invoice.id == InvoicePayment.invoiceId)
        .join(Contract, Contract.id == Invoice.contractId)
        .join(Room, Room.id == Contract.roomId)
        .outerjoin(ContractTenant, (ContractTenant.contractId == Contract.id) & (ContractTenant.isMainTenant == True))
        .outerjoin(User, User.id == ContractTenant.tenantId)
        .where(Room.landlordId == landlord_id, InvoicePayment.status == "COMPLETED")
    )

    # 2. Nhánh TIỀN RA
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
            Room.name.label("room_name")
        )
        .outerjoin(Room, Room.id == Expense.roomId)
        .where(Expense.landlordId == landlord_id)
    )

    combined = union_all(inflow, outflow).alias("cashflow")
    
    stmt = select(combined).order_by(combined.c.paymentDate.desc())
    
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
                "partnerName": r.partner_name or "Chủ trọ",
                "partnerRole": r.partner_role,
                "roomName": r.room_name if r.room_name else ""
            }
            for r in results
        ]
    }