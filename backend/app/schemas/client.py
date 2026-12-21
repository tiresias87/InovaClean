from datetime import datetime

from pydantic import BaseModel, EmailStr

from app.schemas.anaf import AnafCompanyData


class ClientLocationBase(BaseModel):
    name: str
    address: str
    city: str | None = None
    county: str | None = None
    notes: str | None = None
    is_primary: bool = False


class ClientLocationCreate(ClientLocationBase):
    client_id: int | None = None


class ClientLocationUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    city: str | None = None
    county: str | None = None
    notes: str | None = None
    is_primary: bool | None = None


class ClientLocationRead(ClientLocationBase):
    id: int
    client_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ClientBase(BaseModel):
    company_name: str
    cui: str | None = None
    billing_address: str | None = None
    contact_person: str | None = None
    phone: str | None = None
    email: EmailStr | None = None
    status: str = "activ"
    assigned_agent_id: int | None = None
    anaf_data: AnafCompanyData | None = None


class ClientCreate(ClientBase):
    locations: list[ClientLocationBase] = []


class ClientUpdate(BaseModel):
    company_name: str | None = None
    cui: str | None = None
    billing_address: str | None = None
    contact_person: str | None = None
    phone: str | None = None
    email: EmailStr | None = None
    status: str | None = None
    assigned_agent_id: int | None = None
    anaf_data: AnafCompanyData | None = None


class ClientRead(ClientBase):
    id: int
    created_at: datetime
    updated_at: datetime
    locations: list[ClientLocationRead] = []

    model_config = {"from_attributes": True}



class AnafLookupResult(BaseModel):
    company: AnafCompanyData | None = None
    existing_client: ClientRead | None = None
