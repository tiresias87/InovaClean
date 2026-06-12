from datetime import datetime

from sqlalchemy.orm import Session, joinedload

from app.models.service_job import ServiceJob, ServiceJobAssignment
from app.models.user import User


def intervals_overlap(start_a: datetime, end_a: datetime, start_b: datetime, end_b: datetime) -> bool:
    return start_a < end_b and start_b < end_a


def find_conflicting_assignment(db: Session, employee_id: int, job: ServiceJob) -> ServiceJobAssignment | None:
    return (
        db.query(ServiceJobAssignment)
        .options(joinedload(ServiceJobAssignment.service_job))
        .join(ServiceJob, ServiceJobAssignment.service_job_id == ServiceJob.id)
        .filter(
            ServiceJobAssignment.employee_id == employee_id,
            ServiceJobAssignment.service_job_id != job.id,
            ServiceJob.scheduled_start < job.scheduled_end,
            ServiceJob.scheduled_end > job.scheduled_start,
            ServiceJob.status != "anulata",
        )
        .first()
    )


def available_employees(db: Session, job: ServiceJob) -> list[User]:
    employees = db.query(User).filter(User.role == "employee", User.is_active.is_(True)).order_by(User.full_name).all()
    return [employee for employee in employees if not find_conflicting_assignment(db, employee.id, job)]

