"""initial schema

Revision ID: 20260529_0001
Revises:
Create Date: 2026-05-29
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "20260529_0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    user_role = postgresql.ENUM("admin", "manager", "agent", "team_lead", name="user_role", create_type=False)
    client_status = postgresql.ENUM("activ", "inactiv", name="client_status", create_type=False)
    opportunity_status = postgresql.ENUM("noua", "in_discutie", "ofertata", "castigata", "pierduta", name="opportunity_status", create_type=False)
    margin_status = postgresql.ENUM("verde", "galben", "rosu", name="margin_status", create_type=False)
    order_status = postgresql.ENUM("preluata", "in_pregatire", "in_livrare", "livrata", "facturata", name="order_status", create_type=False)
    service_status = postgresql.ENUM("planificata", "in_curs", "finalizata", "anulata", name="service_status", create_type=False)
    vehicle_status = postgresql.ENUM("activ", "in_service", "inactiv", name="vehicle_status", create_type=False)
    reminder_type = postgresql.ENUM("itp", "asigurare", "rovinieta", "revizie", "alta", name="vehicle_reminder_type", create_type=False)
    enum_specs = [
        ("user_role", ("admin", "manager", "agent", "team_lead")),
        ("client_status", ("activ", "inactiv")),
        ("opportunity_status", ("noua", "in_discutie", "ofertata", "castigata", "pierduta")),
        ("margin_status", ("verde", "galben", "rosu")),
        ("order_status", ("preluata", "in_pregatire", "in_livrare", "livrata", "facturata")),
        ("service_status", ("planificata", "in_curs", "finalizata", "anulata")),
        ("vehicle_status", ("activ", "in_service", "inactiv")),
        ("vehicle_reminder_type", ("itp", "asigurare", "rovinieta", "revizie", "alta")),
    ]
    for name, values in enum_specs:
        postgresql.ENUM(*values, name=name).create(op.get_bind(), checkfirst=True)

    def timestamps():
        return [sa.Column("created_at", sa.DateTime(), nullable=False), sa.Column("updated_at", sa.DateTime(), nullable=False)]
    op.create_table("users", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("full_name", sa.String(160), nullable=False), sa.Column("email", sa.String(255), nullable=False), sa.Column("hashed_password", sa.String(255), nullable=False), sa.Column("role", user_role, nullable=False), sa.Column("is_active", sa.Boolean(), nullable=False), *timestamps())
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table("clients", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("company_name", sa.String(255), nullable=False), sa.Column("cui", sa.String(64)), sa.Column("billing_address", sa.Text()), sa.Column("contact_person", sa.String(160)), sa.Column("phone", sa.String(64)), sa.Column("email", sa.String(255)), sa.Column("status", client_status, nullable=False), sa.Column("assigned_agent_id", sa.Integer(), sa.ForeignKey("users.id")), *timestamps())
    op.create_index("ix_clients_company_name", "clients", ["company_name"])
    op.create_table("client_locations", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("client_id", sa.Integer(), sa.ForeignKey("clients.id", ondelete="CASCADE"), nullable=False), sa.Column("name", sa.String(180), nullable=False), sa.Column("address", sa.Text(), nullable=False), sa.Column("city", sa.String(120)), sa.Column("county", sa.String(120)), sa.Column("notes", sa.Text()), sa.Column("is_primary", sa.Boolean(), nullable=False), *timestamps())
    op.create_table("opportunities", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("client_id", sa.Integer(), sa.ForeignKey("clients.id"), nullable=False), sa.Column("location_id", sa.Integer(), sa.ForeignKey("client_locations.id")), sa.Column("assigned_agent_id", sa.Integer(), sa.ForeignKey("users.id")), sa.Column("title", sa.String(255), nullable=False), sa.Column("description", sa.Text()), sa.Column("value_estimate", sa.Numeric(12, 2)), sa.Column("status", opportunity_status), sa.Column("next_follow_up_date", sa.Date()), *timestamps())
    op.create_table("quotes", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("client_id", sa.Integer(), sa.ForeignKey("clients.id"), nullable=False), sa.Column("location_id", sa.Integer(), sa.ForeignKey("client_locations.id")), sa.Column("opportunity_id", sa.Integer(), sa.ForeignKey("opportunities.id")), sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False), sa.Column("title", sa.String(255), nullable=False), sa.Column("service_type", sa.String(120)), sa.Column("quantity", sa.Numeric(12, 2)), sa.Column("benchmark_price_per_unit", sa.Numeric(12, 2)), sa.Column("benchmark_total", sa.Numeric(12, 2)), sa.Column("offer_without_vat", sa.Numeric(12, 2)), sa.Column("manual_offer_override", sa.Boolean()), sa.Column("vat_payer", sa.Boolean()), sa.Column("vat_rate", sa.Numeric(5, 2)), sa.Column("total_client", sa.Numeric(12, 2)), sa.Column("internal_cost", sa.Numeric(12, 2)), sa.Column("recommended_price", sa.Numeric(12, 2)), sa.Column("break_even_price", sa.Numeric(12, 2)), sa.Column("operational_profit", sa.Numeric(12, 2)), sa.Column("company_tax", sa.Numeric(12, 2)), sa.Column("net_profit", sa.Numeric(12, 2)), sa.Column("real_net_margin", sa.Numeric(8, 4)), sa.Column("cash_after_dividends", sa.Numeric(12, 2)), sa.Column("margin_status", margin_status), sa.Column("input_data", postgresql.JSONB()), sa.Column("result_data", postgresql.JSONB()), *timestamps())
    op.create_table("products", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("name", sa.String(220), nullable=False), sa.Column("code", sa.String(80), nullable=False), sa.Column("description", sa.Text()), sa.Column("standard_price", sa.Numeric(12, 2)), sa.Column("stock_quantity", sa.Numeric(12, 2)), sa.Column("unit", sa.String(32)), sa.Column("is_active", sa.Boolean()), *timestamps())
    op.create_index("ix_products_code", "products", ["code"], unique=True)
    op.create_table("orders", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("client_id", sa.Integer(), sa.ForeignKey("clients.id"), nullable=False), sa.Column("location_id", sa.Integer(), sa.ForeignKey("client_locations.id")), sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False), sa.Column("status", order_status), sa.Column("total_value", sa.Numeric(12, 2)), sa.Column("notes", sa.Text()), *timestamps())
    op.create_table("order_items", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("order_id", sa.Integer(), sa.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False), sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.id"), nullable=False), sa.Column("quantity", sa.Numeric(12, 2)), sa.Column("unit_price", sa.Numeric(12, 2)), sa.Column("line_total", sa.Numeric(12, 2)))
    op.create_table("teams", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("name", sa.String(160), nullable=False), sa.Column("description", sa.Text()), sa.Column("team_lead_id", sa.Integer(), sa.ForeignKey("users.id")), sa.Column("is_active", sa.Boolean()))
    op.create_table("service_jobs", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("client_id", sa.Integer(), sa.ForeignKey("clients.id"), nullable=False), sa.Column("location_id", sa.Integer(), sa.ForeignKey("client_locations.id")), sa.Column("assigned_team_id", sa.Integer(), sa.ForeignKey("teams.id")), sa.Column("created_by_id", sa.Integer(), sa.ForeignKey("users.id"), nullable=False), sa.Column("title", sa.String(255), nullable=False), sa.Column("service_type", sa.String(120)), sa.Column("scheduled_start", sa.DateTime(), nullable=False), sa.Column("scheduled_end", sa.DateTime(), nullable=False), sa.Column("status", service_status), sa.Column("notes", sa.Text()), sa.Column("instructions", sa.Text()), *timestamps())
    op.create_table("vehicles", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("name", sa.String(160), nullable=False), sa.Column("license_plate", sa.String(32), nullable=False), sa.Column("brand", sa.String(80)), sa.Column("model", sa.String(80)), sa.Column("year", sa.Integer()), sa.Column("vin", sa.String(80)), sa.Column("current_km", sa.Integer()), sa.Column("itp_expiry_date", sa.Date()), sa.Column("insurance_expiry_date", sa.Date()), sa.Column("rovinieta_expiry_date", sa.Date()), sa.Column("service_expiry_date", sa.Date()), sa.Column("notes", sa.Text()), sa.Column("status", vehicle_status), *timestamps())
    op.create_index("ix_vehicles_license_plate", "vehicles", ["license_plate"], unique=True)
    op.create_table("vehicle_reminders", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("vehicle_id", sa.Integer(), sa.ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False), sa.Column("type", reminder_type), sa.Column("due_date", sa.Date(), nullable=False), sa.Column("notify_days_before", sa.Integer()), sa.Column("is_completed", sa.Boolean()), sa.Column("notes", sa.Text()), *timestamps())
    op.create_table("pricing_settings", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("default_vat_rate", sa.Numeric(5, 2)), sa.Column("default_unexpected_risk_percent", sa.Numeric(5, 2)), sa.Column("default_revisit_dead_time_percent", sa.Numeric(5, 2)), sa.Column("default_admin_commission_percent", sa.Numeric(5, 2)), sa.Column("default_collection_risk_percent", sa.Numeric(5, 2)), sa.Column("default_micro_tax_percent", sa.Numeric(5, 2)), sa.Column("default_profit_tax_percent", sa.Numeric(5, 2)), sa.Column("default_dividend_tax_percent", sa.Numeric(5, 2)), sa.Column("default_target_margin_percent", sa.Numeric(5, 2)), *timestamps())
    op.create_table("activity_logs", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id")), sa.Column("action_type", sa.String(80), nullable=False), sa.Column("entity_type", sa.String(80), nullable=False), sa.Column("entity_id", sa.Integer()), sa.Column("description", sa.Text(), nullable=False), *timestamps())


def downgrade() -> None:
    for table in ["activity_logs", "pricing_settings", "vehicle_reminders", "vehicles", "service_jobs", "teams", "order_items", "orders", "products", "quotes", "opportunities", "client_locations", "clients", "users"]:
        op.drop_table(table)
    for enum_name in ["vehicle_reminder_type", "vehicle_status", "service_status", "order_status", "margin_status", "opportunity_status", "client_status", "user_role"]:
        sa.Enum(name=enum_name).drop(op.get_bind(), checkfirst=True)

