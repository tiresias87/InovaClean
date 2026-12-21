from fastapi import FastAPI
from sqlalchemy import inspect, text
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool

from app.api.routes import auth, clients, dashboard, fleet, locations, opportunities, orders, products, quotes, services, settings, setup, users
from app.core.config import Settings, settings as app_settings
from app.core import migrations
from app.core.database import engine

app = FastAPI(title="InovaClean API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=app_settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def update_database_once(request, call_next):
    # La prima cerere a instantei, baza de date e adusa la ultima versiune (o singura data).
    if request.url.path.startswith("/api") and not migrations._checked:
        await run_in_threadpool(migrations.ensure_schema)
    return await call_next(request)


api_prefix = "/api"
app.include_router(auth.router, prefix=api_prefix)
app.include_router(users.router, prefix=api_prefix)
app.include_router(clients.router, prefix=api_prefix)
app.include_router(locations.router, prefix=api_prefix)
app.include_router(opportunities.router, prefix=api_prefix)
app.include_router(quotes.router, prefix=api_prefix)
app.include_router(products.router, prefix=api_prefix)
app.include_router(orders.router, prefix=api_prefix)
app.include_router(services.router, prefix=api_prefix)
app.include_router(fleet.router, prefix=api_prefix)
app.include_router(dashboard.router, prefix=api_prefix)
app.include_router(settings.router, prefix=api_prefix)
app.include_router(setup.router, prefix=api_prefix)


@app.get("/health")
def health():
    return {"status": "ok", "app": "InovaClean"}


@app.get("/api/health/db")
def health_db():
    """Diagnostic fara date secrete: e setata baza de date, merge conexiunea, exista tabelele si conturile?"""
    default_url = Settings.model_fields["database_url"].default
    report = {
        "database_url_setat": app_settings.database_url != default_url,
        "conexiune": "netestata",
        "tabele_lipsa": None,
        "actualizare_baza": "eroare" if migrations.last_error else "ok",
        "email_configurat": app_settings.email_configured,
    }
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
            report["conexiune"] = "ok"
            existing = set(inspect(connection).get_table_names())
            report["tabele_lipsa"] = sorted({"users", "clients", "quotes", "pricing_settings"} - existing)
    except Exception as error:  # noqa: BLE001 - raportam doar tipul erorii, fara detalii de conexiune
        report["conexiune"] = f"eroare: {type(error).__name__}"
    return report
