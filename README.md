# InovaClean

Aplicatie web MVP pentru managementul vanzarilor si operatiunilor unei companii romanesti de curatenie.

## Stack

- Backend: Python, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL, JWT
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Infrastructura: Docker Compose, PostgreSQL, backend, frontend, pgAdmin optional

## Pornire rapida

```bash
copy .env.example .env
docker compose up --build
```

Aplicatii:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- PgAdmin optional: http://localhost:5050

## Migratii si seed

Intr-un terminal separat, dupa ce containerele ruleaza:

```bash
docker compose exec backend alembic upgrade head
docker compose exec backend python -m app.db.seed
```

Comenzi utile backend:

```bash
docker compose exec backend alembic revision --autogenerate -m "descriere"
docker compose exec backend alembic upgrade head
docker compose exec backend python -m app.db.seed
```

## Conturi demo

- Admin: `admin@inovaclean.ro` / `Admin123!`
- Manager: `manager@inovaclean.ro` / `Manager123!`
- Agent: `agent@inovaclean.ro` / `Agent123!`
- Angajat demo: `angajat@inovaclean.ro` / `Angajat123!`
- Angajat disponibil: `angajat2@inovaclean.ro` / `Angajat123!`

## Module MVP

- Autentificare locala cu JWT
- Dashboard manager/agent cu date agregate
- CRM clienti si locatii
- Pipeline oportunitati
- Calculator ofertare cu formule financiare complete
- Salvare oferte
- Catalog produse si comenzi
- Planificare servicii
- Calendar operational saptamanal cu asignari individuale
- Cereri motivate de asignare pentru angajati si aprobare manager/admin
- Parc auto si remindere
- Administrare utilizatori
- Setari pricing

## Calculator ofertare

Backend-ul este sursa de adevar prin `calculate_quote(input: QuoteCalculationInput) -> QuoteCalculationResult` in `backend/app/services/pricing_service.py`. Frontend-ul are preview live in `frontend/src/utils/pricing.ts`, iar salvarea ofertei recalculeaza pe backend.

## Troubleshooting

- Daca login-ul nu merge, ruleaza migratiile si seed-ul.
- Daca portul 5432 este ocupat, schimba maparea portului pentru `postgres` in `docker-compose.yml`.
- Daca frontend-ul nu ajunge la API, verifica `VITE_API_URL` si `BACKEND_CORS_ORIGINS`.
- Pentru pgAdmin: `docker compose --profile tools up pgadmin`.

## Limitari MVP

- UI-ul foloseste formulare compacte si liste operationale, nu e un ERP complet.
- Exportul de oferta este pregatit prin view print-friendly al calculatorului, dar nu genereaza PDF server-side.
- RBAC acopera fluxurile principale; reguli fine per locatie/echipa pot fi extinse ulterior.
- Notificarile pentru flota sunt vizuale in aplicatie, fara email/push in MVP.
