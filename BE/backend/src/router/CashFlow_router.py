from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import get_current_user
from src.models.User import User
from src.schema.expense import ExpenseCreate, ExpenseResponse
from src.services import Expense_service, CashFlow_service

router = APIRouter(prefix="/expenses", tags=["Expenses"])


@router.post("/", response_model=ExpenseResponse, status_code=201)
def create_new_expense(
    data: ExpenseCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    """
    Thêm một khoản chi phí mới (Dành cho Landlord).
    - **title**: Nội dung chi (VD: Sửa ống nước)
    - **amount**: Số tiền
    - **category**: Loại chi phí (MAINTENANCE, UTILITY, ...)
    - **roomId**: (Optional) ID phòng liên quan
    - **payeeName**: (Optional) Tên người/đơn vị nhận tiền
    """
    # Kiểm tra quyền (Chỉ LANDLORD mới được thêm chi phí)
    if current_user.role not in ("LANDLORD", "SUPER_ADMIN"):
        raise HTTPException(status_code=403, detail="Chỉ chủ trọ hoặc admin mới có quyền thêm chi phí")

    return Expense_service.add_expense(
        session=session, 
        expense_create=data, 
        landlord_id=current_user.id
    )


@router.put("/{expense_id}", response_model=ExpenseResponse)
def update_existing_expense(
    expense_id: UUID,
    data: ExpenseCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    """
    Cập nhật khoản chi phí (Không hỗ trợ xóa).
    Chỉ được sửa các khoản chi phí do chính mình tạo ra.
    """
    if current_user.role not in ("LANDLORD", "SUPER_ADMIN"):
        raise HTTPException(status_code=403, detail="Chỉ chủ trọ hoặc admin mới có quyền sửa chi phí")

    return Expense_service.update_expense(
        session=session,
        expense_id=expense_id,
        expense_update=data,
        landlord_id=current_user.id
    )

@router.get("/cashflow")
def get_cashflow_data(
    house_id: UUID | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    """
    Lấy dữ liệu dòng tiền. 
    - Nếu là Landlord: Xem Thu (tiền phòng) và Chi (mua gói + sửa chữa).
    - Nếu là Admin: Xem Thu (tiền bán gói) và Chi (chi phí vận hành).
    - **house_id**: (Optional) Lọc theo dãy nhà (chỉ áp dụng cho Landlord).
    """
    if current_user.role not in ["LANDLORD", "SUPER_ADMIN"]:
        raise HTTPException(status_code=403, detail="Không có quyền truy cập")
        
    return CashFlow_service.get_cashflow(
        session=session, 
        user_id=current_user.id, 
        role=current_user.role,
        house_id=house_id
    )