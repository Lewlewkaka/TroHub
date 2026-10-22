from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.contract import ContractCreate, ContractResponse
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant
from uuid import UUID


# Lấy thông tin 1 hợp đồng theo id
def get_contract(session: Session, contract_id: UUID) -> Optional[ContractResponse]:
    stmt = session.query(Contract).where(Contract.id == contract_id)
    contract = session.scalars(stmt).one_or_none()
    if contract is None:
        return None
    return ContractResponse.model_validate(contract)


# Lấy danh sách hợp đồng (có thể lọc theo roomId hoặc trạng thái isActive)
def get_contracts(
    session: Session,
    room_id: Optional[UUID] = None,
    is_active: Optional[bool] = None,
) -> List[ContractResponse]:
    stmt = session.query(Contract)
    if room_id is not None:
        stmt = stmt.where(Contract.roomId == room_id)
    if is_active is not None:
        stmt = stmt.where(Contract.isActive == is_active)
    contracts = session.scalars(stmt).all()
    return [ContractResponse.model_validate(c) for c in contracts]


# Tạo hợp đồng mới và liên kết khách thuê (tenantIds)
def add_contract(session: Session, contract_create: ContractCreate) -> ContractResponse:
    contract_data = contract_create.model_dump()
    tenant_ids = contract_data.pop("tenantIds", [])
    
    contract = Contract(**contract_data)
    session.add(contract)
    session.flush()

    # Lưu danh sách khách thuê thuộc hợp đồng
    for index, tenant_id in enumerate(tenant_ids):
        link = ContractTenant(
            contractId=contract.id,
            tenantId=tenant_id,
            isMainTenant=(index == 0),
        )
        session.add(link)

    session.commit()
    session.refresh(contract)
    return ContractResponse.model_validate(contract)


# Xóa hợp đồng theo id
def delete_contract(session: Session, contract_id: UUID) -> Optional[ContractResponse]:
    stmt = session.query(Contract).where(Contract.id == contract_id)
    contract_deleted = session.scalars(stmt).one_or_none()
    if contract_deleted is None:
        return None
    session.delete(contract_deleted)
    session.commit()
    return ContractResponse.model_validate(contract_deleted)


# Cập nhật hợp đồng theo id
def update_contract(
    session: Session,
    contract_id: UUID,
    new_contract: ContractCreate,
) -> Optional[ContractResponse]:
    stmt = session.query(Contract).where(Contract.id == contract_id)
    contract_updated = session.scalars(stmt).one_or_none()
    if contract_updated is None:
        return None

    contract_data = new_contract.model_dump()
    contract_data.pop("tenantIds", None)  # tenantIds quản lý riêng qua bảng trung gian

    for key, value in contract_data.items():
        setattr(contract_updated, key, value)

    session.commit()
    session.refresh(contract_updated)
    return ContractResponse.model_validate(contract_updated)
