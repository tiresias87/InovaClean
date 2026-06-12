from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_roles
from app.models.user import User
from app.schemas.dashboard import DashboardSummary
from app.services.dashboard_service import manager_dashboard

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/manager", response_model=DashboardSummary)
def dashboard(db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "agent"))):
    return manager_dashboard(db, user)


@router.get("/agent-activity")
def agent_activity(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role not in {"admin", "agent"}:
        raise HTTPException(status_code=403, detail="Nu ai acces la dashboard")
    return manager_dashboard(db, user)["activities"]


@router.get("/sales-summary")
def sales_summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role not in {"admin", "agent"}:
        raise HTTPException(status_code=403, detail="Nu ai acces la dashboard")
    return manager_dashboard(db, user)["sales_by_agent"]
