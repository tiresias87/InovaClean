from datetime import datetime

from typing import Literal

from pydantic import BaseModel, EmailStr, Field

Role = Literal["admin", "manager", "agent", "team_lead", "employee"]


class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    role: Role = "agent"
    is_active: bool = True


class UserCreate(UserBase):
    password: str = Field(min_length=10, max_length=72)


class UserUpdate(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None
    role: Role | None = None
    is_active: bool | None = None
    password: str | None = Field(default=None, min_length=10, max_length=72)


class UserRead(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

