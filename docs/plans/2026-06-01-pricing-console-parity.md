# Pricing Console Parity Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the compact quote calculator page with a full React port of the reference pricing console.

**Architecture:** Extend pure TypeScript pricing utilities with scenarios and console commands. Compose the UI from configuration-driven field groups while preserving backend recalculation and quote persistence.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, FastAPI, Pytest.

---

### Task 1: Test pricing console utilities

**Files:**
- Create: `frontend/src/utils/pricing.test.ts`
- Modify: `frontend/package.json`

**Steps:**
1. Add Vitest.
2. Add failing tests for scenario calculation and console command parsing.
3. Run `npm test -- --run` and verify failure.

### Task 2: Implement utility behavior

**Files:**
- Modify: `frontend/src/utils/pricing.ts`

**Steps:**
1. Align defaults with reference HTML.
2. Export job types, inclusion definitions and field groups.
3. Implement `buildScenarios` and `parseConsoleCommand`.
4. Run `npm test -- --run`.

### Task 3: Build complete React pricing console

**Files:**
- Modify: `frontend/src/pages/QuoteCalculatorPage.tsx`

**Steps:**
1. Add all input sections.
2. Add action toolbar, KPI cards, cost breakdown and scenarios.
3. Add console UI and command execution.
4. Add print view and print styling.
5. Preserve backend debounce and quote save.

### Task 4: Verify

**Files:**
- Verify: `frontend/src/pages/QuoteCalculatorPage.tsx`
- Verify: `backend/app/services/pricing_service.py`

**Steps:**
1. Run frontend unit tests.
2. Run frontend production build.
3. Run backend pricing tests.
4. Rebuild frontend Docker service.

