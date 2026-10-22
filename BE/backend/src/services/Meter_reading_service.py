from typing import List, Optional
from sqlalchemy.orm import Session
from src.schema.meter_reading import MeterReadingCreate, MeterReadingResponse
from src.models.Meter_reading import MeterReading
from uuid import UUID

def get_meter_reading(session: Session, reading_id: UUID) -> Optional[MeterReadingResponse]:
    stmt = session.query(MeterReading).where(MeterReading.id == reading_id)
    reading = session.scalars(stmt).one_or_none()
    if reading is None:
        return None
    return MeterReadingResponse.model_validate(reading)

def get_meter_readings(session: Session, room_id: Optional[UUID] = None, billing_month: Optional[str] = None) -> List[MeterReadingResponse]:
    stmt = session.query(MeterReading)
    if room_id is not None:
        stmt = stmt.where(MeterReading.roomId == room_id)
    if billing_month is not None:
        stmt = stmt.where(MeterReading.billingMonth == billing_month)
    readings = session.scalars(stmt).all()
    return [MeterReadingResponse.model_validate(r) for r in readings]

def add_meter_reading(session: Session, reading_create: MeterReadingCreate) -> MeterReadingResponse:
    reading = MeterReading(**reading_create.model_dump())
    session.add(reading)
    session.commit()
    session.refresh(reading)
    return MeterReadingResponse.model_validate(reading)

def delete_meter_reading(session: Session, reading_id: UUID) -> Optional[MeterReadingResponse]:
    stmt = session.query(MeterReading).where(MeterReading.id == reading_id)
    reading_deleted = session.scalars(stmt).one_or_none()
    if reading_deleted is None:
        return None
    session.delete(reading_deleted)
    session.commit()
    return MeterReadingResponse.model_validate(reading_deleted)

def update_meter_reading(session: Session,reading_id: UUID,new_reading: MeterReadingCreate) -> Optional[MeterReadingResponse]:
    stmt = session.query(MeterReading).where(MeterReading.id == reading_id)
    reading_updated = session.scalars(stmt).one_or_none()
    if reading_updated is None:
        return None
    for key, value in new_reading.model_dump().items():
        setattr(reading_updated, key, value)
    session.commit()
    session.refresh(reading_updated)
    return MeterReadingResponse.model_validate(reading_updated)
