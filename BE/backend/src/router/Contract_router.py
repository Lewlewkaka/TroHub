from typing import List, Optional
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends, HTTPException, Query, status
from uuid import UUID

from src.config.database import get_session
from src.router.auth_router import require_role, get_current_user
from src.models.User import User
from src.schema.contract import (
    ContractCreate,
    ContractTenantAdd,
    ContractTerminate,
    ContractUpdate,
)
from src.services import Contract_service

router = APIRouter(prefix="/contract", tags=["Contract"])

@router.get("/me")
def get_my_active_contract(
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    contract = Contract_service.get_tenant_active_contract(session, current_user.id)
    if not contract:
        return {"contract": None, "message": "Chưa có hợp đồng thuê nào"}
    return {"contract": contract}


@router.patch("/me/terminate")
def terminate_my_contract(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        return Contract_service.terminate_contract_by_tenant(
            session, current_user.id
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.patch("/me/leave")
def leave_my_contract(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("TENANT")),
):
    try:
        return Contract_service.leave_contract_by_tenant(
            session, current_user.id
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

@router.get("/all")
def list_contracts(
    room_id: Optional[UUID] = Query(None),
    is_active: Optional[bool] = Query(None),
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return Contract_service.get_contracts(
        session=session,
        landlord_id=current_user.id,
        room_id=room_id,
        is_active=is_active,
    )

@router.get("/tenants")
def list_tenants_for_contract(
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD", "SUPER_ADMIN")),
):
    return Contract_service.get_tenants_for_contract(session)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_contract(
    payload: ContractCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.create_contract(session, current_user.id, payload)
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

@router.put("/{contract_id}")
def update_contract(
    contract_id: UUID,
    payload: ContractUpdate,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.update_contract(
            session, current_user.id, contract_id, payload
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))

@router.post("/{contract_id}/tenants", status_code=status.HTTP_201_CREATED)
def add_contract_tenant(
    contract_id: UUID,
    payload: ContractTenantAdd,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.add_contract_tenant(
            session, current_user.id, contract_id, payload.tenantId
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.delete("/{contract_id}/tenants/{tenant_id}")
def remove_contract_tenant(
    contract_id: UUID,
    tenant_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.remove_contract_tenant(
            session, current_user.id, contract_id, tenant_id
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.patch("/{contract_id}/tenants/{tenant_id}/main")
def set_main_tenant(
    contract_id: UUID,
    tenant_id: UUID,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.set_main_tenant(
            session, current_user.id, contract_id, tenant_id
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))


@router.patch("/{contract_id}/terminate")
def terminate_contract(
    contract_id: UUID,
    payload: ContractTerminate | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(require_role("LANDLORD")),
):
    try:
        return Contract_service.terminate_contract(
            session, current_user.id, contract_id
        )
    except PermissionError as error:
        raise HTTPException(status_code=403, detail=str(error))
    except ValueError as error:
        raise HTTPException(status_code=409, detail=str(error))
