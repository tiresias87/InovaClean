from datetime import date

from sqlalchemy import Boolean, Date, Enum, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.common import TimestampMixin


class Vehicle(TimestampMixin, Base):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    license_plate: Mapped[str] = mapped_column(String(32), unique=True, nullable=False)
    brand: Mapped[str | None] = mapped_column(String(80))
    model: Mapped[str | None] = mapped_column(String(80))
    year: Mapped[int | None] = mapped_column(Integer)
    vin: Mapped[str | None] = mapped_column(String(80))
    current_km: Mapped[int] = mapped_column(Integer, default=0)
    itp_expiry_date: Mapped[date | None] = mapped_column(Date)
    insurance_expiry_date: Mapped[date | None] = mapped_column(Date)
    rovinieta_expiry_date: Mapped[date | None] = mapped_column(Date)
    service_expiry_date: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str | None] = mapped_column(Text)
    photo_url: Mapped[str | None] = mapped_column(Text)
    # Miniatura (aprox. 240 px) a pozei incarcate, folosita in lista flotei.
    photo_thumb: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(Enum("activ", "in_service", "inactiv", name="vehicle_status"), default="activ")

    reminders = relationship("VehicleReminder", back_populates="vehicle", cascade="all, delete-orphan")


class VehicleReminder(TimestampMixin, Base):
    __tablename__ = "vehicle_reminders"

    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id", ondelete="CASCADE"))
    type: Mapped[str] = mapped_column(Enum("itp", "asigurare", "rovinieta", "revizie", "alta", name="vehicle_reminder_type"))
    due_date: Mapped[date] = mapped_column(Date, nullable=False)
    notify_days_before: Mapped[int] = mapped_column(Integer, default=30)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    notes: Mapped[str | None] = mapped_column(Text)
    title: Mapped[str | None] = mapped_column(String(120))
    due_km: Mapped[int | None] = mapped_column(Integer)
    amount: Mapped[float | None] = mapped_column(Numeric(12, 2))
    repeat: Mapped[str | None] = mapped_column(String(20))

    vehicle = relationship("Vehicle", back_populates="reminders")

