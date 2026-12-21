from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.common import TimestampMixin

ROLES = ("admin", "manager", "agent", "team_lead", "employee")


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(160), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(Enum(*ROLES, name="user_role"), nullable=False, default="agent")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    # Protectie la ghicirea parolei: dupa prea multe incercari gresite contul e blocat temporar.
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime)
    # Crește la schimbarea parolei, a rolului sau la dezactivare: toate sesiunile vechi devin invalide.
    token_version: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)

    assigned_clients = relationship("Client", back_populates="assigned_agent", foreign_keys="Client.assigned_agent_id")
