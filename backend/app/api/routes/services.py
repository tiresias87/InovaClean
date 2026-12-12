from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.models.service_job import ServiceAssignmentRequest, ServiceJob, ServiceJobAssignment, Team
from app.models.client import Client
from app.models.user import User
from app.schemas.service_job import EmployeeSummary, ServiceAssignmentCreate, ServiceAssignmentRead, ServiceAssignmentRequestCreate, ServiceAssignmentRequestRead, ServiceAssignmentRequestReview, ServiceJobCreate, ServiceJobRead, ServiceJobUpdate, TeamRead
from app.services.activity_service import log_activity
from app.services.scheduling_service import available_employees, find_conflicting_assignment

router = APIRouter(prefix="/services", tags=["Servicii"])


def scoped_services(db: Session, user: User):
    query = db.query(ServiceJob).options(selectinload(ServiceJob.employee_assignments).joinedload(ServiceJobAssignment.employee))
    if can_view_all(user):
        return query
    if user.role == "employee":
        return query.join(ServiceJobAssignment, ServiceJobAssignment.service_job_id == ServiceJob.id).filter(ServiceJobAssignment.employee_id == user.id)
    if user.role == "team_lead":
        return query.join(Team, ServiceJob.assigned_team_id == Team.id).filter(Team.team_lead_id == user.id)
    return query.filter(ServiceJob.created_by_id == user.id)


@router.get("", response_model=list[ServiceJobRead])
def list_services(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return scoped_services(db, user).order_by(ServiceJob.scheduled_start.asc()).all()


@router.get("/teams", response_model=list[TeamRead])
def list_teams(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Team).filter(Team.is_active.is_(True)).all()


@router.get("/planning-clients")
def list_planning_clients(db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "manager"))):
    return [{"id": client.id, "company_name": client.company_name} for client in db.query(Client).filter(Client.status == "activ").order_by(Client.company_name).all()]


@router.post("", response_model=ServiceJobRead)
def create_service(payload: ServiceJobCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role not in {"admin", "manager"}:
        raise HTTPException(status_code=403, detail="Doar adminul si managerul pot planifica lucrari")
    job = ServiceJob(**payload.model_dump(), created_by_id=user.id)
    db.add(job)
    db.flush()
    log_activity(db, user, "created", "service", job.id, f"Serviciu planificat: {job.title}")
    db.commit()
    db.refresh(job)
    return job


@router.get("/available", response_model=list[ServiceJobRead])
def list_available_services(db: Session = Depends(get_db), user: User = Depends(require_roles("employee"))):
    assigned_ids = db.query(ServiceJobAssignment.service_job_id).filter(ServiceJobAssignment.employee_id == user.id)
    return (
        db.query(ServiceJob)
        .options(selectinload(ServiceJob.employee_assignments).joinedload(ServiceJobAssignment.employee))
        .filter(ServiceJob.scheduled_start >= datetime.now(), ServiceJob.status == "planificata", ~ServiceJob.id.in_(assigned_ids))
        .order_by(ServiceJob.scheduled_start)
        .all()
    )


@router.get("/requests", response_model=list[ServiceAssignmentRequestRead])
def list_assignment_requests(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = db.query(ServiceAssignmentRequest).options(joinedload(ServiceAssignmentRequest.employee))
    if user.role == "employee":
        query = query.filter(ServiceAssignmentRequest.employee_id == user.id)
    elif user.role not in {"admin", "manager"}:
        raise HTTPException(status_code=403, detail="Nu ai acces la cererile de asignare")
    return query.order_by(ServiceAssignmentRequest.created_at.desc()).all()


@router.get("/{service_id}/available-employees", response_model=list[EmployeeSummary])
def list_available_employees(service_id: int, db: Session = Depends(get_db), _: User = Depends(require_roles("admin", "manager"))):
    job = db.get(ServiceJob, service_id)
    if not job:
        raise HTTPException(status_code=404, detail="Serviciu negasit")
    return available_employees(db, job)


def assign_employee(db: Session, job: ServiceJob, employee_id: int, assigned_by: User) -> ServiceJobAssignment:
    employee = db.get(User, employee_id)
    if not employee or employee.role != "employee" or not employee.is_active:
        raise HTTPException(status_code=400, detail="Angajat invalid sau inactiv")
    existing = db.query(ServiceJobAssignment).filter_by(service_job_id=job.id, employee_id=employee_id).first()
    if existing:
        return existing
    conflict = find_conflicting_assignment(db, employee_id, job)
    if conflict:
        other = conflict.service_job
        raise HTTPException(status_code=409, detail=f"Angajat indisponibil: conflict cu '{other.title}' ({other.scheduled_start.isoformat()} - {other.scheduled_end.isoformat()})")
    assignment = ServiceJobAssignment(service_job_id=job.id, employee_id=employee_id, assigned_by_id=assigned_by.id)
    db.add(assignment)
    db.flush()
    log_activity(db, assigned_by, "assigned", "service", job.id, f"{employee.full_name} asignat la {job.title}")
    return assignment


@router.post("/{service_id}/assignments", response_model=ServiceAssignmentRead)
def create_assignment(service_id: int, payload: ServiceAssignmentCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager"))):
    job = db.get(ServiceJob, service_id)
    if not job:
        raise HTTPException(status_code=404, detail="Serviciu negasit")
    assignment = assign_employee(db, job, payload.employee_id, user)
    db.commit()
    db.refresh(assignment)
    return assignment


@router.delete("/{service_id}/assignments/{employee_id}")
def remove_assignment(service_id: int, employee_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager"))):
    assignment = db.query(ServiceJobAssignment).filter_by(service_job_id=service_id, employee_id=employee_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Asignare negasita")
    db.delete(assignment)
    log_activity(db, user, "unassigned", "service", service_id, f"Angajat eliminat din lucrarea #{service_id}")
    db.commit()
    return {"message": "Asignare eliminata"}


@router.post("/{service_id}/requests", response_model=ServiceAssignmentRequestRead)
def request_assignment(service_id: int, payload: ServiceAssignmentRequestCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("employee"))):
    if not payload.reason.strip():
        raise HTTPException(status_code=400, detail="Motivul solicitarii este obligatoriu")
    job = db.get(ServiceJob, service_id)
    if not job or job.scheduled_start < datetime.now():
        raise HTTPException(status_code=404, detail="Lucrare viitoare negasita")
    request = db.query(ServiceAssignmentRequest).filter_by(service_job_id=service_id, employee_id=user.id).first()
    if request:
        if request.status == "pending":
            raise HTTPException(status_code=409, detail="Ai deja o solicitare in asteptare pentru aceasta lucrare")
        request.reason = payload.reason.strip()
        request.status = "pending"
        request.reviewed_by_id = None
        request.reviewed_at = None
    else:
        request = ServiceAssignmentRequest(service_job_id=service_id, employee_id=user.id, reason=payload.reason.strip())
        db.add(request)
    db.flush()
    log_activity(db, user, "requested", "service", service_id, f"Solicitare asignare: {job.title}")
    db.commit()
    db.refresh(request)
    return request


@router.put("/requests/{request_id}", response_model=ServiceAssignmentRequestRead)
def review_assignment_request(request_id: int, payload: ServiceAssignmentRequestReview, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager"))):
    if payload.status not in {"approved", "rejected"}:
        raise HTTPException(status_code=400, detail="Status aprobare invalid")
    request = db.query(ServiceAssignmentRequest).options(joinedload(ServiceAssignmentRequest.employee)).filter_by(id=request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Solicitare negasita")
    if payload.status == "approved":
        assign_employee(db, request.service_job, request.employee_id, user)
    request.status = payload.status
    request.reviewed_by_id = user.id
    request.reviewed_at = datetime.utcnow()
    log_activity(db, user, "reviewed", "service_request", request.id, f"Solicitare {payload.status}: {request.employee.full_name}")
    db.commit()
    db.refresh(request)
    return request


@router.put("/{service_id}/status", response_model=ServiceJobRead)
def update_service_status(service_id: int, payload: ServiceJobUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == "employee":
        raise HTTPException(status_code=403, detail="Angajatii nu pot modifica lucrarile")
    job = scoped_services(db, user).filter(ServiceJob.id == service_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Serviciu negasit")
    data = payload.model_dump(exclude_unset=True)
    if user.role == "team_lead":
        data = {key: value for key, value in data.items() if key == "status"}
    for key, value in data.items():
        setattr(job, key, value)
    if payload.status:
        log_activity(db, user, "status_changed", "service", job.id, f"Status serviciu: {job.status}")
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{service_id}")
def delete_service(service_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager"))):
    """Șterge o lucrare. Dacă provenea dintr-o ofertă, oferta revine la „Acceptată”, ca să poată fi reprogramată."""
    from app.models.quote import Quote

    job = scoped_services(db, user).filter(ServiceJob.id == service_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Lucrarea nu a fost găsită.")
    for quote in db.query(Quote).filter(Quote.service_job_id == service_id).all():
        quote.service_job_id = None
        quote.status = "acceptata"
    title = job.title
    db.delete(job)
    log_activity(db, user, "deleted", "service", service_id, f"Lucrare ștearsă: {title}")
    db.commit()
    return {"message": "Lucrarea a fost ștearsă."}
