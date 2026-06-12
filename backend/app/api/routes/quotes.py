from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.models.quote import Quote
from app.models.user import User
from app.schemas.quote import QuoteCalculationInput, QuoteCalculationResult, QuoteCreate, QuoteRead
from app.services.activity_service import log_activity
from app.services.pricing_service import calculate_quote

router = APIRouter(prefix="/quotes", tags=["Oferte"])


@router.post("/calculate", response_model=QuoteCalculationResult)
def calculate(payload: QuoteCalculationInput, _: User = Depends(require_roles("admin", "manager", "agent"))):
    return calculate_quote(payload)


@router.get("", response_model=list[QuoteRead])
def list_quotes(db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    query = db.query(Quote)
    if not can_view_all(user):
        query = query.filter(Quote.created_by_id == user.id)
    return query.order_by(Quote.created_at.desc()).all()


@router.post("", response_model=QuoteRead)
def create_quote(payload: QuoteCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    result = calculate_quote(payload.calculation)
    quote = Quote(
        client_id=payload.client_id,
        location_id=payload.location_id,
        opportunity_id=payload.opportunity_id,
        created_by_id=user.id,
        title=payload.title,
        service_type=payload.service_type,
        quantity=payload.calculation.cantitate,
        benchmark_price_per_unit=payload.calculation.pret_benchmark_per_unitate,
        benchmark_total=result.benchmark_total,
        offer_without_vat=result.offer_without_vat,
        manual_offer_override=payload.calculation.manual_offer_override,
        vat_payer=payload.calculation.platitor_tva,
        vat_rate=payload.calculation.tva_percent,
        total_client=result.total_client,
        internal_cost=result.internal_cost,
        recommended_price=result.recommended_price,
        break_even_price=result.break_even_price,
        operational_profit=result.operational_profit,
        company_tax=result.company_tax,
        net_profit=result.net_profit,
        real_net_margin=result.real_net_margin,
        cash_after_dividends=result.cash_after_dividends,
        margin_status=result.margin_status,
        input_data=payload.calculation.model_dump(mode="json"),
        result_data=result.model_dump(mode="json"),
    )
    db.add(quote)
    db.flush()
    log_activity(db, user, "created", "quote", quote.id, f"Oferta salvata: {quote.title}")
    db.commit()
    db.refresh(quote)
    return quote


@router.get("/{quote_id}", response_model=QuoteRead)
def get_quote(quote_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    query = db.query(Quote).filter(Quote.id == quote_id)
    if not can_view_all(user):
        query = query.filter(Quote.created_by_id == user.id)
    quote = query.first()
    if not quote:
        raise HTTPException(status_code=404, detail="Oferta negasita")
    return quote
