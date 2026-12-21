from datetime import date, datetime, timedelta
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models import Client, ClientLocation, Opportunity, Order, OrderItem, PricingSettings, Product, ServiceJob, Team, User, Vehicle, VehicleReminder
from app.services.activity_service import log_activity


def upsert_user(db: Session, email: str, full_name: str, role: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if user:
        return user
    user = User(email=email, full_name=full_name, role=role, hashed_password=get_password_hash(password), is_active=True)
    db.add(user)
    db.flush()
    return user


def ensure_local_database() -> None:
    """Datele demo au parole publice (Admin123! etc.): nu au voie să ajungă în baza de date reală."""
    import os
    from sqlalchemy.engine import make_url

    from app.core.config import settings

    host = make_url(settings.database_url).host or ""
    if host not in {"localhost", "127.0.0.1", "db", "postgres", ""} and os.environ.get("ALLOW_DEMO_SEED") != "da":
        raise SystemExit(
            f"Refuz să încarc datele demo în baza de date de pe {host}. "
            "Seed-ul este doar pentru instalarea locală (Docker). Dacă știi exact ce faci, setează ALLOW_DEMO_SEED=da."
        )


def seed() -> None:
    ensure_local_database()
    db = SessionLocal()
    try:
        admin = upsert_user(db, "admin@inovaclean.ro", "Admin InovaClean", "admin", "Admin123!")
        manager = upsert_user(db, "manager@inovaclean.ro", "Manager Operational", "manager", "Manager123!")
        agent = upsert_user(db, "agent@inovaclean.ro", "Agent Vanzari", "agent", "Agent123!")
        lead = upsert_user(db, "lead@inovaclean.ro", "Coordonator Echipa", "team_lead", "Lead123!")
        employee = upsert_user(db, "angajat@inovaclean.ro", "Angajat Demo", "employee", "Angajat123!")
        employee_two = upsert_user(db, "angajat2@inovaclean.ro", "Angajat Disponibil", "employee", "Angajat123!")

        if not db.query(PricingSettings).first():
            db.add(PricingSettings())

        if db.query(Product).count() == 0:
            products = [
                Product(name="Detergent profesional pardoseli", code="DET-PAR-5L", standard_price=Decimal("85"), stock_quantity=Decimal("42"), unit="bidon"),
                Product(name="Lavete microfibra premium", code="LAV-MIC-10", standard_price=Decimal("39"), stock_quantity=Decimal("120"), unit="set"),
                Product(name="Solutie geamuri concentrata", code="GEO-CON-1L", standard_price=Decimal("28"), stock_quantity=Decimal("75"), unit="sticla"),
            ]
            db.add_all(products)

        if db.query(Client).count() == 0:
            client = Client(company_name="Nova Office SRL", cui="RO12345678", billing_address="Bucuresti, Str. Energiei 12", contact_person="Andrei Pop", phone="0722000000", email="contact@novaoffice.ro", assigned_agent_id=agent.id)
            client.locations = [ClientLocation(name="Sediu central", address="Str. Energiei 12", city="Bucuresti", county="Bucuresti", is_primary=True)]
            db.add(client)
            db.flush()
            opportunity = Opportunity(client_id=client.id, location_id=client.locations[0].id, assigned_agent_id=agent.id, title="Abonament curatenie birouri", value_estimate=Decimal("8500"), status="in_discutie", next_follow_up_date=date.today() + timedelta(days=3))
            db.add(opportunity)
            db.flush()
            first_product = db.query(Product).first()
            order = Order(client_id=client.id, location_id=client.locations[0].id, created_by_id=agent.id, status="preluata", notes="Comanda initiala")
            order.items = [OrderItem(product_id=first_product.id, quantity=Decimal("2"), unit_price=first_product.standard_price, line_total=first_product.standard_price * 2)]
            order.total_value = first_product.standard_price * 2
            db.add(order)
            team = Team(name="Echipa Nord", description="Interventii birouri si spatii comerciale", team_lead_id=lead.id)
            db.add(team)
            db.flush()
            db.add(ServiceJob(client_id=client.id, location_id=client.locations[0].id, assigned_team_id=team.id, created_by_id=manager.id, title="Curatenie generala birouri", service_type="curatenie_generala", scheduled_start=datetime.now() + timedelta(days=1, hours=2), scheduled_end=datetime.now() + timedelta(days=1, hours=6), notes="Acces pe la receptie", instructions="Atentie la sala de servere"))
            log_activity(db, agent, "created", "client", client.id, "Date demo: client Nova Office creat")

        if db.query(Vehicle).count() == 0:
            vehicle = Vehicle(name="Duba interventii 1", license_plate="B-101-INV", brand="Ford", model="Transit", year=2022, current_km=68400, itp_expiry_date=date.today() + timedelta(days=20), insurance_expiry_date=date.today() + timedelta(days=45), rovinieta_expiry_date=date.today() + timedelta(days=6), service_expiry_date=date.today() + timedelta(days=90), status="activ")
            db.add(vehicle)
            db.flush()
            db.add_all([
                VehicleReminder(vehicle_id=vehicle.id, type="itp", due_date=vehicle.itp_expiry_date, notes="Verificare ITP"),
                VehicleReminder(vehicle_id=vehicle.id, type="rovinieta", due_date=vehicle.rovinieta_expiry_date, notes="Reinnoire rovinieta"),
            ])

        db.commit()
        print("Seed finalizat. Conturi demo create.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
