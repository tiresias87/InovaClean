from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, clients, dashboard, fleet, locations, opportunities, orders, products, quotes, services, settings, users
from app.core.config import settings as app_settings

app = FastAPI(title="InovaClean API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=app_settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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


@app.get("/health")
def health():
    return {"status": "ok", "app": "InovaClean"}
