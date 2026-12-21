from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.deps import can_view_all, get_current_user, require_roles
from app.core.scope import check_client_scope
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.user import User
from app.schemas.order import OrderCreate, OrderRead, OrderUpdate
from app.services.activity_service import log_activity

router = APIRouter(prefix="/orders", tags=["Comenzi"])


def scoped_orders(db: Session, user: User):
    query = db.query(Order).options(selectinload(Order.items))
    return query if can_view_all(user) else query.filter(Order.created_by_id == user.id)


@router.get("", response_model=list[OrderRead])
def list_orders(db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    return scoped_orders(db, user).order_by(Order.created_at.desc()).all()


@router.post("", response_model=OrderRead)
def create_order(payload: OrderCreate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    check_client_scope(db, user, payload.client_id, payload.location_id)
    order = Order(client_id=payload.client_id, location_id=payload.location_id, created_by_id=user.id, notes=payload.notes)
    total = 0
    for item in payload.items:
        product = db.get(Product, item.product_id)
        if not product:
            raise HTTPException(status_code=400, detail=f"Produs invalid: {item.product_id}")
        # Doar administratorul sau managerul pot schimba pretul standard al produsului.
        price = item.unit_price if item.unit_price is not None and can_view_all(user) else product.standard_price
        line = item.quantity * price
        total += line
        order.items.append(OrderItem(product_id=item.product_id, quantity=item.quantity, unit_price=price, line_total=line))
    order.total_value = total
    db.add(order)
    db.flush()
    log_activity(db, user, "created", "order", order.id, f"Comanda creata #{order.id}")
    db.commit()
    db.refresh(order)
    return order


@router.put("/{order_id}/status", response_model=OrderRead)
def update_order_status(order_id: int, payload: OrderUpdate, db: Session = Depends(get_db), user: User = Depends(require_roles("admin", "manager", "agent"))):
    order = scoped_orders(db, user).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Comanda negasita")
    if payload.status:
        order.status = payload.status
        log_activity(db, user, "status_changed", "order", order.id, f"Status comanda #{order.id}: {order.status}")
    if payload.notes is not None:
        order.notes = payload.notes
    db.commit()
    db.refresh(order)
    return order
