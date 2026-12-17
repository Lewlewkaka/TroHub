from sqlalchemy import select
from sqlalchemy.orm import Session
from uuid import UUID
from fastapi import HTTPException

from src.models.Expense import Expense
from src.models.Room import Room
from src.schema.expense import ExpenseCreate, ExpenseResponse


def _validate_room_ownership(session: Session, room_id: UUID | None, landlord_id: UUID):
    """Hàm phụ trợ: Check xem phòng có thuộc quyền sở hữu của chủ trọ không."""
    if room_id is None:
        return
    
    room = session.scalar(
        select(Room).where(Room.id == room_id, Room.landlordId == landlord_id)
    )
    if not room:
        raise HTTPException(
            status_code=400, 
            detail="Phòng không tồn tại hoặc không thuộc quyền quản lý của bạn."
        )


# Endpoint: POST /expenses/ — CashFlow_router.create_new_expense
# Việc làm: Thêm chi phí (khoản OUT) cho phòng thuộc landlord.
def add_expense(
    session: Session, 
    expense_create: ExpenseCreate, 
    landlord_id: UUID
) -> ExpenseResponse:
    _validate_room_ownership(session, expense_create.roomId, landlord_id)

    try:
        expense_data = expense_create.model_dump(exclude_none=True)
        new_expense = Expense(
            **expense_data,
            landlordId=landlord_id
        )
        session.add(new_expense)
        session.commit()
        session.refresh(new_expense)
        return ExpenseResponse.model_validate(new_expense)
    except Exception as e:
        session.rollback()
        raise e


# Endpoint: PUT /expenses/{expense_id} — CashFlow_router.update_existing_expense
# Việc làm: Cập nhật khoản chi phí đã ghi.
def update_expense(
    session: Session, 
    expense_id: UUID, 
    expense_update: ExpenseCreate, 
    landlord_id: UUID
) -> ExpenseResponse:
    
    expense = session.get(Expense, expense_id)
    
    if not expense or expense.landlordId != landlord_id:
        raise HTTPException(
            status_code=404, 
            detail="Không tìm thấy khoản chi phí này."
        )

    _validate_room_ownership(session, expense_update.roomId, landlord_id)

    try:
        update_data = expense_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(expense, key, value)
        session.commit()
        session.refresh(expense)
        return ExpenseResponse.model_validate(expense)
    except Exception as e:
        session.rollback()
        raise e