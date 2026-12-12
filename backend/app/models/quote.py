from datetime import date
from decimal import Decimal

from sqlalchemy import Boolean, Date, Enum, ForeignKey, JSON, Numeric, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.common import TimestampMixin


JsonType = JSONB().with_variant(JSON(), "sqlite")

QUOTE_STATUSES = ("ciorna", "trimisa", "acceptata", "respinsa", "programata")


class Quote(TimestampMixin, Base):
    __tablename__ = "quotes"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"), index=True)
    location_id: Mapped[int | None] = mapped_column(ForeignKey("client_locations.id"))
    opportunity_id: Mapped[int | None] = mapped_column(ForeignKey("opportunities.id"))
    created_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    service_type: Mapped[str | None] = mapped_column(String(120))
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    benchmark_price_per_unit: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    benchmark_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    offer_without_vat: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    manual_offer_override: Mapped[bool] = mapped_column(Boolean, default=False)
    vat_payer: Mapped[bool] = mapped_column(Boolean, default=True)
    vat_rate: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=21)
    total_client: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    internal_cost: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    recommended_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    break_even_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    operational_profit: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    company_tax: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    net_profit: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    real_net_margin: Mapped[Decimal] = mapped_column(Numeric(8, 4), default=0)
    cash_after_dividends: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    margin_status: Mapped[str] = mapped_column(Enum("verde", "galben", "rosu", name="margin_status"), default="galben")
    status: Mapped[str] = mapped_column(Enum(*QUOTE_STATUSES, name="quote_status"), default="ciorna", nullable=False)
    number: Mapped[str | None] = mapped_column(String(32))
    valid_until: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str | None] = mapped_column(Text)
    service_job_id: Mapped[int | None] = mapped_column(ForeignKey("service_jobs.id", ondelete="SET NULL"))
    input_data: Mapped[dict] = mapped_column(JsonType, default=dict)
    result_data: Mapped[dict] = mapped_column(JsonType, default=dict)

    client = relationship("Client", back_populates="quotes")
    location = relationship("ClientLocation")
    opportunity = relationship("Opportunity")
    created_by = relationship("User")
    service_job = relationship("ServiceJob")

    @property
    def client_name(self) -> str | None:
        return self.client.company_name if self.client else None

