from typing import List, Optional
from uuid import UUID

from sqlalchemy import select, delete
from sqlalchemy.orm import Session

from src.schema.contract_tenant import ContractTenantCreate, ContractTenantResponse
from src.models.Contract_tenant import ContractTenant


def get_contract_tenants(
    session: Session,
    contract_id: Optional[UUID] = None,
    tenant_id: Optional[UUID] = None,
) -> List[ContractTenantResponse]:
    stmt = select(ContractTenant)
    if contract_id is not None:
        stmt = stmt.where(ContractTenant.contractId == contract_id)
    if tenant_id is not None:
        stmt = stmt.where(ContractTenant.tenantId == tenant_id)
    
    links = session.scalars(stmt).all()
    return [ContractTenantResponse.model_validate(l) for l in links]


def add_contract_tenant(
    session: Session,
    link_create: ContractTenantCreate,
) -> ContractTenantResponse:
    try:
        link = ContractTenant(**link_create.model_dump())
        session.add(link)
        session.commit()
        session.refresh(link)
        return ContractTenantResponse.model_validate(link)
    except Exception as e:
        session.rollback()
        raise e


def delete_contract_tenant(
    session: Session,
    contract_id: UUID,
    tenant_id: UUID,
) -> bool:
    stmt = select(ContractTenant).where(
        ContractTenant.contractId == contract_id,
        ContractTenant.tenantId == tenant_id,
    )
    link = session.scalar(stmt)
    
    if link is None:
        return False
        
    try:
        session.delete(link)
        session.commit()
        return True
    except Exception as e:
        session.rollback()
        raise e


def set_contract_tenants(
    session: Session,
    contract_id: UUID,
    tenant_ids: List[UUID],
    main_tenant_id: Optional[UUID] = None,
) -> List[ContractTenantResponse]:
    try:
        delete_stmt = delete(ContractTenant).where(ContractTenant.contractId == contract_id)
        session.execute(delete_stmt)

        new_links = []
        for idx, tid in enumerate(tenant_ids):
            is_main = (tid == main_tenant_id) if main_tenant_id else (idx == 0)
            ct = ContractTenant(
                contractId=contract_id,
                tenantId=tid,
                isMainTenant=is_main,
            )
            new_links.append(ct)
            
        session.add_all(new_links)
        session.commit()
        return [ContractTenantResponse.model_validate(l) for l in new_links]
    except Exception as e:
        session.rollback()
        raise e