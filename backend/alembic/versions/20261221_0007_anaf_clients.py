"""Date publice ANAF pentru clienți și limitarea interogărilor.

Revision ID: 20261221_0007
Revises: 20261221_0006
"""
import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "20261221_0007"
down_revision = "20261221_0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    inspector = sa.inspect(op.get_bind())
    if "anaf_data" not in {column["name"] for column in inspector.get_columns("clients")}:
        op.add_column("clients", sa.Column("anaf_data", JSONB(none_as_null=True).with_variant(sa.JSON(none_as_null=True), "sqlite"), nullable=True))
    if "anaf_lookup_rate" not in inspector.get_table_names():
        op.create_table("anaf_lookup_rate", sa.Column("id", sa.Integer(), primary_key=True),
                        sa.Column("last_requested_at", sa.DateTime(timezone=True), nullable=False))


def downgrade() -> None:
    op.drop_table("anaf_lookup_rate")
    op.drop_column("clients", "anaf_data")
