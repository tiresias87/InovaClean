"""Oferte cu stari si executare, poze vehicule, termene detaliate

Revision ID: 20261208_0003
Revises: 20260601_0002
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20261208_0003"
down_revision = "20260601_0002"
branch_labels = None
depends_on = None

QUOTE_STATUSES = ("ciorna", "trimisa", "acceptata", "respinsa", "programata")


def upgrade() -> None:
    postgresql.ENUM(*QUOTE_STATUSES, name="quote_status").create(op.get_bind(), checkfirst=True)
    op.add_column("quotes", sa.Column("status", postgresql.ENUM(*QUOTE_STATUSES, name="quote_status", create_type=False), nullable=False, server_default="ciorna"))
    op.add_column("quotes", sa.Column("number", sa.String(32)))
    op.add_column("quotes", sa.Column("valid_until", sa.Date()))
    op.add_column("quotes", sa.Column("notes", sa.Text()))
    op.add_column("quotes", sa.Column("service_job_id", sa.Integer(), sa.ForeignKey("service_jobs.id", ondelete="SET NULL")))
    op.add_column("vehicles", sa.Column("photo_url", sa.Text()))
    op.add_column("vehicle_reminders", sa.Column("title", sa.String(120)))
    op.add_column("vehicle_reminders", sa.Column("due_km", sa.Integer()))
    op.add_column("vehicle_reminders", sa.Column("amount", sa.Numeric(12, 2)))
    op.add_column("vehicle_reminders", sa.Column("repeat", sa.String(20)))


def downgrade() -> None:
    for column in ("repeat", "amount", "due_km", "title"):
        op.drop_column("vehicle_reminders", column)
    op.drop_column("vehicles", "photo_url")
    for column in ("service_job_id", "notes", "valid_until", "number", "status"):
        op.drop_column("quotes", column)
    postgresql.ENUM(name="quote_status").drop(op.get_bind(), checkfirst=True)
