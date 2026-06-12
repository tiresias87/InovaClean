from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel


class OpportunityBase(BaseModel):
    client_id: int
    location_id: int | None = None
    assigned_agent_id: int | None = None
    title: str
    description: str | None = None
    value_estimate: Decimal = Decimal("0")
    status: str = "noua"
    next_follow_up_date: date | None = None


class OpportunityCreate(OpportunityBase):
    pass


class OpportunityUpdate(BaseModel):
    client_id: int | None = None
    location_id: int | None = None
    assigned_agent_id: int | None = None
    title: str | None = None
    description: str | None = None
    value_estimate: Decimal | None = None
    status: str | None = None
    next_follow_up_date: date | None = None


class OpportunityRead(OpportunityBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

