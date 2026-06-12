from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.common import TimestampMixin


class Team(Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    team_lead_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    team_lead = relationship("User")


class ServiceJob(TimestampMixin, Base):
    __tablename__ = "service_jobs"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id"), index=True)
    location_id: Mapped[int | None] = mapped_column(ForeignKey("client_locations.id"))
    assigned_team_id: Mapped[int | None] = mapped_column(ForeignKey("teams.id"))
    created_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    service_type: Mapped[str | None] = mapped_column(String(120))
    scheduled_start: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    scheduled_end: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    status: Mapped[str] = mapped_column(Enum("planificata", "in_curs", "finalizata", "anulata", name="service_status"), default="planificata")
    notes: Mapped[str | None] = mapped_column(Text)
    instructions: Mapped[str | None] = mapped_column(Text)

    client = relationship("Client", back_populates="service_jobs")
    location = relationship("ClientLocation")
    assigned_team = relationship("Team")
    created_by = relationship("User")
    employee_assignments = relationship("ServiceJobAssignment", back_populates="service_job", cascade="all, delete-orphan")
    assignment_requests = relationship("ServiceAssignmentRequest", back_populates="service_job", cascade="all, delete-orphan")


class ServiceJobAssignment(TimestampMixin, Base):
    __tablename__ = "service_job_assignments"
    __table_args__ = (UniqueConstraint("service_job_id", "employee_id", name="uq_service_job_employee"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    service_job_id: Mapped[int] = mapped_column(ForeignKey("service_jobs.id", ondelete="CASCADE"), index=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    assigned_by_id: Mapped[int] = mapped_column(ForeignKey("users.id"))

    service_job = relationship("ServiceJob", back_populates="employee_assignments")
    employee = relationship("User", foreign_keys=[employee_id])
    assigned_by = relationship("User", foreign_keys=[assigned_by_id])


class ServiceAssignmentRequest(TimestampMixin, Base):
    __tablename__ = "service_assignment_requests"
    __table_args__ = (UniqueConstraint("service_job_id", "employee_id", name="uq_service_request_employee"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    service_job_id: Mapped[int] = mapped_column(ForeignKey("service_jobs.id", ondelete="CASCADE"), index=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(Enum("pending", "approved", "rejected", name="assignment_request_status"), default="pending", nullable=False)
    reviewed_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime)

    service_job = relationship("ServiceJob", back_populates="assignment_requests")
    employee = relationship("User", foreign_keys=[employee_id])
    reviewed_by = relationship("User", foreign_keys=[reviewed_by_id])
