from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class ProductBase(BaseModel):
    name: str
    code: str
    description: str | None = None
    standard_price: Decimal = Decimal("0")
    stock_quantity: Decimal = Decimal("0")
    unit: str = "buc"
    is_active: bool = True


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: str | None = None
    code: str | None = None
    description: str | None = None
    standard_price: Decimal | None = None
    stock_quantity: Decimal | None = None
    unit: str | None = None
    is_active: bool | None = None


class ProductRead(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

