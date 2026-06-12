from decimal import Decimal

from pydantic import BaseModel


class DashboardSummary(BaseModel):
    total_clients: int
    active_opportunities: int
    orders_month: int
    revenue_month: Decimal
    services_today: int
    fleet_reminders: int
    activities: list[dict]
    sales_by_agent: list[dict]

