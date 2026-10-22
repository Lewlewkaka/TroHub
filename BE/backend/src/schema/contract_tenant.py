from pydantic import BaseModel, ConfigDict
from uuid import UUID


class ContractTenantCreate(BaseModel):
    contractId: UUID
    tenantId: UUID
    isMainTenant: bool = False


class ContractTenantResponse(ContractTenantCreate):
    model_config = ConfigDict(from_attributes=True)