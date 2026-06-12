from datetime import datetime

from pydantic import BaseModel


class TeamRead(BaseModel):
    id: int
    name: str
    description: str | None = None
    team_lead_id: int | None = None
    is_active: bool

    model_config = {"from_attributes": True}


class EmployeeSummary(BaseModel):
    id: int
    full_name: str
    email: str

    model_config = {"from_attributes": True}


class ServiceAssignmentRead(BaseModel):
    id: int
    employee_id: int
    assigned_by_id: int
    employee: EmployeeSummary

    model_config = {"from_attributes": True}


class ServiceAssignmentCreate(BaseModel):
    employee_id: int


class ServiceAssignmentRequestCreate(BaseModel):
    reason: str


class ServiceAssignmentRequestRead(BaseModel):
    id: int
    service_job_id: int
    employee_id: int
    reason: str
    status: str
    reviewed_by_id: int | None = None
    reviewed_at: datetime | None = None
    employee: EmployeeSummary

    model_config = {"from_attributes": True}


class ServiceAssignmentRequestReview(BaseModel):
    status: str


class ServiceJobCreate(BaseModel):
    client_id: int
    location_id: int | None = None
    assigned_team_id: int | None = None
    title: str
    service_type: str | None = None
    scheduled_start: datetime
    scheduled_end: datetime
    notes: str | None = None
    instructions: str | None = None


class ServiceJobUpdate(BaseModel):
    assigned_team_id: int | None = None
    title: str | None = None
    service_type: str | None = None
    scheduled_start: datetime | None = None
    scheduled_end: datetime | None = None
    status: str | None = None
    notes: str | None = None
    instructions: str | None = None


class ServiceJobRead(BaseModel):
    id: int
    client_id: int
    location_id: int | None
    assigned_team_id: int | None
    created_by_id: int
    title: str
    service_type: str | None
    scheduled_start: datetime
    scheduled_end: datetime
    status: str
    notes: str | None
    instructions: str | None
    created_at: datetime
    updated_at: datetime
    employee_assignments: list[ServiceAssignmentRead] = []

    model_config = {"from_attributes": True}
