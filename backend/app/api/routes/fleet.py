from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.fleet import Vehicle, VehicleReminder
from app.models.user import User
from app.schemas.fleet import VehicleCreate, VehicleRead, VehicleReminderCreate, VehicleReminderRead, VehicleReminderUpdate, VehicleUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/fleet", tags=["Parc auto"])

# Datele de pe fisa masinii si termenul (alerta) care le urmareste.
DOCUMENT_FIELDS = {
    "itp_expiry_date": "itp",
    "insurance_expiry_date": "asigurare",
    "rovinieta_expiry_date": "rovinieta",
    "service_expiry_date": "revizie",
}


def get_vehicle(db: Session, vehicle_id: int) -> Vehicle:
    vehicle = db.query(Vehicle).options(selectinload(Vehicle.reminders)).filter(Vehicle.id == vehicle_id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Mașina nu a fost găsită.")
    return vehicle


def sync_document_reminders(db: Session, vehicle: Vehicle) -> None:
    """Pentru ITP, RCA, rovinietă și revizie ține un singur termen deschis, cu data de pe fișă."""
    for field, type_ in DOCUMENT_FIELDS.items():
        due = getattr(vehicle, field)
        open_reminder = next((r for r in vehicle.reminders if r.type == type_ and not r.is_completed and not r.title), None)
        if due and open_reminder:
            open_reminder.due_date = due
        elif due:
            db.add(VehicleReminder(vehicle_id=vehicle.id, type=type_, due_date=due))
        elif open_reminder:
            db.delete(open_reminder)


def plate_taken(db: Session, plate: str, vehicle_id: int | None = None) -> bool:
    query = db.query(Vehicle).filter(Vehicle.license_plate == plate)
    if vehicle_id:
        query = query.filter(Vehicle.id != vehicle_id)
    return db.query(query.exists()).scalar()


@router.get("/vehicles", response_model=list[VehicleRead])
def list_vehicles(db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    # Lista trimite doar miniatura pozelor incarcate; poza mare vine pe fisa masinii.
    # Altfel, cateva poze ar depasi limita de raspuns a serverului si pagina Flota n-ar mai merge.
    vehicles = db.query(Vehicle).options(selectinload(Vehicle.reminders)).order_by(Vehicle.name).all()
    items = []
    for vehicle in vehicles:
        item = VehicleRead.model_validate(vehicle, from_attributes=True)
        if item.photo_url and item.photo_url.startswith("data:"):
            item.photo_url = item.photo_thumb
        item.photo_thumb = None
        items.append(item)
    return items


@router.get("/vehicles/{vehicle_id}", response_model=VehicleRead)
def read_vehicle(vehicle_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    return get_vehicle(db, vehicle_id)


@router.post("/vehicles", response_model=VehicleRead)
def create_vehicle(payload: VehicleCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    data = payload.model_dump()
    data["license_plate"] = data["license_plate"].strip().upper()
    if plate_taken(db, data["license_plate"]):
        raise HTTPException(status_code=409, detail="Există deja o mașină cu acest număr de înmatriculare.")
    vehicle = Vehicle(**data)
    db.add(vehicle)
    db.flush()
    db.refresh(vehicle)
    sync_document_reminders(db, vehicle)
    log_activity(db, user, "created", "vehicle", vehicle.id, f"Mașină adăugată: {vehicle.license_plate}")
    db.commit()
    return get_vehicle(db, vehicle.id)


@router.put("/vehicles/{vehicle_id}", response_model=VehicleRead)
def update_vehicle(vehicle_id: int, payload: VehicleUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    vehicle = get_vehicle(db, vehicle_id)
    data = payload.model_dump(exclude_unset=True)
    for required in ("name", "license_plate", "status"):
        if required in data and data[required] is None:
            data.pop(required)
    if data.get("license_plate"):
        data["license_plate"] = data["license_plate"].strip().upper()
        if plate_taken(db, data["license_plate"], vehicle_id):
            raise HTTPException(status_code=409, detail="Există deja o mașină cu acest număr de înmatriculare.")
    for key, value in data.items():
        setattr(vehicle, key, value)
    if DOCUMENT_FIELDS.keys() & data.keys():
        sync_document_reminders(db, vehicle)
    log_activity(db, user, "updated", "vehicle", vehicle.id, f"Mașină modificată: {vehicle.license_plate}")
    db.commit()
    return get_vehicle(db, vehicle_id)


@router.delete("/vehicles/{vehicle_id}")
def delete_vehicle(vehicle_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    vehicle = get_vehicle(db, vehicle_id)
    plate = vehicle.license_plate
    db.delete(vehicle)
    log_activity(db, user, "deleted", "vehicle", vehicle_id, f"Mașină ștearsă: {plate}")
    db.commit()
    return {"message": "Mașina a fost ștearsă."}


@router.post("/vehicles/{vehicle_id}/reminders", response_model=VehicleReminderRead)
def create_reminder(vehicle_id: int, payload: VehicleReminderCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    get_vehicle(db, vehicle_id)
    reminder = VehicleReminder(vehicle_id=vehicle_id, **payload.model_dump())
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


def get_reminder(db: Session, vehicle_id: int, reminder_id: int) -> VehicleReminder:
    reminder = db.query(VehicleReminder).filter(VehicleReminder.id == reminder_id, VehicleReminder.vehicle_id == vehicle_id).first()
    if not reminder:
        raise HTTPException(status_code=404, detail="Termenul nu a fost găsit.")
    return reminder


def next_due(due: date, repeat: str | None) -> date | None:
    if repeat == "lunar":
        month = due.month % 12 + 1
        year = due.year + (1 if due.month == 12 else 0)
        day = min(due.day, 28)
        return date(year, month, day)
    if repeat == "anual":
        return due.replace(year=due.year + 1) if not (due.month == 2 and due.day == 29) else date(due.year + 1, 2, 28)
    if repeat == "2ani":
        return due.replace(year=due.year + 2) if not (due.month == 2 and due.day == 29) else date(due.year + 2, 2, 28)
    return None


@router.put("/vehicles/{vehicle_id}/reminders/{reminder_id}", response_model=VehicleReminderRead)
def update_reminder(vehicle_id: int, reminder_id: int, payload: VehicleReminderUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    reminder = get_reminder(db, vehicle_id, reminder_id)
    data = payload.model_dump(exclude_unset=True)
    for required in ("due_date", "notify_days_before", "is_completed"):
        if required in data and data[required] is None:
            data.pop(required)
    completing = data.get("is_completed") is True and not reminder.is_completed
    for key, value in data.items():
        setattr(reminder, key, value)
    if completing:
        # Un termen care se repetă (rată lunară, impozit anual...) primește automat următoarea dată.
        following = next_due(reminder.due_date, reminder.repeat)
        already_planned = following and db.query(VehicleReminder).filter(
            VehicleReminder.vehicle_id == vehicle_id, VehicleReminder.type == reminder.type,
            VehicleReminder.title == reminder.title, VehicleReminder.due_date == following,
        ).first()
        # Bifat, debifat și bifat din nou: următorul termen nu se mai creează a doua oară.
        if following and not already_planned:
            db.add(VehicleReminder(vehicle_id=vehicle_id, type=reminder.type, title=reminder.title, due_date=following,
                                   notify_days_before=reminder.notify_days_before, amount=reminder.amount, repeat=reminder.repeat, notes=reminder.notes))
    db.commit()
    db.refresh(reminder)
    return reminder


@router.delete("/vehicles/{vehicle_id}/reminders/{reminder_id}")
def delete_reminder(vehicle_id: int, reminder_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    db.delete(get_reminder(db, vehicle_id, reminder_id))
    db.commit()
    return {"message": "Termenul a fost șters."}
