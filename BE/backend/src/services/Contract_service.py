from typing import List, Optional
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.schema.contract import ContractCreate, ContractResponse
from src.models.Contract import Contract
from src.models.Contract_tenant import ContractTenant


def get_contract(session: Session, contract_id: UUID) -> Optional[ContractResponse]:
    contract = session.get(Contract, contract_id)
    if contract is None:
        return None
    return ContractResponse.model_validate(contract)


def get_contracts(
    session: Session,
    room_id: Optional[UUID] = None,
    is_active: Optional[bool] = None,
) -> List[ContractResponse]:
    stmt = select(Contract)
    if room_id is not None:
        stmt = stmt.where(Contract.roomId == room_id)
    if is_active is not None:
        stmt = stmt.where(Contract.isActive == is_active)
    contracts = session.scalars(stmt).all()
    return [ContractResponse.model_validate(c) for c in contracts]


def add_contract(session: Session, contract_create: ContractCreate) -> ContractResponse:
    try:
        contract_data = contract_create.model_dump()
        tenant_ids = contract_data.pop("tenantIds", [])
        contract = Contract(**contract_data)
        session.add(contract)
        session.flush() 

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
    except Exception as e:
        session.rollback()
        raise e


def delete_contract(session: Session, contract_id: UUID) -> Optional[ContractResponse]:
    contract_deleted = session.get(Contract, contract_id)
    if contract_deleted is None:
        return None
    deleted_response = ContractResponse.model_validate(contract_deleted)

    session.delete(contract_deleted)
    session.commit()
    return deleted_response


def update_contract(
    session: Session,
    contract_id: UUID,
    new_contract: ContractCreate,
) -> Optional[ContractResponse]:
    contract_updated = session.get(Contract, contract_id)
    if contract_updated is None:
        return None

    try:
        contract_data = new_contract.model_dump()
        contract_data.pop("tenantIds", None) 
        for key, value in contract_data.items():
            setattr(contract_updated, key, value)
        session.commit()
        session.refresh(contract_updated)
        return ContractResponse.model_validate(contract_updated)
    except Exception as e:
        session.rollback()
        raise e