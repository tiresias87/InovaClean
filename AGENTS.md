# AGENTS.md – Innova Clean Business Console

## Despre proiect
Consola internă a firmei Innova Clean (curățenie comercială, Suceava, România). Utilizatorul principal este
proprietarul, care lucrează mai ales de pe telefon. Interfața este EXCLUSIV în limba română, cu diacritice.
Moneda: RON. Fus orar: Europe/Bucharest.

**Citește întâi `docs/INNOVA_CLEAN_PROJECT_HANDOVER.md`.** Conține istoricul, arhitectura, schema bazei de date,
formulele de preț, problemele cunoscute (ID-uri S*, B*, A*, F*) și roadmap-ul.

## Stadiul la 21.12.2026
1. PR #1 a fost unit în `main` pe 21.12.2026. Producția (`inova-clean.vercel.app`) rulează versiunea curentă. Lucrează pe ramuri noi și deschide PR-uri către `main`.
2. E-mailul (resetarea parolei) nu e configurat: variabilele `SMTP_*` se setează de proprietar în Vercel.
3. Testul (Preview) și producția folosesc aceeași bază de date Neon. Nu rula teste care scriu date fără să le marchezi TEST și să le ștergi.
   Recomandare: o ramură Neon separată pentru Preview (vezi handover 10.3).

## Stack
- `backend/`: Python 3.12, FastAPI, SQLAlchemy 2 (stil `Mapped`), Alembic, Pydantic 2, PostgreSQL (Neon în producție).
- `frontend/`: React 19 + TypeScript + Vite + Tailwind 3. Rutare cu hash în `src/nav.tsx`. API pe același domeniu (`/api`).
- Găzduire: Vercel (`vercel.json`: servicii frontend + backend, antete de securitate). Migrațiile rulează automat la
  prima cerere a fiecărei instanțe (`app/core/migrations.py`, sub lacăt Postgres).

## Comenzi
- Backend teste: `cd backend && pip install -r requirements.txt && pytest -q`
- Frontend: `cd frontend && npm ci && npx vitest run && npm run build` (build = `tsc --noEmit && vite build`)
- Local complet: `docker compose up --build`, apoi `docker compose exec backend alembic upgrade head`,
  apoi opțional `docker compose exec backend python -m app.db.seed` (date demo, DOAR local).

## Reguli obligatorii
1. Nu scrie niciodată secrete (conexiuni DB, chei, parole, date SMTP) în cod, commituri, PR-uri sau loguri. Secretele stau doar în Vercel.
2. Nu rula `seed.py`, scripturi de test sau migrații manuale pe baza de date de producție.
3. Orice schimbare de schemă = migrație Alembic nouă, idempotentă (verifică ce există) și, pe cât posibil, doar aditivă. Nu modifica migrațiile existente.
4. Calculul de preț există în DOUĂ locuri: `backend/app/services/pricing_service.py` (sursa de adevăr) și
   `frontend/src/utils/pricing.ts` (previzualizare). Orice schimbare se face în ambele, cu teste în ambele.
5. Bani: `Decimal` în Python, rotunjire `ROUND_HALF_UP`; niciodată float pentru sume pe server.
6. Fiecare rută nouă: `require_roles` explicit și, pentru date legate de clienți, `check_client_scope`
   (`app/core/scope.py`) sau filtrare pe proprietar (`scoped_*`). Adaugă test de autorizare.
7. Sesiunile depind de `users.token_version`: crește-l la orice schimbare care trebuie să deconecteze utilizatorul.
8. Texte vizibile: română cu diacritice. Mesajele de validare scrise pe server sunt afișate direct
   (`frontend/src/api/client.ts`); scrie-le în română.
9. Valorile fiscale (TVA, impozite, salariu minim, contribuții) nu se iau din memorie: se verifică în sursa oficială și se notează data verificării.
10. Oferta pentru client nu conține niciodată costuri interne.
11. Agentul financiar AI (când va exista) are acces doar de citire; nicio unealtă de scriere sau de plată.
12. Un PR = o sarcină; descriere în română: ce, de ce, cum s-a testat; ID-ul problemei din handover, dacă există.

## Unde sunt lucrurile
- Autentificare, roluri, sesiuni: `backend/app/core/{deps,security,scope}.py`, `backend/app/api/routes/auth.py`;
  meniul pe roluri în `frontend/src/components/layout/AppLayout.tsx`.
- Oferte: `backend/app/api/routes/quotes.py`; `frontend/src/pages/{QuoteCalculatorPage,OffersPage,OfferDocumentPage}.tsx`.
- Flotă: `backend/app/api/routes/fleet.py`; `frontend/src/pages/{FleetPage,VehicleDetailPage}.tsx`, `src/utils/fleet.ts`.
- Clienți: `backend/app/api/routes/{clients,locations}.py`; `frontend/src/pages/{ClientsPage,ClientDetailsPage}.tsx`.
- E-mail: `backend/app/services/email_service.py` (SMTP standard).

## Documentație în `docs/`
- `INNOVA_CLEAN_PROJECT_HANDOVER.md` – documentul complet de predare.
- `ANALIZA_COSTURI_SI_FISCAL.md` – ce lipsește din calculul de preț ca să reflecte costurile reale (15.12.2026).
- `prezentare/` – prezentarea grafică a interfeței (PDF, date simulate) și scripturile care o generează.
- `plans/` – planurile inițiale ale autorului (Timotei, 05–06.2026).
- `PROMPT_PRELUARE_CODEX.md` – mesajul de pornire pentru un agent nou (Codex).
