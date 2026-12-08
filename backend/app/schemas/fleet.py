from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field

# Poza: adresa unei poze din galeria aplicatiei sau o poza mica incarcata (data URL, max ~600 KB).


class VehicleReminderCreate(BaseModel):
    type: str = Field(pattern="^(itp|asigurare|rovinieta|revizie|alta)$")
    due_date: date
    notify_days_before: int = Field(default=30, ge=0, le=365)
    is_completed: bool = False
    notes: str | None = None
    title: str | None = Field(default=None, max_length=120)
    due_km: int | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)
    repeat: str | None = Field(default=None, max_length=20)


class VehicleReminderUpdate(BaseModel):
    due_date: date | None = None
    notify_days_before: int | None = Field(default=None, ge=0, le=365)
    is_completed: bool | None = None
    notes: str | None = None
    title: str | None = Field(default=None, max_length=120)
    due_km: int | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)
    repeat: str | None = Field(default=None, max_length=20)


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
    photo_url: str | None = Field(default=None, max_length=800_000)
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
    photo_url: str | None = Field(default=None, max_length=800_000)
    status: str | None = None


class VehicleRead(VehicleCreate):
    id: int
    reminders: list[VehicleReminderRead] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

