from datetime import date, datetime

from pydantic import BaseModel


class VehicleReminderCreate(BaseModel):
    type: str
    due_date: date
    notify_days_before: int = 30
    is_completed: bool = False
    notes: str | None = None


class VehicleReminderRead(VehicleReminderCreate):
    id: int
    vehicle_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class VehicleCreate(BaseModel):
    name: str
    license_plate: str
    brand: str | None = None
    model: str | None = None
    year: int | None = None
    vin: str | None = None
    current_km: int = 0
    itp_expiry_date: date | None = None
    insurance_expiry_date: date | None = None
    rovinieta_expiry_date: date | None = None
    service_expiry_date: date | None = None
    notes: str | None = None
    status: str = "activ"


class VehicleUpdate(BaseModel):
    name: str | None = None
    license_plate: str | None = None
    brand: str | None = None
    model: str | None = None
    year: int | None = None
    vin: str | None = None
    current_km: int | None = None
    itp_expiry_date: date | None = None
    insurance_expiry_date: date | None = None
    rovinieta_expiry_date: date | None = None
    service_expiry_date: date | None = None
    notes: str | None = None
    status: str | None = None


class VehicleRead(VehicleCreate):
    id: int
    reminders: list[VehicleReminderRead] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

