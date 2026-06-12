from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.fleet import Vehicle, VehicleReminder
from app.models.user import User
from app.schemas.fleet import VehicleCreate, VehicleRead, VehicleReminderCreate, VehicleReminderRead, VehicleUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/fleet", tags=["Parc auto"])


@router.get("/vehicles", response_model=list[VehicleRead])
def list_vehicles(db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    return db.query(Vehicle).options(selectinload(Vehicle.reminders)).order_by(Vehicle.name).all()


@router.post("/vehicles", response_model=VehicleRead)
def create_vehicle(payload: VehicleCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin"))):
    vehicle = Vehicle(**payload.model_dump())
    db.add(vehicle)
    db.flush()
    for type_, due in [("itp", vehicle.itp_expiry_date), ("asigurare", vehicle.insurance_expiry_date), ("rovinieta", vehicle.rovinieta_expiry_date), ("revizie", vehicle.service_expiry_date)]:
        if due:
            db.add(VehicleReminder(vehicle_id=vehicle.id, type=type_, due_date=due))
    log_activity(db, user, "created", "vehicle", vehicle.id, f"Vehicul creat: {vehicle.license_plate}")
    db.commit()
    db.refresh(vehicle)
    return vehicle


@router.put("/vehicles/{vehicle_id}", response_model=VehicleRead)
def update_vehicle(vehicle_id: int, payload: VehicleUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    vehicle = db.get(Vehicle, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicul negasit")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(vehicle, key, value)
    db.commit()
    db.refresh(vehicle)
    return vehicle


@router.post("/vehicles/{vehicle_id}/reminders", response_model=VehicleReminderRead)
def create_reminder(vehicle_id: int, payload: VehicleReminderCreate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin"))):
    if not db.get(Vehicle, vehicle_id):
        raise HTTPException(status_code=404, detail="Vehicul negasit")
    reminder = VehicleReminder(vehicle_id=vehicle_id, **payload.model_dump())
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder
