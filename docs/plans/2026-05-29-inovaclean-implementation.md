# InovaClean Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a runnable Romanian MVP for InovaClean with FastAPI, PostgreSQL, React/Vite, Docker, JWT auth, RBAC and the full pricing calculator.

**Architecture:** Monorepo with `backend/` and `frontend/`. Backend owns persistence, auth, RBAC and quote calculations. Frontend provides a mobile-first dark UI and calls the API through typed client helpers.

**Tech Stack:** Python, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL, Pydantic, JWT, React, TypeScript, Vite, Tailwind CSS, Docker Compose.

---

### Task 1: Backend Foundation

**Files:**
- Create `backend/requirements.txt`
- Create `backend/Dockerfile`
- Create `backend/app/main.py`
- Create `backend/app/core/config.py`
- Create `backend/app/core/database.py`
- Create `backend/app/core/security.py`
- Create `backend/app/core/deps.py`

**Steps:**
1. Add dependencies and app settings.
2. Configure database session and declarative base.
3. Implement password hashing, JWT creation and JWT decoding.
4. Add CORS and route registration in `main.py`.
5. Verify with `python -m compileall backend/app`.

### Task 2: Models, Schemas and Migration

**Files:**
- Create models under `backend/app/models/`
- Create schemas under `backend/app/schemas/`
- Create `backend/alembic.ini`
- Create `backend/alembic/env.py`
- Create initial migration under `backend/alembic/versions/`

**Steps:**
1. Define enums and ORM models for all required entities.
2. Define Pydantic request/response schemas.
3. Configure Alembic metadata.
4. Add initial schema migration.
5. Verify with compileall.

### Task 3: Pricing Calculator

**Files:**
- Create `backend/app/services/pricing_service.py`
- Create `backend/tests/test_pricing_service.py`
- Create `frontend/src/utils/pricing.ts`

**Steps:**
1. Write backend tests for benchmark, transport, taxes, VAT, impossible denominator and margin status.
2. Implement `calculate_quote(input: QuoteCalculationInput) -> QuoteCalculationResult`.
3. Mirror calculation in frontend for live preview.
4. Verify with `pytest backend/tests/test_pricing_service.py`.

### Task 4: API Routes and Seed

**Files:**
- Create routes under `backend/app/api/routes/`
- Create `backend/app/services/activity_service.py`
- Create `backend/app/services/dashboard_service.py`
- Create `backend/app/db/seed.py`

**Steps:**
1. Implement auth login/me.
2. Implement users CRUD and role restrictions.
3. Implement clients, locations, opportunities, quotes, products, orders, services, fleet, dashboard and settings endpoints.
4. Add activity logging in create/status-change flows.
5. Seed demo users and data.

### Task 5: Frontend App

**Files:**
- Create Vite/Tailwind config files.
- Create `frontend/src/main.tsx`, `App.tsx`, API clients, auth store, types, formatters.
- Create layout, UI components and pages.

**Steps:**
1. Build login and JWT persistence.
2. Build authenticated layout with responsive navigation.
3. Build dashboard and core module pages with forms, lists, filters and status badges.
4. Integrate quote calculator with live preview and save flow.
5. Verify with `npm run build`.

### Task 6: Docker and Documentation

**Files:**
- Create `docker-compose.yml`
- Create `.env.example`
- Create `README.md`

**Steps:**
1. Wire PostgreSQL, backend, frontend and pgAdmin.
2. Document Docker run, migrations, seed and demo credentials.
3. Run backend compile/tests and frontend build.

