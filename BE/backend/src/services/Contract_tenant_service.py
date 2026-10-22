from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.contract_tenant import ContractTenantCreate, ContractTenantResponse
from src.models.Contract_tenant import ContractTenant
from uuid import UUID


# Lấy danh sách khách thuê theo hợp đồng hoặc hợp đồng của 1 khách thuê
def get_contract_tenants(
    session: Session,
    contract_id: Optional[UUID] = None,
    tenant_id: Optional[UUID] = None,
) -> List[ContractTenantResponse]:
    stmt = session.query(ContractTenant)
    if contract_id is not None:
        stmt = stmt.where(ContractTenant.contractId == contract_id)
    if tenant_id is not None:
        stmt = stmt.where(ContractTenant.tenantId == tenant_id)
    links = session.scalars(stmt).all()
    return [ContractTenantResponse.model_validate(l) for l in links]


# Thêm 1 khách thuê vào hợp đồng
def add_contract_tenant(
    session: Session,
    link_create: ContractTenantCreate,
) -> ContractTenantResponse:
    link = ContractTenant(**link_create.model_dump())
    session.add(link)
    session.commit()
    return ContractTenantResponse.model_validate(link)


# Xóa 1 khách thuê khỏi hợp đồng
def delete_contract_tenant(
    session: Session,
    contract_id: UUID,
    tenant_id: UUID,
) -> bool:
    stmt = session.query(ContractTenant).where(
        ContractTenant.contractId == contract_id,
        ContractTenant.tenantId == tenant_id,
    )
    link = session.scalars(stmt).one_or_none()
    if link is None:
        return False
    session.delete(link)
    session.commit()
    return True


# Cập nhật/thay thế danh sách khách thuê cho 1 hợp đồng
def set_contract_tenants(
    session: Session,
    contract_id: UUID,
    tenant_ids: List[UUID],
    main_tenant_id: Optional[UUID] = None,
) -> List[ContractTenantResponse]:
    # Xóa liên kết cũ
    session.query(ContractTenant).where(ContractTenant.contractId == contract_id).delete()

    # Thêm liên kết mới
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
