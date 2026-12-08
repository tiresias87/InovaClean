from decimal import Decimal

from sqlalchemy import Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.common import TimestampMixin


class PricingSettings(TimestampMixin, Base):
    __tablename__ = "pricing_settings"

    id: Mapped[int] = mapped_column(primary_key=True)
    default_vat_rate: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=21)
    default_unexpected_risk_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=12)
    default_revisit_dead_time_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=5)
    default_admin_commission_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=3)
    default_collection_risk_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=2)
    default_micro_tax_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=1)
    default_profit_tax_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=16)
    default_dividend_tax_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=16)
    default_target_margin_percent: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=25)

