from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import can_view_all, require_roles
from app.models.client import ClientLocation
from app.models.user import User
from app.schemas.client import ClientLocationRead, ClientLocationUpdate

router = APIRouter(prefix="/locations", tags=["Locatii"])


@router.get("", response_model=list[ClientLocationRead])
def list_locations(db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    query = db.query(ClientLocation)
    if not can_view_all(user):
        query = query.join(ClientLocation.client).filter_by(assigned_agent_id=user.id)
    return query.order_by(ClientLocation.name).all()


@router.put("/{location_id}", response_model=ClientLocationRead)
def update_location(location_id: int, payload: ClientLocationUpdate, db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "agent"))):
    location = db.get(ClientLocation, location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Locatie negasita")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(location, key, value)
    db.commit()
    db.refresh(location)
    return location
