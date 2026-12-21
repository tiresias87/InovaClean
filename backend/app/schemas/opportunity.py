from datetime import date, datetime
from decimal import Decimal

from typing import Literal

from pydantic import BaseModel, Field

OpportunityStatus = Literal["noua", "in_discutie", "ofertata", "castigata", "pierduta"]


class OpportunityBase(BaseModel):
    client_id: int
    location_id: int | None = None
    assigned_agent_id: int | None = None
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    value_estimate: Decimal = Field(default=Decimal("0"), ge=0, le=100_000_000)
    status: OpportunityStatus = "noua"
    next_follow_up_date: date | None = None


class OpportunityCreate(OpportunityBase):
    pass


class OpportunityUpdate(BaseModel):
    client_id: int | None = None
    location_id: int | None = None
    assigned_agent_id: int | None = None
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=5000)
    value_estimate: Decimal | None = Field(default=None, ge=0, le=100_000_000)
    status: OpportunityStatus | None = None
    next_follow_up_date: date | None = None


class OpportunityRead(OpportunityBase):
    # La citire nu repetăm limitele de la scriere: datele vechi nu trebuie să blocheze lista.
    title: str
    value_estimate: Decimal
    status: str
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

