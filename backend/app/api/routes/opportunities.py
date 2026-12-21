from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.core.scope import check_client_scope
from app.models.opportunity import Opportunity
from app.models.user import User
from app.schemas.opportunity import OpportunityCreate, OpportunityRead, OpportunityUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/opportunities", tags=["Oportunitati"])


def scoped_opportunities(db: Session, user: User):
    query = db.query(Opportunity)
    return query if can_view_all(user) else query.filter(Opportunity.assigned_agent_id == user.id)


@router.get("", response_model=list[OpportunityRead])
def list_opportunities(db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    return scoped_opportunities(db, user).order_by(Opportunity.created_at.desc()).all()


@router.post("", response_model=OpportunityRead)
def create_opportunity(payload: OpportunityCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    check_client_scope(db, user, payload.client_id, payload.location_id)
    data = payload.model_dump()
    if user.role == "agent" or not data.get("assigned_agent_id"):
        data["assigned_agent_id"] = user.id
    opportunity = Opportunity(**data)
    db.add(opportunity)
    db.flush()
    log_activity(db, user, "created", "opportunity", opportunity.id, f"Oportunitate creata: {opportunity.title}")
    db.commit()
    db.refresh(opportunity)
    return opportunity


@router.put("/{opportunity_id}", response_model=OpportunityRead)
def update_opportunity(opportunity_id: int, payload: OpportunityUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    opportunity = scoped_opportunities(db, user).filter(Opportunity.id == opportunity_id).first()
    if not opportunity:
        raise HTTPException(status_code=404, detail="Oportunitate negasita")
    data = payload.model_dump(exclude_unset=True)
    if user.role == "agent":
        data.pop("assigned_agent_id", None)
    for required in ("client_id", "title", "status", "value_estimate"):
        if required in data and data[required] is None:
            data.pop(required)
    if "client_id" in data or "location_id" in data:
        new_client = data.get("client_id", opportunity.client_id)
        if new_client != opportunity.client_id and "location_id" not in data:
            data["location_id"] = None  # locația veche aparține clientului vechi
        check_client_scope(db, user, new_client, data.get("location_id", opportunity.location_id))
    for key, value in data.items():
        setattr(opportunity, key, value)
    db.commit()
    db.refresh(opportunity)
    return opportunity
