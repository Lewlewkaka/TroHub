from typing import List, Optional
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.orm import Session

from src.models.Contract import Contract
from src.models.Room import Room
from src.models.House import House
from src.models.Contract_tenant import ContractTenant
from src.models.User import User
from src.schema.contract import ContractResponse


def get_contracts(
    session: Session,
    landlord_id: UUID,
    room_id: Optional[UUID] = None,
    is_active: Optional[bool] = None,
) -> List[dict]:
    conditions = [
        House.landlord_id == landlord_id,
    ]
    if room_id is not None:
        conditions.append(Contract.roomId == room_id)
    if is_active is not None:
        conditions.append(Contract.isActive == is_active)

    stmt = (
        select(
            Contract,
            Room.name.label("room_name"),
            Room.price.label("room_price"),
            House.name.label("house_name"),
        )
        .select_from(Contract)
        .join(Room, Room.id == Contract.roomId)
        .join(House, House.id == Room.houseId)
        .where(*conditions)
        .order_by(Contract.createdAt.desc())
    )
    rows = session.execute(stmt).all()
    contract_ids = [row.Contract.id for row in rows]
    tenants_map = _get_tenants_map(session, contract_ids)
    return [
        {
            "id": str(row.Contract.id),
            "roomId": str(row.Contract.roomId),
            "roomName": row.room_name,
            "houseName": row.house_name,
            "startDate": row.Contract.startDate.isoformat() if row.Contract.startDate else None,
            "endDate": row.Contract.endDate.isoformat() if row.Contract.endDate else None,
            "deposit": float(row.Contract.deposit),
            "roomPrice": float(row.room_price) if row.room_price is not None else None,
            "isActive": row.Contract.isActive,
            "createdAt": row.Contract.createdAt.isoformat() if row.Contract.createdAt else None,
            "tenants": tenants_map.get(row.Contract.id, []),  
        }
        for row in rows
    ]


def _get_tenants_map(session: Session, contract_ids: list[UUID]) -> dict:
    if not contract_ids:
        return {}
    rows = session.execute(
        select(
            ContractTenant.contractId,
            User.id,
            User.name,
            User.phone,
            ContractTenant.isMainTenant,
        )
        .join(User, User.id == ContractTenant.tenantId)
        .where(ContractTenant.contractId.in_(contract_ids))
    ).all()
    result: dict = {}
    for r in rows:
        result.setdefault(r.contractId, []).append({
            "tenantId": str(r.id),
            "name": r.name,
            "phone": r.phone,
            "isMainTenant": r.isMainTenant,
        })
    return result