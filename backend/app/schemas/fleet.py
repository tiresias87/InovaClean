from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator

# Poza: adresa unei poze din galeria aplicatiei sau o poza mica incarcata (data URL, max ~600 KB).



PHOTO_PREFIXES = ("data:image/webp;base64,", "data:image/jpeg;base64,", "data:image/png;base64,")


def check_photo(value: str | None, allow_gallery: bool = True) -> str | None:
    """Accepta doar poze incarcate din aplicatie sau pozele din galeria aplicatiei."""
    if value in (None, ""):
        return None
    if value.startswith(PHOTO_PREFIXES) or (allow_gallery and value.startswith("/vehicule/") and ".." not in value):
        return value
    raise ValueError("Poza mașinii nu are un format acceptat.")

class VehicleReminderCreate(BaseModel):
    type: str = Field(pattern="^(itp|asigurare|rovinieta|revizie|alta)$")
    due_date: date
    notify_days_before: int = Field(default=30, ge=0, le=365)
    is_completed: bool = False
    notes: str | None = None
    title: str | None = Field(default=None, max_length=120)
    due_km: int | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)
    repeat: str | None = Field(default=None, pattern="^(lunar|anual|2ani)?$")


class VehicleReminderUpdate(BaseModel):
    due_date: date | None = None
    notify_days_before: int | None = Field(default=None, ge=0, le=365)
    is_completed: bool | None = None
    notes: str | None = None
    title: str | None = Field(default=None, max_length=120)
    due_km: int | None = Field(default=None, ge=0)
    amount: Decimal | None = Field(default=None, ge=0)
    repeat: str | None = Field(default=None, pattern="^(lunar|anual|2ani)?$")


class VehicleReminderRead(VehicleReminderCreate):
    repeat: str | None = None
    type: str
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
    photo_url: str | None = Field(default=None, max_length=300_000)
    photo_thumb: str | None = Field(default=None, max_length=40_000)
    status: str = Field(default="activ", pattern="^(activ|in_service|inactiv)$")

    @field_validator("photo_url")
    @classmethod
    def valid_photo(cls, value: str | None) -> str | None:
        return check_photo(value)

    @field_validator("photo_thumb")
    @classmethod
    def valid_thumb(cls, value: str | None) -> str | None:
        return check_photo(value, allow_gallery=False)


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
    photo_url: str | None = Field(default=None, max_length=300_000)
    photo_thumb: str | None = Field(default=None, max_length=40_000)
    status: str | None = Field(default=None, pattern="^(activ|in_service|inactiv)$")

    @field_validator("photo_url")
    @classmethod
    def valid_photo(cls, value: str | None) -> str | None:
        return check_photo(value)

    @field_validator("photo_thumb")
    @classmethod
    def valid_thumb(cls, value: str | None) -> str | None:
        return check_photo(value, allow_gallery=False)


class VehicleRead(VehicleCreate):
    status: str = "activ"
    id: int
    reminders: list[VehicleReminderRead] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

