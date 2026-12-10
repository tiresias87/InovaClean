"""Securitate: cheie de sesiune generata automat, blocare dupa parole gresite, miniaturi poze flota.

Revision ID: 20261210_0004
Revises: 20261208_0003
"""

import sqlalchemy as sa
from alembic import op

revision = "20261210_0004"
down_revision = "20261208_0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    inspector = sa.inspect(op.get_bind())
    # Tabela poate fi deja creata automat de aplicatie la prima autentificare.
    if not inspector.has_table("app_secrets"):
        op.create_table(
            "app_secrets",
            sa.Column("name", sa.String(length=60), primary_key=True),
            sa.Column("value", sa.Text(), nullable=False),
        )
    user_columns = {column["name"] for column in inspector.get_columns("users")}
    if "failed_login_count" not in user_columns:
        op.add_column("users", sa.Column("failed_login_count", sa.Integer(), server_default="0", nullable=False))
    if "locked_until" not in user_columns:
        op.add_column("users", sa.Column("locked_until", sa.DateTime(), nullable=True))
    vehicle_columns = {column["name"] for column in inspector.get_columns("vehicles")}
    if "photo_thumb" not in vehicle_columns:
        op.add_column("vehicles", sa.Column("photo_thumb", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("vehicles", "photo_thumb")
    op.drop_column("users", "locked_until")
    op.drop_column("users", "failed_login_count")
    op.drop_table("app_secrets")
