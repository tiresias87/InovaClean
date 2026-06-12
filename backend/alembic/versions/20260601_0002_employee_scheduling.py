"""employee scheduling

Revision ID: 20260601_0002
Revises: 20260529_0001
Create Date: 2026-06-01
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20260601_0002"
down_revision = "20260529_0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'employee'")
    postgresql.ENUM("pending", "approved", "rejected", name="assignment_request_status").create(op.get_bind(), checkfirst=True)
    request_status = postgresql.ENUM("pending", "approved", "rejected", name="assignment_request_status", create_type=False)

    op.create_table(
        "service_job_assignments",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("service_job_id", sa.Integer(), sa.ForeignKey("service_jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("assigned_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.UniqueConstraint("service_job_id", "employee_id", name="uq_service_job_employee"),
    )
    op.create_index("ix_service_job_assignments_service_job_id", "service_job_assignments", ["service_job_id"])
    op.create_index("ix_service_job_assignments_employee_id", "service_job_assignments", ["employee_id"])

    op.create_table(
        "service_assignment_requests",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("service_job_id", sa.Integer(), sa.ForeignKey("service_jobs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("employee_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column("status", request_status, nullable=False),
        sa.Column("reviewed_by_id", sa.Integer(), sa.ForeignKey("users.id")),
        sa.Column("reviewed_at", sa.DateTime()),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.UniqueConstraint("service_job_id", "employee_id", name="uq_service_request_employee"),
    )
    op.create_index("ix_service_assignment_requests_service_job_id", "service_assignment_requests", ["service_job_id"])
    op.create_index("ix_service_assignment_requests_employee_id", "service_assignment_requests", ["employee_id"])


def downgrade() -> None:
    op.drop_table("service_assignment_requests")
    op.drop_table("service_job_assignments")
    postgresql.ENUM(name="assignment_request_status").drop(op.get_bind(), checkfirst=True)
