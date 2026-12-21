"""Verificari comune: un agent lucreaza doar pe clientii lui, iar locatia/oportunitatea aleasa trebuie sa fie a clientului."""
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.deps import can_view_all
from app.models.client import Client, ClientLocation
from app.models.opportunity import Opportunity
from app.models.user import User


def check_client_scope(db: Session, user: User, client_id: int, location_id: int | None = None, opportunity_id: int | None = None) -> Client:
    client = db.get(Client, client_id)
    # Pentru un client al altui agent raspunsul e identic cu "nu exista", ca sa nu se poata afla clientii firmei.
    if not client or (not can_view_all(user) and client.assigned_agent_id != user.id):
        raise HTTPException(status_code=404, detail="Clientul nu a fost găsit.")
    if location_id is not None:
        location = db.get(ClientLocation, location_id)
        if not location or location.client_id != client_id:
            raise HTTPException(status_code=400, detail="Locația aleasă nu aparține acestui client.")
    if opportunity_id is not None:
        opportunity = db.get(Opportunity, opportunity_id)
        if not opportunity or opportunity.client_id != client_id:
            raise HTTPException(status_code=400, detail="Oportunitatea aleasă nu aparține acestui client.")
    return client
