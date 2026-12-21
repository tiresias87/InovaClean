from types import SimpleNamespace

import httpx
import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, select, text
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.api.routes import clients
from app.core.database import Base, get_db
from app.core.deps import get_current_user
from app.models.client import Client
from app.models.user import User
from app.services import anaf_service as anaf

CUI = "4244792"
DAY = "2026-12-21"
PAYLOAD = {
    "found": [{
        "date_generale": {"cui": int(CUI), "denumire": "FIRMĂ DE TEST SRL", "adresa": "Str. Test nr. 1", "nrRegCom": "J33/1/2020", "cod_CAEN": "8121", "statusRO_e_Factura": True, "telefon": "0230000000", "stare_inregistrare": "ACTIV"},
        "inregistrare_scop_Tva": {"scpTVA": False},
        "inregistrare_RTVAI": {"statusTvaIncasare": False},
        "stare_inactiv": {"statusInactivi": False},
        "adresa_domiciliu_fiscal": {"ddenumire_Localitate": "Suceava", "ddenumire_Judet": "SUCEAVA"},
        "adresa_sediu_social": {"sdenumire_Strada": "Str. Sediu", "snumar_Strada": "2", "sdenumire_Localitate": "Suceava"},
    }], "notFound": [],
}


def test_normalize_cui_and_parse_real_v9_shape():
    assert anaf.normalize_cui(" ro 4244792 ") == CUI
    assert anaf.normalize_cui("0004244792") == CUI
    assert anaf.normalize_cui("1234567890123") is None
    assert anaf.normalize_cui("ROABC") is None
    company = anaf.parse_company(PAYLOAD, CUI, DAY)
    assert company.company_name == "FIRMĂ DE TEST SRL"
    assert company.registration_number == "J33/1/2020"
    assert company.caen_code == "8121"
    assert company.e_invoice is True
    assert company.vat_registered is False
    assert company.city == "Suceava"
    assert company.registered_address == "Str. Sediu 2, Suceava"
    assert company.inactive is False
    assert company.fax is None


@pytest.mark.parametrize("payload, expected_code", [
    ({"found": [], "notFound": [int(CUI)]}, 404),
    ({"found": [{"date_generale": {"cui": 10, "denumire": "Altă firmă"}}]}, 502),
    ({"found": None}, 502),
])
def test_invalid_or_missing_company_data(payload, expected_code):
    with pytest.raises(HTTPException) as error:
        anaf.parse_company(payload, CUI, DAY)
    assert error.value.status_code == expected_code


def test_real_contract_request_and_errors(monkeypatch):
    def respond(url, **options):
        assert url == anaf.ANAF_URL
        assert options["json"][0]["cui"] == int(CUI)
        assert len(options["json"][0]["data"]) == 10
        return httpx.Response(200, json=PAYLOAD, request=httpx.Request("POST", url))

    monkeypatch.setattr(anaf.httpx, "post", respond)
    assert anaf.lookup_company(CUI).cui == CUI
    monkeypatch.setattr(anaf.httpx, "post", lambda *a, **k: httpx.Response(429, request=httpx.Request("POST", anaf.ANAF_URL)))
    with pytest.raises(HTTPException) as error:
        anaf.lookup_company(CUI)
    assert error.value.status_code == 429

    def timeout(*args, **kwargs):
        raise httpx.ReadTimeout("timeout")

    monkeypatch.setattr(anaf.httpx, "post", timeout)
    with pytest.raises(HTTPException) as error:
        anaf.lookup_company(CUI)
    assert error.value.status_code == 504


@pytest.fixture
def api_client(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        db.add_all([
            User(id=1, full_name="Agent A", email="a@example.invalid", hashed_password="test-only", role="agent"),
            User(id=2, full_name="Agent B", email="b@example.invalid", hashed_password="test-only", role="agent"),
        ])
        db.add(Client(id=7, company_name="Client privat agent B", cui=f"RO {CUI}", assigned_agent_id=2))
        db.commit()
    user = SimpleNamespace(id=1, role="agent")
    app = FastAPI()
    app.include_router(clients.router)
    app.dependency_overrides[get_current_user] = lambda: user

    def local_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = local_db
    calls = []

    def fake_lookup(cui):
        calls.append(cui)
        return anaf.parse_company(PAYLOAD, cui, DAY)

    monkeypatch.setattr(clients, "lookup_company", fake_lookup)
    with TestClient(app) as test:
        yield test, user, calls, engine
    engine.dispose()


def test_lookup_authorization_and_scope(api_client):
    test, user, calls, _ = api_client
    user.role = "employee"
    assert test.get(f"/clients/anaf/{CUI}").status_code == 403
    user.role = "agent"
    response = test.get(f"/clients/anaf/RO{CUI}")
    assert response.status_code == 200
    assert response.json()["existing_client"] is None
    assert response.json()["company"]["company_name"] == "FIRMĂ DE TEST SRL"
    assert calls == [CUI]
    user.id = 2
    response = test.get(f"/clients/anaf/{CUI}")
    assert response.status_code == 200
    assert response.json()["existing_client"]["id"] == 7
    assert response.json()["company"] is None
    assert calls == [CUI]
    user.role = "admin"
    assert test.get(f"/clients/anaf/{CUI}").json()["existing_client"]["id"] == 7
    assert test.get("/clients/anaf/1234567890123").status_code == 400


def test_save_anaf_snapshot_reject_mismatch_and_clear_when_cui_changes(api_client):
    test, _, _, engine = api_client
    company = anaf.parse_company(PAYLOAD, CUI, DAY).model_dump(mode="json")
    body = {"company_name": company["company_name"], "cui": CUI, "billing_address": company["billing_address"], "anaf_data": company,
            "locations": [{"name": "Sediu principal", "address": company["billing_address"], "city": company["city"], "county": company["county"], "is_primary": True}]}
    assert test.post("/clients", json={**body, "cui": "333"}).status_code == 400
    saved = test.post("/clients", json=body)
    assert saved.status_code == 200, saved.text
    client_id = saved.json()["id"]
    assert saved.json()["anaf_data"]["verified_on"] == DAY
    assert saved.json()["locations"][0]["county"] == "SUCEAVA"
    assert test.get(f"/clients/{client_id}").json()["anaf_data"]["vat_registered"] is False
    assert test.put(f"/clients/{client_id}", json={"cui": "999999"}).json()["anaf_data"] is None
    with Session(engine) as db:
        assert db.execute(select(Client).where(Client.id == client_id)).scalar_one().anaf_data is None


def test_rate_limit_shared_between_sessions(api_client):
    _, _, _, engine = api_client
    with Session(engine) as first:
        anaf.reserve_lookup(first)
    with Session(engine) as second:
        with pytest.raises(HTTPException) as error:
            anaf.reserve_lookup(second)
        assert error.value.status_code == 429
        second.execute(text("UPDATE anaf_lookup_rate SET last_requested_at = '2000-01-01 00:00:00'"))
        second.commit()
        anaf.reserve_lookup(second)


def test_anaf_migration_is_additive_and_idempotent(monkeypatch):
    engine = create_engine("sqlite://")
    import importlib.util
    from pathlib import Path
    file = Path(__file__).parents[1] / "alembic/versions/20261221_0007_anaf_clients.py"
    spec = importlib.util.spec_from_file_location("anaf_migration", file)
    migration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration)
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE clients (id INTEGER PRIMARY KEY, company_name TEXT NOT NULL)"))
        conn.execute(text("INSERT INTO clients VALUES (1, 'Client anterior')"))
        monkeypatch.setattr(migration, "op", Operations(MigrationContext.configure(conn)))
        migration.upgrade()
        migration.upgrade()
        assert "anaf_lookup_rate" in inspect(conn).get_table_names()
        assert conn.execute(text("SELECT company_name, anaf_data FROM clients WHERE id = 1")).one() == ("Client anterior", None)
