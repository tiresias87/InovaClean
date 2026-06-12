from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class PricingSettingsUpdate(BaseModel):
    default_vat_rate: Decimal | None = None
    default_unexpected_risk_percent: Decimal | None = None
    default_revisit_dead_time_percent: Decimal | None = None
    default_admin_commission_percent: Decimal | None = None
    default_collection_risk_percent: Decimal | None = None
    default_micro_tax_percent: Decimal | None = None
    default_profit_tax_percent: Decimal | None = None
    default_dividend_tax_percent: Decimal | None = None
    default_target_margin_percent: Decimal | None = None


class PricingSettingsRead(PricingSettingsUpdate):
    id: int
    default_vat_rate: Decimal
    default_unexpected_risk_percent: Decimal
    default_revisit_dead_time_percent: Decimal
    default_admin_commission_percent: Decimal
    default_collection_risk_percent: Decimal
    default_micro_tax_percent: Decimal
    default_profit_tax_percent: Decimal
    default_dividend_tax_percent: Decimal
    default_target_margin_percent: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

