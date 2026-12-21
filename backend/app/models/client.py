from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, JSON, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.common import TimestampMixin


class Client(TimestampMixin, Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    company_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    cui: Mapped[str | None] = mapped_column(String(64), index=True)
    billing_address: Mapped[str | None] = mapped_column(Text)
    contact_person: Mapped[str | None] = mapped_column(String(160))
    phone: Mapped[str | None] = mapped_column(String(64))
    email: Mapped[str | None] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(Enum("activ", "inactiv", name="client_status"), default="activ", nullable=False)
    anaf_data: Mapped[dict | None] = mapped_column(JSONB(none_as_null=True).with_variant(JSON(none_as_null=True), "sqlite"), nullable=True)
    assigned_agent_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))

    assigned_agent = relationship("User", back_populates="assigned_clients", foreign_keys=[assigned_agent_id])
    locations = relationship("ClientLocation", back_populates="client", cascade="all, delete-orphan")
    opportunities = relationship("Opportunity", back_populates="client")
    quotes = relationship("Quote", back_populates="client")
    orders = relationship("Order", back_populates="client")
    service_jobs = relationship("ServiceJob", back_populates="client")


class ClientLocation(TimestampMixin, Base):
    __tablename__ = "client_locations"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(180), nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    city: Mapped[str | None] = mapped_column(String(120))
    county: Mapped[str | None] = mapped_column(String(120))
    notes: Mapped[str | None] = mapped_column(Text)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    client = relationship("Client", back_populates="locations")



class AnafLookupRate(Base):
    __tablename__ = "anaf_lookup_rate"

    id: Mapped[int] = mapped_column(primary_key=True)
    last_requested_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
