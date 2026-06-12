from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: Decimal
    unit_price: Decimal | None = None


class OrderItemRead(BaseModel):
    id: int
    product_id: int
    quantity: Decimal
    unit_price: Decimal
    line_total: Decimal

    model_config = {"from_attributes": True}


class OrderCreate(BaseModel):
    client_id: int
    location_id: int | None = None
    notes: str | None = None
    items: list[OrderItemCreate]


class OrderUpdate(BaseModel):
    status: str | None = None
    notes: str | None = None


class OrderRead(BaseModel):
    id: int
    client_id: int
    location_id: int | None
    created_by_id: int
    status: str
    total_value: Decimal
    notes: str | None
    items: list[OrderItemRead] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

