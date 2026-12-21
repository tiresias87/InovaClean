from datetime import datetime
from decimal import Decimal

from typing import Literal

from pydantic import BaseModel, Field

OrderStatus = Literal["preluata", "in_pregatire", "in_livrare", "livrata", "facturata"]


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: Decimal = Field(gt=0, le=1_000_000)
    unit_price: Decimal | None = Field(default=None, ge=0, le=10_000_000)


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
    notes: str | None = Field(default=None, max_length=5000)
    items: list[OrderItemCreate] = Field(min_length=1, max_length=200)


class OrderUpdate(BaseModel):
    status: OrderStatus | None = None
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

