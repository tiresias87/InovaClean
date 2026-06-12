from datetime import date, datetime, time, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.deps import can_view_all
from app.models import ActivityLog, Client, Opportunity, Order, ServiceJob, User, VehicleReminder


def manager_dashboard(db: Session, user: User) -> dict:
    today_start = datetime.combine(date.today(), time.min)
    today_end = today_start + timedelta(days=1)
    month_start = date.today().replace(day=1)
    query_clients = db.query(Client)
    query_opps = db.query(Opportunity)
    query_orders = db.query(Order)
    query_services = db.query(ServiceJob)
    if not can_view_all(user):
        query_clients = query_clients.filter(Client.assigned_agent_id == user.id)
        query_opps = query_opps.filter(Opportunity.assigned_agent_id == user.id)
        query_orders = query_orders.filter(Order.created_by_id == user.id)
        query_services = query_services.filter(ServiceJob.created_by_id == user.id)

    sales_by_agent = (
        db.query(User.full_name, func.coalesce(func.sum(Order.total_value), 0))
        .join(Order, Order.created_by_id == User.id, isouter=True)
        .group_by(User.id)
        .all()
    )
    return {
        "total_clients": query_clients.count(),
        "active_opportunities": query_opps.filter(Opportunity.status.in_(["noua", "in_discutie", "ofertata"])).count(),
        "orders_month": query_orders.filter(Order.created_at >= month_start).count(),
        "revenue_month": query_orders.filter(Order.created_at >= month_start).with_entities(func.coalesce(func.sum(Order.total_value), 0)).scalar() or 0,
        "services_today": query_services.filter(ServiceJob.scheduled_start >= today_start, ServiceJob.scheduled_start < today_end).count(),
        "fleet_reminders": db.query(VehicleReminder).filter(VehicleReminder.is_completed.is_(False), VehicleReminder.due_date <= date.today() + timedelta(days=30)).count(),
        "activities": [
            {"user": a.user.full_name if a.user else "Sistem", "description": a.description, "created_at": a.created_at.isoformat(), "action_type": a.action_type}
            for a in db.query(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(12).all()
        ],
        "sales_by_agent": [{"agent": name, "total": total} for name, total in sales_by_agent],
    }

