# Employee Scheduling Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add employee accounts, individual service assignments, assignment requests and an operational calendar.

**Architecture:** Persist assignments and requests separately. Centralize overlap checks and availability calculations in a backend service. Filter navigation and API responses by role.

**Tech Stack:** FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL, React, TypeScript, Tailwind CSS.

---

### Task 1: Scheduling domain and overlap tests

**Files:**
- Create: `backend/tests/test_scheduling_service.py`
- Create: `backend/app/services/scheduling_service.py`

**Steps:**
1. Write failing tests for overlap detection.
2. Implement interval overlap helper.
3. Verify tests pass.

### Task 2: Models and migration

**Files:**
- Modify: `backend/app/models/user.py`
- Modify: `backend/app/models/service_job.py`
- Create: `backend/alembic/versions/20260601_0002_employee_scheduling.py`

**Steps:**
1. Add `employee` role.
2. Add assignment and request ORM models.
3. Add PostgreSQL enum value and tables migration.

### Task 3: API contracts and routes

**Files:**
- Modify: `backend/app/schemas/service_job.py`
- Modify: `backend/app/api/routes/services.py`

**Steps:**
1. Add assignment, request and availability schemas.
2. Add direct assign, remove, request, approve, reject and availability endpoints.
3. Filter service visibility for employee accounts.

### Task 4: Operational calendar UI

**Files:**
- Modify: `frontend/src/types/index.ts`
- Modify: `frontend/src/components/layout/AppLayout.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/pages/ServicesCalendarPage.tsx`

**Steps:**
1. Filter navigation by role.
2. Add weekly calendar and availability panel for admin/manager.
3. Add employee agenda and motivated request form.
4. Add approval inbox.

### Task 5: Seed and verification

**Files:**
- Modify: `backend/app/db/seed.py`

**Steps:**
1. Add demo employee accounts.
2. Run backend tests and frontend tests/build.
3. Rebuild backend/frontend containers.
4. Apply migration and seed.

