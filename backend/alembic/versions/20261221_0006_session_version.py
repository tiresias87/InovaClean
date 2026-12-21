"""Sesiuni revocabile: versiunea sesiunii pe utilizator.

Revision ID: 20261221_0006
Revises: 20261221_0005
"""

import sqlalchemy as sa
from alembic import op

revision = "20261221_0006"
down_revision = "20261221_0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    columns = {column["name"] for column in sa.inspect(op.get_bind()).get_columns("users")}
    if "token_version" not in columns:
        op.add_column("users", sa.Column("token_version", sa.Integer(), server_default="0", nullable=False))


def downgrade() -> None:
    op.drop_column("users", "token_version")
