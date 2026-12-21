from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import can_view_all, require_roles
from app.core.scope import check_client_scope
from app.models.quote import Quote
from app.models.service_job import ServiceJob
from app.models.user import User
from app.schemas.quote import QuoteCalculationInput, QuoteCalculationResult, QuoteCreate, QuoteExecute, QuoteRead, QuoteStatusUpdate, QuoteUpdate
from app.services.activity_service import log_activity
from app.services.pricing_service import calculate_quote

router = APIRouter(prefix="/quotes", tags=["Oferte"])
ROLES = ("admin", "manager", "agent")


def scoped_quotes(db: Session, user: User):
    query = db.query(Quote).options(selectinload(Quote.client))
    return query if can_view_all(user) else query.filter(Quote.created_by_id == user.id)


def get_scoped_quote(db: Session, user: User, quote_id: int) -> Quote:
    quote = scoped_quotes(db, user).filter(Quote.id == quote_id).first()
    if not quote:
        raise HTTPException(status_code=404, detail="Oferta nu a fost găsită.")
    return quote


def apply_calculation(quote: Quote, calculation: QuoteCalculationInput) -> None:
    result = calculate_quote(calculation)
    quote.quantity = calculation.cantitate
    quote.benchmark_price_per_unit = calculation.pret_benchmark_per_unitate
    quote.benchmark_total = result.benchmark_total
    quote.offer_without_vat = result.offer_without_vat
    quote.manual_offer_override = calculation.manual_offer_override
    quote.vat_payer = calculation.platitor_tva
    quote.vat_rate = calculation.tva_percent
    quote.total_client = result.total_client
    quote.internal_cost = result.internal_cost
    quote.recommended_price = result.recommended_price
    quote.break_even_price = result.break_even_price
    quote.operational_profit = result.operational_profit
    quote.company_tax = result.company_tax
    quote.net_profit = result.net_profit
    quote.real_net_margin = result.real_net_margin
    quote.cash_after_dividends = result.cash_after_dividends
    quote.margin_status = result.margin_status
    quote.input_data = calculation.model_dump(mode="json")
    quote.result_data = result.model_dump(mode="json")


@router.post("/calculate", response_model=QuoteCalculationResult)
def calculate(payload: QuoteCalculationInput, _: User = Depends(require_roles(*ROLES))):
    return calculate_quote(payload)


@router.get("", response_model=list[QuoteRead])
def list_quotes(client_id: int | None = None, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    query = scoped_quotes(db, user)
    if client_id:
        query = query.filter(Quote.client_id == client_id)
    return query.order_by(Quote.created_at.desc()).all()


@router.post("", response_model=QuoteRead)
def create_quote(payload: QuoteCreate, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    check_client_scope(db, user, payload.client_id, payload.location_id, payload.opportunity_id)
    quote = Quote(
        client_id=payload.client_id,
        location_id=payload.location_id,
        opportunity_id=payload.opportunity_id,
        created_by_id=user.id,
        title=payload.title,
        service_type=payload.service_type,
        status="ciorna",
        valid_until=payload.valid_until or date.today() + timedelta(days=30),
        notes=payload.notes,
    )
    apply_calculation(quote, payload.calculation)
    db.add(quote)
    db.flush()
    quote.number = f"OF-{date.today().year}-{quote.id:04d}"
    log_activity(db, user, "created", "quote", quote.id, f"Ofertă salvată: {quote.title}")
    db.commit()
    db.refresh(quote)
    return quote


@router.get("/{quote_id}", response_model=QuoteRead)
def get_quote(quote_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    return get_scoped_quote(db, user, quote_id)


@router.put("/{quote_id}", response_model=QuoteRead)
def update_quote(quote_id: int, payload: QuoteUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    quote = get_scoped_quote(db, user, quote_id)
    if quote.status == "programata":
        raise HTTPException(status_code=409, detail="Oferta e deja programată ca lucrare și nu mai poate fi modificată.")
    data = payload.model_dump(exclude_unset=True, exclude={"calculation"})
    # Campurile obligatorii nu pot fi golite (altfel baza de date ar raspunde cu eroare de server).
    for required in ("client_id", "title"):
        if required in data and data[required] is None:
            data.pop(required)
    if "client_id" in data or "location_id" in data:
        new_client = data.get("client_id", quote.client_id)
        new_location = data.get("location_id", quote.location_id if new_client == quote.client_id else None)
        check_client_scope(db, user, new_client, new_location)
        if new_client != quote.client_id:
            if "location_id" not in data:
                data["location_id"] = None
            data["opportunity_id"] = None
    for key, value in data.items():
        setattr(quote, key, value)
    reopened = False
    if payload.calculation is not None:
        changed = payload.calculation.model_dump(mode="json") != quote.input_data
        apply_calculation(quote, payload.calculation)
        # O oferta deja trimisa sau acceptata, careia i se schimba pretul sau lucrarile,
        # revine la ciorna: clientul a vazut alt pret si trebuie sa primeasca oferta noua.
        if changed and quote.status in ("trimisa", "acceptata", "respinsa"):
            quote.status = "ciorna"
            reopened = True
    detail = " (revine la ciornă, calculul s-a schimbat)" if reopened else ""
    log_activity(db, user, "updated", "quote", quote.id, f"Ofertă modificată: {quote.title}{detail}")
    db.commit()
    db.refresh(quote)
    return quote


@router.put("/{quote_id}/status", response_model=QuoteRead)
def update_quote_status(quote_id: int, payload: QuoteStatusUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    quote = get_scoped_quote(db, user, quote_id)
    if payload.status == "programata":
        raise HTTPException(status_code=400, detail="Folosește „Execută oferta” ca să programezi lucrarea.")
    if quote.status == "programata":
        raise HTTPException(status_code=409, detail="Oferta e deja programată ca lucrare.")
    quote.status = payload.status
    log_activity(db, user, "status", "quote", quote.id, f"Ofertă {quote.number or quote.id}: {payload.status}")
    db.commit()
    db.refresh(quote)
    return quote


@router.post("/{quote_id}/execute", response_model=QuoteRead)
def execute_quote(quote_id: int, payload: QuoteExecute, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    get_scoped_quote(db, user, quote_id)
    # Oferta se blocheaza pe durata executiei: doua apasari simultane nu pot crea doua lucrari.
    # populate_existing: citim starea proaspătă din baza de date după ce obținem lacătul, nu copia din memorie.
    quote = db.query(Quote).filter(Quote.id == quote_id).with_for_update().populate_existing().one()
    if quote.status == "programata":
        raise HTTPException(status_code=409, detail="Oferta e deja programată ca lucrare.")
    if quote.status != "acceptata":
        raise HTTPException(status_code=409, detail="Doar o ofertă acceptată de client poate fi programată ca lucrare.")
    if payload.location_id is not None:
        check_client_scope(db, user, quote.client_id, payload.location_id)
    lines = quote.input_data.get("lucrari") or []
    lines_text = "\n".join(f"- {line.get('nume')}: {line.get('cantitate')} {line.get('unitate') or 'mp'}" for line in lines)
    job = ServiceJob(
        client_id=quote.client_id,
        location_id=payload.location_id or quote.location_id,
        created_by_id=user.id,
        title=quote.title,
        service_type=quote.service_type,
        scheduled_start=payload.scheduled_start,
        scheduled_end=payload.scheduled_end,
        status="planificata",
        notes=f"Din oferta {quote.number or quote.id}",
        instructions="\n".join(part for part in [lines_text, payload.instructions or ""] if part) or None,
    )
    db.add(job)
    db.flush()
    quote.service_job_id = job.id
    quote.status = "programata"
    log_activity(db, user, "executed", "quote", quote.id, f"Ofertă {quote.number or quote.id} programată ca lucrare")
    db.commit()
    db.refresh(quote)
    return quote


@router.delete("/{quote_id}")
def delete_quote(quote_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles(*ROLES))):
    quote = get_scoped_quote(db, user, quote_id)
    if quote.status == "programata":
        raise HTTPException(status_code=409, detail="Oferta e programată ca lucrare. Șterge întâi lucrarea din calendar.")
    # Un agent poate șterge doar ciornele și ofertele respinse; istoricul ofertelor trimise sau câștigate rămâne.
    if not can_view_all(user) and quote.status not in ("ciorna", "respinsa"):
        raise HTTPException(status_code=403, detail="Poți șterge doar ofertele în ciornă sau respinse. Pentru celelalte, cere unui administrator.")
    label = quote.number or str(quote.id)
    db.delete(quote)
    log_activity(db, user, "deleted", "quote", quote_id, f"Ofertă ștearsă: {label}")
    db.commit()
    return {"message": "Oferta a fost ștearsă."}
