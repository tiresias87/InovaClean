from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.models.client import Client, ClientLocation
from app.models.opportunity import Opportunity
from app.models.order import Order
from app.models.quote import Quote
from app.models.service_job import ServiceJob
from app.models.user import User
from app.schemas.client import ClientCreate, ClientLocationCreate, ClientLocationRead, ClientLocationUpdate, ClientRead, ClientUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/clients", tags=["Clienti"])


def scoped_clients(db: Session, user: User):
    query = db.query(Client).options(selectinload(Client.locations))
    return query if can_view_all(user) else query.filter(Client.assigned_agent_id == user.id)


@router.get("", response_model=list[ClientRead])
def list_clients(search: str | None = Query(None), status: str | None = None, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    query = scoped_clients(db, user)
    if status:
        query = query.filter(Client.status == status)
    if search:
        like = f"%{search}%"
        query = query.filter(or_(Client.company_name.ilike(like), Client.cui.ilike(like), Client.phone.ilike(like), Client.email.ilike(like)))
    return query.order_by(Client.created_at.desc()).all()


@router.post("", response_model=ClientRead)
def create_client(payload: ClientCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    data = payload.model_dump(exclude={"locations"})
    if user.role == "agent" or not data.get("assigned_agent_id"):
        data["assigned_agent_id"] = user.id
    client = Client(**data)
    client.locations = [ClientLocation(**loc.model_dump()) for loc in payload.locations]
    db.add(client)
    db.flush()
    log_activity(db, user, "created", "client", client.id, f"Client creat: {client.company_name}")
    db.commit()
    db.refresh(client)
    return client


@router.get("/{client_id}", response_model=ClientRead)
def get_client(client_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client negasit")
    return client


@router.put("/{client_id}", response_model=ClientRead)
def update_client(client_id: int, payload: ClientUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client negasit")
    data = payload.model_dump(exclude_unset=True)
    if user.role == "agent":
        data.pop("assigned_agent_id", None)
    for key, value in data.items():
        setattr(client, key, value)
    db.commit()
    db.refresh(client)
    return client


@router.delete("/{client_id}")
def delete_client(client_id: int, permanent: bool = False, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    """Fără `permanent`: clientul devine inactiv. Cu `permanent=true`: se șterge definitiv,
    doar dacă nu are oferte, lucrări, comenzi sau oportunități (ca istoricul să nu se piardă)."""
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Clientul nu a fost găsit.")
    if not permanent:
        client.status = "inactiv"
        db.commit()
        return {"message": "Clientul a fost dezactivat."}
    linked = {
        "oferte": db.query(Quote).filter(Quote.client_id == client_id).count(),
        "lucrări": db.query(ServiceJob).filter(ServiceJob.client_id == client_id).count(),
        "comenzi": db.query(Order).filter(Order.client_id == client_id).count(),
        "oportunități": db.query(Opportunity).filter(Opportunity.client_id == client_id).count(),
    }
    used = [f"{count} {name}" for name, count in linked.items() if count]
    if used:
        raise HTTPException(status_code=409, detail=f"Clientul are {', '.join(used)}. Îl poți dezactiva, dar nu șterge definitiv.")
    name = client.company_name
    db.delete(client)
    log_activity(db, user, "deleted", "client", client_id, f"Client șters: {name}")
    db.commit()
    return {"message": "Clientul a fost șters."}


@router.get("/{client_id}/summary")
def client_summary(client_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    """Datele pentru fișa clientului: oferte, lucrări și totaluri."""
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Clientul nu a fost găsit.")
    quotes = db.query(Quote).filter(Quote.client_id == client_id).order_by(Quote.created_at.desc()).all()
    jobs = db.query(ServiceJob).filter(ServiceJob.client_id == client_id).order_by(ServiceJob.scheduled_start.desc()).limit(30).all()
    won = [q for q in quotes if q.status in ("acceptata", "programata")]
    return {
        "quotes": [
            {"id": q.id, "number": q.number, "title": q.title, "status": q.status, "offer_without_vat": float(q.offer_without_vat or 0),
             "total_client": float(q.total_client or 0), "real_net_margin": float(q.real_net_margin or 0), "created_at": q.created_at.isoformat(),
             "valid_until": q.valid_until.isoformat() if q.valid_until else None}
            for q in quotes
        ],
        "jobs": [
            {"id": j.id, "title": j.title, "status": j.status, "scheduled_start": j.scheduled_start.isoformat(), "scheduled_end": j.scheduled_end.isoformat()}
            for j in jobs
        ],
        "totals": {
            "quotes": len(quotes),
            "won_value": round(sum(float(q.offer_without_vat or 0) for q in won), 2),
            "open_value": round(sum(float(q.offer_without_vat or 0) for q in quotes if q.status in ("ciorna", "trimisa")), 2),
            "average_margin": round(sum(float(q.real_net_margin or 0) for q in won) / len(won), 4) if won else None,
            "jobs_done": sum(1 for j in jobs if j.status == "finalizata"),
            "next_job": next((j.scheduled_start.isoformat() for j in sorted(jobs, key=lambda j: j.scheduled_start) if j.status == "planificata"), None),
        },
    }


@router.post("/{client_id}/locations", response_model=ClientLocationRead)
def create_location(client_id: int, payload: ClientLocationCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client negasit")
    location = ClientLocation(client_id=client_id, **payload.model_dump(exclude={"client_id"}))
    db.add(location)
    db.commit()
    db.refresh(location)
    return location


@router.put("/{client_id}/locations/{location_id}", response_model=ClientLocationRead)
def update_location(client_id: int, location_id: int, payload: ClientLocationUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    if not scoped_clients(db, user).filter(Client.id == client_id).first():
        raise HTTPException(status_code=404, detail="Client negasit")
    location = db.query(ClientLocation).filter(ClientLocation.id == location_id, ClientLocation.client_id == client_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Locatie negasita")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(location, key, value)
    db.commit()
    db.refresh(location)
    return location
