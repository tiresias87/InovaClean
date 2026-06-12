from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.models.client import Client, ClientLocation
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
def deactivate_client(client_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    client = scoped_clients(db, user).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client negasit")
    client.status = "inactiv"
    db.commit()
    return {"message": "Client dezactivat"}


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
