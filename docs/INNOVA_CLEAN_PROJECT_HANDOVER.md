# INNOVA CLEAN – Business Console · Document de predare a proiectului

**Data documentului:** 16.12.2026, actualizat pe 21.12.2026
**Scop:** predarea dezvoltării către un alt agent AI (OpenAI Codex) și trecerea aplicației din stadiul de pilot într-un produs folosit zilnic în firmă.
**Autor:** Claude, pe baza codului din depozitul Git, a infrastructurii verificate și a conversațiilor de lucru din 08–21.12.2026.

### Cum se citesc marcajele

| Marcaj | Ce înseamnă |
|---|---|
| **[COD]** | Confirmat prin citirea codului, ramura `claude/lucrari-manuale` (stare la 21.12.2026) |
| **[VERIFICAT]** | Confirmat prin test pe aplicația publicată sau prin API-ul GitHub/Vercel, la data indicată |
| **[DISCUTAT]** | Decis sau spus în conversațiile cu proprietarul; nu se vede în cod |
| **[NECUNOSCUT]** | Informație pe care nu o am; trebuie verificată |

Documentul nu conține parole, tokenuri, chei, șiruri de conexiune, date bancare sau date personale ale angajaților. Conține doar identificatori tehnici: conturile GitHub `tiresias87` și `TimoteiM` (autorul inițial), echipa Vercel, URL-ul de test și numele bazei Neon. Dacă documentul ajunge la terți, poți decide să îi elimini.

### Ce s-a schimbat între 16.12 și 21.12.2026

| Data | Schimbare | Commit |
|---|---|---|
| 21.12 | **Resetarea parolei prin e-mail**: „Ai uitat parola?” pe pagina de autentificare, link valabil 60 de minute, o singură folosire, maximum 3 e-mailuri pe oră; pagina `#/resetare-parola/<cod>`. Trimitere prin SMTP (variabile `SMTP_*`, încă **neconfigurate** în Vercel). Buton „Schimbă parola” în aplicație. Migrația 0005. | `582e121` |
| 21.12 | **Securitate, etapa 2**: acces doar pe clienții proprii (S4), sesiuni de 12 h revocabile prin `users.token_version` (S6), jurnal de autentificări, panou filtrat pe agent (S8), comenzi fără valori negative (S9), ștergere controlată a ofertelor (S12), versiuni fixe frontend (S13), seed protejat (S15), limite în calculator (B6), execuție doar din „Acceptată” și fără lucrări duble (B11), câmpuri obligatorii care nu pot fi golite (B13), fără termene dublate (B3). Migrația 0006. | `74fe93c`, `458454a` |
| 21.12 | Remedieri după o revizie independentă: lacăt corect la execuție, link de resetare legat de gazde cunoscute, resetare atomică, limită la parola actuală greșită. | `1aaae5a` |
| 21.12 | Parola administratorului a fost resetată manual din Neon (SQL `crypt()` cu pgcrypto). Extensia `pgcrypto` e acum activă în baza de date. | — |
| 19.12 | Prezentarea grafică a interfeței (PDF, date simulate), în `docs/prezentare/`. | — |

---

## Cuprins

1. Prezentarea generală
2. Arhitectura tehnică
3. Infrastructură și găzduire
4. Funcționalități existente, pe module
5. Baza de date
6. Logica financiară și configuratorul de prețuri
7. Securitate și pregătirea pentru producție
8. Agentul AI financiar (director financiar virtual)
9. Extinderea aplicației
10. Transferul către Codex (include propunerea de AGENTS.md)
11. Evaluarea maturității
12. Roadmap
- Anexa A – Lista completă a rutelor API
- Anexa B – Glosar

---

## 1. Prezentarea generală a proiectului

### 1.1 Scopul aplicației

Innova Clean este o firmă de curățenie comercială din Suceava. Societatea juridică este Innova Concept SRL. **[DISCUTAT]**

Aplicația este consola internă de lucru a firmei. Acoperă:
- prețuri de ofertă calculate din costurile reale;
- oferte de preț trimise clienților;
- fișa clientului;
- programarea lucrărilor;
- flota de mașini, cu termenele ITP, RCA, rovinietă și revizie;
- un CRM simplu (oportunități).

Proprietarul vrea să o folosească zilnic, mai ales din browserul telefonului. **[DISCUTAT]**

### 1.2 Obiectivele inițiale

1. **Calculator de preț „pe costuri reale”**, nu „după ureche”: manoperă, consumabile, transport, costuri fixe, amortizare, risc, taxe și marjă țintă, cu prețul recomandat calculat invers. **[DISCUTAT]**
2. **Ofertă pentru client separată de calculul intern.** Clientul nu vede niciodată costurile interne. **[DISCUTAT]**
3. **Aplicație de folosit zilnic de pe telefon**, cu datele salvate într-o bază de date. **[DISCUTAT]**
4. **Interfață exclusiv în limba română.** **[DISCUTAT]**

### 1.3 Istoricul dezvoltării

| Perioadă | Ce s-a întâmplat | Sursă |
|---|---|---|
| până în 09.2026 | Prima versiune: un calculator de preț într-un singur fișier HTML, cu temă întunecată, consolă de comenzi și ofertă tipăribilă. Depozitul privat `tiresias87/Price` (`innova-clean-console.html`). **Nu mai este dezvoltat.** | [DISCUTAT], memoria proiectului |
| 05–06.2026 | Timotei (contul GitHub `TimoteiM`) construiește aplicația `TimoteiM/InovaClean`: FastAPI + React, MVP cu CRM, oportunități, comenzi, planificare angajați, flotă, utilizatori și un port React al calculatorului. Planurile lui sunt în `docs/plans/2026-05-29…` și `2026-06-01…`. | [COD] |
| 12.07.2026 | Proprietarul face fork-ul `tiresias87/InovaClean`. Primul commit al fork-ului (`709122a`, „Update vercel.json”) conține întregul cod al lui Timotei comasat, plus configurarea Vercel. | [COD] |
| 08.12.2026 | Proprietarul alege fork-ul ca proiect principal și pornește lucrul cu Claude. Primul audit (salvat ca document în proiectul Claude „Pricing Console”). Apoi: linii de lucrare introduse manual în calculator, crearea bazei de date Neon, configurarea inițială online, tema vizuală „A · Luminos”, logo-ul real, pozele flotei, oferte cu stări și număr, document de ofertă cu PDF, fișa clientului, flota completă. | [COD] |
| 10.12.2026 | Audit extern (cod, funcții, securitate), cu 46 de constatări. Remedierile din etapa 1 sunt făcute **pe ramura de test**. Raportul este documentul Claude „Audit InovaClean – cod, funcții și securitate”. | [COD], [VERIFICAT] |
| 15.12.2026 | Analiza completitudinii calculului fiscal și de cost (secțiunea 6.6). Nu s-a modificat cod. | [DISCUTAT] |

Pe ramura de lucru sunt 19 commituri Claude după `709122a`. **[COD]**

### 1.4 Stadiul actual (21.12.2026)

- Toată munca din decembrie este pe **ramura `claude/lucrari-manuale`**, în **pull request-ul #1, deschis și nemerge-uit**. **[VERIFICAT prin API-ul GitHub]** **Prima sarcină a oricărui agent care preia proiectul: unirea PR #1 în `main`, cu acordul proprietarului** (vezi 7.1).
- **Producția** (`inova-clean.vercel.app`) rulează **codul vechi** de pe `main`. Nimic din decembrie nu e acolo. **[VERIFICAT]**
  - Interfața de acolo trimite cererile către `http://localhost:8000/api` (valoarea implicită din `frontend/src/api/client.ts` pe `main`), deci **nu funcționează pentru utilizatori**.
  - API-ul ei (`/api/...`) este însă public și are `DATABASE_URL` către aceeași bază de date (vezi 7.1). **[DISCUTAT]**
- Versiunea nouă rulează pe linkul de test Vercel al ramurii (Preview). Proprietarul o folosește și testează acolo. **[VERIFICAT]**
- Producția și testul folosesc **aceeași bază de date Neon** (vezi 3.3). **[DISCUTAT, configurat la creare]**
- Date la ultima verificare (21.12.2026): 1 utilizator administrator (`admin`). La 10.12 mai erau 1 mașină reală (Ford Tourneo), un client de test „TEST Audit SRL” și 2 oferte de test (OF-2026-0003, OF-2026-0004), pe care proprietarul trebuia să le șteargă manual. **[NECUNOSCUT dacă au fost șterse]**

### 1.5 Funcționalități: implementate, parțiale, planificate

| Stare | Funcționalitate |
|---|---|
| ✅ Implementat și testat | Autentificare și roluri; clienți, cu fișă, locații, dezactivare și ștergere protejată; calculator de ofertare cu linii manuale, scenarii și regim fiscal; oferte cu număr, stări, editare, ștergere și execuție în calendar; documentul de ofertă pentru client, cu tipărire și PDF; flotă cu mașini, poze, documente și termene cu repetare; calendarul lucrărilor; configurare inițială online; actualizare automată a bazei de date |
| ✅ Implementat de Timotei, nerevizuit în profunzime | Oportunități (pipeline); comenzi de produse; catalog de produse (doar API, fără pagină); asignarea angajaților pe lucrări, cu cereri și aprobare; panoul principal (agregări) |
| ⚠️ Parțial | Panou principal: numără termenele de flotă din următoarele 30 de zile, dar nu are „diagnoza” din machetă. Setări de preț: se salvează, **dar calculatorul nu le folosește** (vezi 4.6). Echipe (`teams`): tabelă și selecție există, fără administrare. |
| 📐 Doar machetă de design (canvas Claude „Design”), neimplementat | Panou cu diagnoza flotei; tabul Angajați (permis, medicina muncii, SSM/PSI, contracte pe perioadă determinată); fișa mașinii în format nou |
| 🗓️ Planificat sau cerut | Costul real al personalului în calculator; cheltuieli recurente; costul flotei pe km; director financiar AI; pontaje; KPI; rapoarte automate; conturi distincte pentru angajați, agenți și manager operațional; domeniu propriu; backup |

---

## 2. Arhitectura tehnică

### 2.1 Limbaje și framework-uri **[COD]**

| Strat | Tehnologie | Versiune |
|---|---|---|
| Backend | Python, FastAPI | Python 3.12 în Dockerfile; Vercel folosește runtime-ul său. FastAPI 0.115.6 |
| ORM și migrații | SQLAlchemy 2.0.36, Alembic 1.14.0 | fixate în `requirements.txt` |
| Validare | Pydantic 2.10.3, pydantic-settings 2.6.1 | fixate |
| Autentificare | python-jose 3.3.0 (JWT HS256), passlib 1.7.4 + bcrypt 4.0.1 | fixate; amândouă bibliotecile sunt vechi (vezi 7) |
| Bază de date | PostgreSQL (Neon în cloud; `postgres:16` în Docker local) | psycopg2-binary 2.9.10 |
| Frontend | React + TypeScript + Vite + Tailwind CSS | `package.json` cere `latest`. Lockfile-ul fixează: react 19.2.6, vite 8.0.14, typescript 6.0.3, tailwindcss 3.4.19, lucide-react 1.17.0, vitest 4.1.8 |
| PDF | html2pdf.js 0.10.1, încărcat la cerere de pe cdnjs, cu verificare de integritate (SRI) | — |
| Fonturi | Manrope, de pe Google Fonts | — |

### 2.2 Cum comunică componentele

```
Browser (telefon / PC)
   │  HTTPS, același domeniu
   ▼
Vercel ── /api/*, /health ──► funcție serverless Python (FastAPI, app.main:app)
   │                              │  SQLAlchemy (psycopg2), pool_pre_ping
   │                              ▼
   └── /* ──► fișiere statice    Neon PostgreSQL (Frankfurt)
              React (build Vite)
```

- **Frontend → backend:** `fetch` către `/api` pe același domeniu (`frontend/src/api/client.ts`; `API_URL` e `/api` în afara modului de dezvoltare). Tokenul JWT circulă în antetul `Authorization: Bearer`. **[COD]**
- **Navigare:** rutare cu hash (`#/pagina/id/sub`), în `frontend/src/nav.tsx`. **[COD]**
- **Calculul de preț există de două ori:**
  - în TypeScript (`frontend/src/utils/pricing.ts`), pentru previzualizarea instantanee;
  - în Python (`backend/app/services/pricing_service.py`). **Serverul este sursa de adevăr:** la salvare, totul se recalculează pe server.
  - Pe 300 de cazuri aleatorii, cele două implementări au dat 0 diferențe (test făcut pe 08.12.2026). **[VERIFICAT]**
- **Integrări externe:** nu există API-uri externe de business (bancă, ANAF, e-Factura, e-mail sau SMS). Singurele resurse externe sunt cdnjs (biblioteca PDF) și Google Fonts. **[COD]**

### 2.3 Structura directoarelor **[COD]**

```
/
├── vercel.json              # servicii Vercel (frontend vite + backend fastapi), rescrieri /api, antete de securitate
├── docker-compose.yml       # DOAR dezvoltare locală: postgres:16, backend, frontend, pgadmin opțional
├── .env.example             # exemplu de variabile (fără valori reale)
├── README.md                # instrucțiunile lui Timotei (Docker, seed, conturi demo)
├── docs/plans/              # planurile lui Timotei (05–06.2026)
├── backend/
│   ├── requirements.txt, Dockerfile, alembic.ini
│   ├── alembic/versions/    # 4 migrații (vezi 5.4)
│   ├── app/main.py          # aplicația FastAPI, CORS, middleware de migrare automată, /health, /api/health/db
│   ├── app/core/            # config, database, deps (autentificare/roluri), security (JWT, parole), migrations
│   ├── app/models/          # 17 modele ORM
│   ├── app/schemas/         # contractele Pydantic
│   ├── app/api/routes/      # 13 module de rute (vezi Anexa A)
│   ├── app/services/        # pricing_service, scheduling_service, dashboard_service, activity_service
│   ├── app/db/seed.py       # date demo (DOAR local; conține parole demo)
│   └── tests/               # test_pricing_service.py (9), test_scheduling_service.py (3)
└── frontend/
    ├── index.html, vite.config.ts, tailwind.config.js, package.json, package-lock.json
    ├── public/              # logo, simbol, vehicule/*.webp (galeria de 3 mașini)
    └── src/
        ├── App.tsx, nav.tsx, main.tsx, styles.css (inclusiv CSS de tipărire)
        ├── api/             # client.ts (fetch + mesaje de eroare în română), quotes, resources, ...
        ├── components/      # AppLayout (meniu), ClientForm, VehicleForm, ui/*
        ├── pages/           # 14 pagini (vezi 4)
        ├── utils/           # pricing.ts, fleet.ts, formatters.ts, labels.ts
        ├── store/authStore.ts
        └── types/index.ts
```

Dimensiune: aproximativ 2.870 de linii Python în `backend/app` și 3.040 de linii TypeScript în `frontend/src`. **[COD]**

### 2.4 Dependențe: atenționări **[COD]**

- În frontend, toate pachetele în afară de tailwind sunt `"latest"`. Un build nou poate aduce o versiune majoră nouă, fără nicio schimbare de cod.
- python-jose 3.3.0 are vulnerabilitățile CVE-2024-33663 și 33664. Nu sunt exploatabile aici, pentru că algoritmul e fixat la HS256 și nu se folosește JWE. passlib nu mai este întreținut.
- Nu există `pip-audit`, `npm audit` în CI și nici CI deloc.

---

## 3. Infrastructură și găzduire

### 3.1 Unde rulează **[VERIFICAT]**

| Componentă | Unde | Detalii |
|---|---|---|
| Aplicația (frontend + API) | **Vercel**, echipa `innovaclean`, proiectul `inova-clean` | Fără server propriu: funcții serverless, pe sistemul de operare gestionat de Vercel [NECUNOSCUT în detaliu] |
| Domeniu de producție | `inova-clean.vercel.app` | Construit din `main` (cod vechi). Nu există domeniu propriu (s-a discutat `panou.innovaclean.ro`, neconfigurat). |
| Test (Preview) | `inova-clean-git-claude-lucrari-manuale-innovaclean.vercel.app` | Construit automat la fiecare push pe ramură |
| Bază de date | **Neon PostgreSQL**, plan gratuit, regiunea Frankfurt, numele `inovaclean-db` | Creată pe 08.12.2026 prin integrarea Vercel–Neon (contul Vercel al proprietarului; termenii Neon acceptați cu acordul lui) |
| Cod sursă | GitHub `tiresias87/InovaClean` | **Public**, fork al `TimoteiM/InovaClean` (vezi 3.5) |

### 3.2 Docker **[COD]**

Docker e folosit **doar local**: `docker-compose.yml` pornește Postgres 16, backendul (uvicorn), frontendul (Vite dev) și, opțional, pgAdmin. Producția Vercel nu folosește Docker. Credențialele din compose sunt valori demo implicite.

### 3.3 Configurarea serviciilor **[VERIFICAT / COD]**

**Variabile de mediu pe Vercel:**
- `DATABASE_URL` și variabilele `PG*` sunt puse automat de integrarea Neon, pentru **Production și Preview**.
- `JWT_SECRET_KEY` **nu e setată**. Cheia de semnare a sesiunilor se generează automat o singură dată și se păstrează în tabela `app_secrets` (de la commitul `cf280fd`).
- `BACKEND_CORS_ORIGINS` nu e setată. Nu contează, pentru că frontendul și API-ul sunt pe același domeniu.

**Rutare în `vercel.json`:** `/api/*` și `/health` merg la backend, restul la frontend.

**Antete de securitate** (pe ramura de test): CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS.

**Riscul bazei de date comune:** Production și Preview folosesc aceeași bază de date. Un test pe Preview scrie în datele reale. Migrațiile rulate din Preview (0003, 0004) modifică și baza de date folosită de producție. Codul vechi din producție a continuat să meargă, pentru că migrațiile doar adaugă coloane cu valori implicite, dar **acest lucru nu e garantat pentru migrațiile viitoare**.

### 3.4 Acces, instalare, pornire, actualizare, backup

| Operație | Cum se face azi |
|---|---|
| Acces la infrastructură | Contul Vercel al proprietarului, cu Neon accesibil din integrare, și contul GitHub `tiresias87`. Nu există server cu SSH. |
| Pornire locală | `cp .env.example .env` → `docker compose up --build` → `docker compose exec backend alembic upgrade head` → opțional `python -m app.db.seed` (date demo, **niciodată pe Neon**) |
| Prima pornire online | Dacă baza e goală, aplicația deschide pagina „Configurare inițială” (`POST /api/setup`), care creează tabelele și primul administrator. Ruta se închide singură după primul utilizator. |
| Actualizare | Push pe GitHub → Vercel construiește automat (Preview pe ramuri, Production pe `main`). **Migrațiile rulează automat** la prima cerere a fiecărei instanțe (`app/core/migrations.py`, cu lacăt Postgres `pg_advisory_lock`). Administratorul are și `POST /api/setup/upgrade`. |
| Revenire la versiunea anterioară | Din Vercel („Promote/Rollback” pe un deployment anterior). Migrațiile nu se anulează automat. |
| Backup | **Nu există o procedură definită.** Se bazează doar pe istoricul automat al Neon (restaurare la un moment anterior); durata păstrării pe planul gratuit e [NECUNOSCUT]. Nu există export programat. |

### 3.5 Depozitul Git **[VERIFICAT]**

- **Depozit:** `tiresias87/InovaClean`, **public**, fork al `TimoteiM/InovaClean`.
- **Ramura implicită:** `main`, la `709122a`.
- **Ramura de lucru:** `claude/lucrari-manuale`, cu 19 commituri, la `f467c7c`.
- **PR #1** este deschis și nu e merge-uit.
- **Fork public:** GitHub nu permite unui fork al unui depozit public să devină privat. Pentru un depozit privat e nevoie de un depozit nou (vezi 10.1). Nu au fost găsite secrete reale în istoricul Git; există doar parolele demo ale lui Timotei (README, `seed.py`, `docker-compose.yml`). **[COD]**
- **Celălalt depozit:** `tiresias87/Price` (privat) conține vechiul calculator HTML și nu mai e dezvoltat.

### 3.6 Alte resurse Claude (nu sunt cod)

- **Canvas Claude „Design”:** machetele pentru Panou (cu diagnoza flotei), Adaugă mașină, Fișa mașinii, Adaugă termen, Angajați, Clienți și varianta B.
- **Document Claude:** „Audit InovaClean – cod, funcții și securitate” (10.12.2026, cu bifele etapei 1).
- **Proiectul Claude „Pricing Console”:** documentul `claude/audit-2026-12-08.md` (primul audit).

---

## 4. Funcționalități existente, pe module

Fiecare modul e descris în patru puncte: ce face, cum, ce date folosește și ce limite are. Rolurile sunt cele din cod (`require_roles` pe server și `AppLayout.tsx` în interfață).

### 4.1 Autentificare și permisiuni **[COD]**

**Ce face și cum:**
- Autentificare cu e-mail și parolă (`POST /api/auth/login`).
- Parolele sunt păstrate ca hash bcrypt.
- Tokenul este JWT HS256 cu `sub` = ID-ul utilizatorului și `ver` = `users.token_version`, valabil 12 h, ținut în `localStorage`. Cheia de semnare e generată automat și păstrată în tabela `app_secrets` (sau `JWT_SECRET_KEY`, dacă e setată).
- **Blocare:** 5 parole greșite blochează contul 15 minute. Un e-mail inexistent consumă același timp de verificare, ca să nu se poată afla care conturi există.
- La un răspuns 401, frontendul închide sesiunea.

**Rolurile:** `admin`, `manager`, `agent`, `team_lead`, `employee`.

| Rol | Vede în meniu |
|---|---|
| admin | Tot |
| manager | Calculator, Oferte, Comenzi, Calendar |
| agent | Panou, Clienți, Oportunități, Calculator, Oferte, Comenzi |
| team_lead, employee | Calendar |

**Utilizatorii:** doar administratorul îi creează și îi modifică (de la `cf280fd`). Rolul se alege dintr-o listă fixă, parola are cel puțin 10 caractere, iar administratorul nu își poate scoate singur rolul.

**Sesiuni și parole** (de la 21.12):
- Sesiunile se anulează automat la schimbarea parolei, a rolului, a e-mailului și la dezactivare (crește `token_version`). Există „Deconectează-mă de pe toate dispozitivele” (`POST /api/auth/logout-all`).
- Resetare prin e-mail: `POST /api/auth/forgot-password` (răspuns identic, durată minimă 3 s), `POST /api/auth/reset-password` (link marcat folosit atomic), `POST /api/auth/change-password` (limită la parola actuală greșită; întoarce o sesiune nouă). În baza de date se păstrează doar amprenta SHA-256 a codului din link.
- Jurnal (`activity_logs`): `login`, `login_failed`, `login_locked`, `password_reset`, `password_changed`, `logout_all`. Aceste evenimente nu apar în fluxul de activitate de pe panou.
- **E-mailul nu e încă configurat:** trebuie setate în Vercel `SMTP_HOST`, `SMTP_PORT` (465), `SMTP_USER`, `SMTP_PASSWORD`, opțional `MAIL_FROM` și `APP_URL`. `/api/health/db` arată `email_configurat`.

**Limite:**
- Nu există ștergere de utilizatori și nici invitație prin e-mail.
- **Managerul nu are acces la clienți** (`/api/clients` e permis doar pentru admin și agent), dar are acces la Calculator. Asta pare să-l împiedice să aleagă clientul unei oferte. [NECUNOSCUT dacă e intenționat; de verificat]

### 4.2 Panou principal (Dashboard) **[COD]**

**Ce face:** un singur endpoint (`GET /api/dashboard/manager`, `dashboard_service.py`) calculează:
- numărul de clienți, oportunități, comenzi și lucrări;
- vânzările pe agenți (din `orders.total_value`);
- numărul de termene de flotă neîndeplinite în următoarele 30 de zile;
- ultimele 12 acțiuni din jurnalul de activitate.

**Limite:**
- Pentru agenți, activitatea și vânzările nu sunt filtrate: un agent vede datele întregii firme (constatarea S8 din audit).
- Nu are diagnoza flotei pe mașini, cifre financiare reale sau grafice din machetă.

### 4.3 Mini CRM: clienți, locații, oportunități **[COD]**

**Clienți:**
- listă cu căutare;
- formular în română (`ClientForm`);
- fișa clientului: statistici, ofertele, lucrările, contactul, locațiile;
- adăugarea și modificarea locațiilor;
- **dezactivarea** (ștergere „soft”) e implicită;
- ștergerea definitivă e permisă doar dacă clientul nu are oferte, lucrări, comenzi sau oportunități (altfel răspunsul e 409);
- agentul vede doar clienții atribuiți lui.

**Oportunități** (de la Timotei): pipeline cu stările `noua`, `in_discutie`, `ofertata`, `castigata`, `pierduta`, valoare estimată și dată de urmărire.

**Limite:**
- La creare, oportunitățile, comenzile și ofertele nu verifică dacă clientul aparține agentului (constatarea S4).
- Nu există import sau export de clienți.
- CUI-ul nu e validat și nu se interoghează ANAF.

### 4.4 Configuratorul de prețuri (Calculator ofertare) **[COD]**

Detaliat în secțiunea 6. Pe scurt:
- pagina `QuoteCalculatorPage.tsx` folosește 10 tipuri de lucrare cu sugestii de preț;
- linii de lucrare introduse manual (nume, cantitate, unitate, preț pe unitate);
- incluziuni bifabile (pardoseli, geamuri, mobilier, grup sanitar, bucătărie, debarasare);
- toți parametrii de cost și taxe;
- indicatori afișați: preț, cost intern, profit net, marjă netă;
- trei scenarii de preț: prag de rentabilitate, țintă, preț de piață;
- consolă de comenzi;
- salvare ca ofertă nouă sau modificarea unei oferte existente.

### 4.5 Oferte de preț **[COD]**

**Stări:** `ciorna` → `trimisa` → `acceptata` / `respinsa` → `programata`.

**Ce face:**
- Numărul ofertei e `OF-AAAA-NNNN`; valabilitatea implicită este de 30 de zile.
- Pagina Oferte are sumar, căutare, filtre pe stări, editare, schimbare de stare și ștergere.
- **Execuția:** oferta acceptată se programează în calendar (interfața permite execuția doar din „Acceptată”; API-ul blochează doar ofertele programate sau respinse, deci o ciornă poate fi executată direct prin API: constatarea B11) cu dată, oră și instrucțiuni. Se creează o lucrare (`service_jobs`), iar oferta devine `programata` și nu mai poate fi editată.
- Dacă lucrarea e ștearsă, oferta revine la `acceptata`.
- Modificarea calculului unei oferte trimise, acceptate sau respinse o readuce la `ciorna`.
- **Documentul pentru client** (`OfferDocumentPage.tsx`) conține: număr, client, lucrări, subtotal, TVA, total, condiții editabile și data de valabilitate. Se poate tipări sau descărca direct ca PDF A4 (html2pdf).

**Limite:**
- Ofertele lungi nu au reguli de împărțire pe pagini în PDF (constatarea A5).
- Nu există trimitere a ofertei pe e-mail din aplicație.
- Nu există legătură cu facturarea (e-Factura).

### 4.6 Setări de preț **[COD]**

**Ce face:** pagina Setări (doar admin) salvează valorile implicite: TVA, risc, timp mort, comisioane, risc de încasare, micro, profit, dividende, marjă (tabela `pricing_settings`).

**Limită importantă:** **calculatorul nu citește aceste setări.** Valorile lui implicite sunt scrise direct în cod (`frontend/src/utils/pricing.ts` și `backend/app/schemas/quote.py`). Dacă schimbi o setare, nu se schimbă nimic în calcul.

### 4.7 Managementul flotei și sistemul de alerte **[COD]**

**Mașini:**
- nume, număr de înmatriculare (unic, scris automat cu majuscule), marcă, model, an, VIN, km, stare;
- poză aleasă din galerie (3 mașini) sau încărcată din telefon. Poza e micșorată la 900 px și salvată ca `data:` URL direct în baza de date, cu o miniatură de 240 px pentru listă.

**Documente:**
- ITP, RCA, rovinietă, revizie, salvate ca date pe mașină;
- la salvare, fiecare dată generează sau actualizează automat un termen (`sync_document_reminders`).

**Termene (alerte):**
- tipuri: `itp`, `asigurare`, `rovinieta`, `revizie`, `alta`, plus un titlu liber pentru alte tipuri (de exemplu rată leasing, CASCO, extinctor, trusă medicală, anvelope);
- au întotdeauna o dată-termen (obligatorie) și, opțional, un prag de km, sumă, zile de avertizare și repetare (`lunar`, `anual`, `2ani`; câmpul e text liber, iar alte valori sunt ignorate);
- la rezolvarea unui termen cu repetare se creează automat următorul;
- culorile: verde, galben, roșu, după zilele rămase.

**Acces:** doar admin.

**Limite:**
- Alertele se văd **doar în aplicație**: nu există e-mail, push sau SMS.
- Bifarea, debifarea și rebifarea dublează termenul următor (constatarea B3).
- Termenele de document sunt recunoscute după un titlu gol, nu după un marcaj explicit (B4).
- O rată cu scadența pe 31 se mută definitiv pe 28 (B10).
- Pozele sunt în baza de date, nu într-un spațiu de stocare de fișiere.
- Nu există costul flotei pe km.

### 4.8 Calendar lucrări și planificare angajați (de la Timotei) **[COD]**

**Ce face:**
- lucrări cu client, locație, echipă, interval, stare și instrucțiuni;
- asignarea angajaților cu verificarea suprapunerilor (`scheduling_service.py`);
- cererile angajaților de a fi asignați la o lucrare, cu motiv, aprobate sau respinse de admin sau manager;
- ștergerea unei lucrări.

**Limite:**
- Nu se pot programa lucrări care trec de miezul nopții (A10).
- Orele sunt salvate fără fus orar; serverul rulează în UTC (B9, A14).
- Nu există pontaj.

### 4.9 Comenzi și produse (de la Timotei) **[COD]**

**Ce face:** comenzi de produse cu linii (produs, cantitate, preț) și stările `preluata`, `in_pregatire`, `in_livrare`, `livrata`, `facturata`. Catalogul de produse există doar ca API, fără pagină de administrare.

**Limite:** prețul și cantitatea pot fi negative (S9). Starea e text liber în schema API, dar coloana e enum în baza de date, deci o valoare invalidă dă eroare de server în loc de mesaj clar. Modulul a fost folosit puțin; relevanța lui pentru firmă e [NECUNOSCUT].

### 4.10 Utilizatori **[COD]**

**Ce face:** listă, creare și modificare (doar admin), activare și dezactivare.

**Limite:** nu există ștergere și nici invitație prin e-mail.

### 4.11 Module cerute, care **nu există** în cod **[COD]**

| Modul cerut | Situația în cod |
|---|---|
| Cheltuieli recurente | Nu există tabelă sau ecran. Costurile fixe apar doar ca valori introduse pentru fiecare ofertă în parte (chirie, leasing, alte costuri fixe). |
| Costuri cu personalul | Nu există. Calculatorul cere un singur „Cost om / zi”, introdus manual. |
| Amortizarea echipamentelor | Nu există un registru de echipamente. Calculatorul cere valoarea totală a echipamentelor, anii de amortizare și zilele de folosire pe an. |
| Management financiar | Nu există: fără încasări, plăți, extrase, facturi, cash-flow sau buget. |
| Angajați (documente, medicina muncii, SSM) | Doar machetă de design. |

### 4.12 Alte funcții

- **Configurare inițială online** (`/api/setup`) și diagnosticul bazei de date (`/api/health/db`, public, fără date sensibile). **[COD]**
- **Jurnal de activitate** (`activity_logs`): se scrie la crearea, modificarea și ștergerea entităților principale. **[COD]**
- **Mesaje de eroare traduse în română** (`api/client.ts`), inclusiv numele câmpurilor la erorile de validare. **[COD]**

---

## 5. Baza de date

### 5.1 Tehnologie

PostgreSQL pe Neon (în cloud) sau `postgres:16` (local). Accesul se face prin SQLAlchemy 2 (stilul tipizat `Mapped`). Tipul JSONB e folosit pentru datele ofertelor. Testele folosesc SQLite, unde JSONB devine JSON. **[COD]**

### 5.2 Schema completă (după migrația 0006) **[COD]**

Toate tabelele marcate cu `+ts` au `created_at` și `updated_at`. Aceste câmpuri sunt `DateTime` **fără fus orar** și sunt completate cu ora UTC.

| Tabela | Câmpuri principale | Relații |
|---|---|---|
| `users` +ts | id, full_name, email (unic), hashed_password, role (enum `user_role`), is_active, failed_login_count, locked_until, token_version | → clienți atribuiți |
| `password_reset_tokens` | id, user_id (CASCADE), token_hash (SHA-256, unic), created_at, expires_at, used_at | → users |
| `app_secrets` | name (PK), value | Cheia de semnare a sesiunilor (`jwt`) |
| `clients` +ts | id, company_name, cui, billing_address, contact_person, phone, email, status (`activ`/`inactiv`), assigned_agent_id | → users; ← locații (CASCADE), oportunități, oferte, comenzi, lucrări |
| `client_locations` +ts | id, client_id (CASCADE), name, address, city, county, notes, is_primary | → clients |
| `opportunities` +ts | id, client_id, location_id, assigned_agent_id, title, description, value_estimate, status (enum), next_follow_up_date | → clients, locations, users |
| `quotes` +ts | id, client_id, location_id, opportunity_id, created_by_id, title, service_type, quantity, benchmark_price_per_unit, benchmark_total, offer_without_vat, manual_offer_override, vat_payer, vat_rate, total_client, internal_cost, recommended_price, break_even_price, operational_profit, company_tax, net_profit, real_net_margin, cash_after_dividends, margin_status (verde/galben/rosu), **status** (enum `quote_status`), **number**, **valid_until**, **notes**, **service_job_id** (SET NULL), **input_data** (JSONB: tot ce s-a introdus în calculator), **result_data** (JSONB: tot rezultatul) | → clients, locations, opportunities, users, service_jobs |
| `products` +ts | id, name, code (unic), description, standard_price, stock_quantity, unit, is_active | — |
| `orders` +ts | id, client_id, location_id, created_by_id, status (enum), total_value, notes | ← order_items (CASCADE) |
| `order_items` | id, order_id (CASCADE), product_id, quantity, unit_price, line_total | → orders, products |
| `teams` | id, name, description, team_lead_id, is_active | → users |
| `service_jobs` +ts | id, client_id, location_id, assigned_team_id, created_by_id, title, service_type, scheduled_start, scheduled_end, status (`planificata`/`in_curs`/`finalizata`/`anulata`), notes, instructions | ← asignări și cereri (CASCADE) |
| `service_job_assignments` +ts | id, service_job_id (CASCADE), employee_id, assigned_by_id; unic (job, angajat) | → service_jobs, users |
| `service_assignment_requests` +ts | id, service_job_id (CASCADE), employee_id, reason, status (`pending`/`approved`/`rejected`), reviewed_by_id, reviewed_at; unic (job, angajat) | → service_jobs, users |
| `vehicles` +ts | id, name, license_plate (unic), brand, model, year, vin, current_km, itp/insurance/rovinieta/service_expiry_date, notes, photo_url, photo_thumb, status (`activ`/`in_service`/`inactiv`) | ← vehicle_reminders (CASCADE) |
| `vehicle_reminders` +ts | id, vehicle_id (CASCADE), type (enum), due_date, notify_days_before, is_completed, notes, title, due_km, amount, repeat | → vehicles |
| `pricing_settings` +ts | 9 procente implicite (vezi 4.6) | Necitită de calculator |
| `activity_logs` +ts | id, user_id, action_type, entity_type, entity_id, description | → users |
| `alembic_version` | version_num | Versiunea schemei |

### 5.3 Fluxurile de date între module **[COD]**

```
Client ──┬── Locații
         ├── Oportunitate ──(opțional)──┐
         └── Calculator ──► Ofertă (input_data + result_data, recalculate pe server)
                              │ stări: ciornă → trimisă → acceptată
                              ▼ „Execută”
                          Lucrare (service_jobs) ──► Calendar ──► asignări angajați
Mașină ──► date documente ──► termene (vehicle_reminders) ──► Panou (număr în 30 de zile)
Toate scrierile principale ──► activity_logs ──► Panou (ultimele 12)
```

Nu există fluxuri între flotă sau personal și calculator. Costurile sunt introduse manual la fiecare ofertă.

### 5.4 Migrații **[COD]**

| Fișier | Data | Ce face |
|---|---|---|
| `20260529_0001_initial.py` | 29.05.2026 | Schema inițială (Timotei) |
| `20260601_0002_employee_scheduling.py` | 01.06.2026 | Rolul `employee`, asignări și cereri |
| `20261208_0003_offers_fleet.py` | 08.12.2026 | Stări, număr, valabilitate, note și lucrare pe oferte; poza mașinii; coloane noi la termene |
| `20261210_0004_security.py` | 10.12.2026 | `app_secrets`, blocarea autentificării, miniatura pozei. Idempotentă: verifică întâi ce există. |
| `20261221_0005_password_reset.py` | 21.12.2026 | Tabela `password_reset_tokens`. Idempotentă. |
| `20261221_0006_session_version.py` | 21.12.2026 | Coloana `users.token_version`. Idempotentă. |

Baza de date reală este la `20261221_0006`; migrațiile rulează automat la pornire. **[VERIFICAT pe 21.12.2026: `/api/health/db` → `actualizare_baza: ok`]**

### 5.5 Calitatea și integritatea datelor

- **Ce e bine:**
  - Cheile externe sunt definite.
  - Ștergerile în cascadă sunt doar acolo unde au sens (locații, linii de comandă, termene, asignări).
  - Clienții cu istoric nu pot fi șterși definitiv.
  - Sumele sunt `Numeric(12,2)`.
  - Calculul de preț folosește `Decimal`.
- **Probleme:**
  - Orele sunt fără fus orar (UTC naiv).
  - Pozele sunt salvate ca text de până la 300 KB în tabelă.
  - Lipsește paginarea listelor.
  - `input_data`/`result_data` sunt copii complete pe fiecare ofertă: bune ca istoric, dar fără schemă versionată.
  - Fișa clientului numără doar ultimele 30 de lucrări (B5).
  - Nu există un „audit trail” complet (ce valoare s-a schimbat, din ce în ce).
- **Date de test:** vezi 1.4.

### 5.6 Backup și restaurare

**Nu există o procedură scrisă și nici una testată.** Singura protecție e istoricul automat Neon; retenția pe planul gratuit e [NECUNOSCUT]. Recomandarea e în secțiunea 12, etapa 0.

---

## 6. Logica financiară și configuratorul de prețuri

Sursa de adevăr este `backend/app/services/pricing_service.py`, funcția `calculate_quote(input) -> result`. Intrările sunt definite de `QuoteCalculationInput` din `backend/app/schemas/quote.py`. **[COD]**

### 6.1 Intrări și valori implicite

| Grup | Câmp (cod) | Implicit | Semnificație |
|---|---|---|---|
| Preț | `lucrari[]` (nume, cantitate, unitate, pret_unitar) | — | Liniile de lucrare. Dacă există, prețul pornește de la suma lor. |
| | `cantitate`, `pret_benchmark_per_unitate` | 0 | Varianta simplă: cantitate × preț de piață |
| | `oferta_fara_tva` + `manual_offer_override` | —, false | Preț pus de mână |
| Echipă | `zile_calendaristice`, `ocupare_zi_percent` | 1, 100 | Zile echivalente = zile × ocupare |
| | `nr_oameni`, `cost_om_pe_zi`, `coef_noapte` | 1, 0, 1 | Manoperă |
| Directe | `consumabile_directe`, `cost_variabil_echipament_zi`, `subcontractori`, `alte_costuri_directe` | 0 | — |
| Transport | `km`, `consum_l_100km`, `pret_motorina`, `parcari_taxe_cazare` | 0 | — |
| Fixe lunare | `chirie_depozit`, `leasing`, `chirie_excenter`, `alte_fixe` | 0 | Introduse **cu TVA** |
| | `zile_facturabile_luna` | 20 | Împart costurile fixe pe zile |
| Amortizare | `valoare_echipamente`, `ani_amortizare`, `zile_utilizare_an` | 0, 3, 240 | — |
| Risc | `rezerva_neprevazute_percent`, `revizite_timp_mort_percent` | 12, 5 | Procent din costul de bază |
| Variabile din preț | `admin_comisioane_percent`, `risc_incasare_percent` | 3, 2 | Procent din prețul de vânzare |
| Fiscal | `platitor_tva`, `tva_percent` | true, 21 | — |
| | `regim_fiscal` (`none`/`micro`/`profit`) | `profit` | — |
| | `cota_micro_percent`, `cota_profit_percent` | 1, 16 | — |
| | `aplica_dividende`, `cota_dividende_percent` | true, 16 | — |
| Țintă | `marja_dorita_percent` | 25 | Marja netă dorită, după impozitul firmei |

### 6.2 Formulele (exact ca în cod)

```
Preț de pornire (benchmark) = Σ(cantitate × preț_unitar) pe linii   [sau cantitate × preț_benchmark]
Ofertă (P)                  = preț manual dacă e bifat, altfel benchmark rotunjit la leu întreg (ROUND_HALF_UP)
Zile echivalente (Z)        = zile_calendaristice × ocupare_zi% / 100

Manoperă      = nr_oameni × cost_om_pe_zi × Z × max(coef_noapte, 1)
Consumabile   = consumabile_directe + cost_variabil_echipament_zi × Z
Transport     = km × consum/100 × preț_motorină + parcări_taxe_cazare
Extra         = subcontractori + alte_costuri_directe
Fixe nete     = (chirie + leasing + excenter + alte_fixe) / (1 + TVA)   ← doar dacă firma e plătitoare de TVA
Overhead      = Fixe nete / zile_facturabile_lună × Z
Amortizare    = valoare_echipamente / ani / zile_utilizare_an × Z

Cost de bază  = Manoperă + Consumabile + Transport + Extra + Overhead + Amortizare
Risc          = Cost de bază × (neprevăzute% + timp_mort%)
Cost intern C = Cost de bază + Risc
Rată variabilă v = (comisioane% + risc_încasare%) / 100    → cost variabil = P × v

Preț recomandat (marjă m, cote μ = micro, t = profit):
  micro:  P* = C / (1 − v − μ − m)
  profit: P* = (1 − t)·C / ((1 − t)(1 − v) − m)
  fără:   P* = C / (1 − v − m)
  Prag de rentabilitate = aceeași formulă cu m = 0.
  Dacă numitorul ≤ 0 → avertisment „imposibil de atins matematic”.

Profit operațional = P − C − P×v
Impozit firmă      = micro: P × μ  |  profit: max(profit operațional, 0) × t  |  fără: 0
Profit net         = profit operațional − impozit
Marjă netă reală   = profit net / P   → verde (≥ țintă) / galben (> 0) / roșu (≤ 0)
TVA client         = P × TVA% (dacă plătitor)   ;   Total client = P + TVA
Cash după dividende = profit net × (1 − dividende%)  (dacă profit net > 0 și e bifat; altfel = profit net)
```

**Scenariile** (`buildScenarios`, frontend): prag de rentabilitate, preț țintă și preț de piață, cu marja fiecăruia.

**Rotunjirea:** pe server, totalurile se rotunjesc la 2 zecimale (`HALF_UP`), iar oferta calculată automat (din linii sau din cantitate × preț de piață) se rotunjește la leu întreg. Documentul pentru client afișează o ajustare sau un discount **doar** dacă prețul a fost pus de mână. **[COD]**

### 6.3 Costuri directe și indirecte, pe scurt

- **Directe:** manopera, consumabilele, transportul, subcontractorii și alte costuri.
- **Indirecte:** costurile fixe lunare împărțite pe zilele facturabile, amortizarea împărțită pe zilele de folosire, plus rezerva de risc.
- **Variabile din preț:** comisioanele și riscul de încasare.

### 6.4 Cheltuieli recurente, salarii, amortizare, flotă

Calculatorul nu are module pentru acestea. Toate sunt cifre introduse la fiecare ofertă, fără legătură cu date reale din aplicație (vezi 4.11). **[COD]**

### 6.5 Marjele de profit

Marja țintă e **netă, după impozitul firmei, înainte de dividende**. Rata variabilă intră în formula inversă, deci prețul recomandat acoperă și comisioanele. **[COD]**

### 6.6 Erori și limite ale calculului actual

Analiza fiscală din 15.12.2026 s-a bazat pe ghiduri ANAF, pe OUG 8/2026 și OUG 89/2025, pe KPMG Tax Card 2026 și pe presa de specialitate. Cifrele trebuie confirmate de contabilă.

| # | Problemă | Impact estimat |
|---|---|---|
| F1 | **„Cost om / zi” e o singură cifră manuală, fără explicație.** Nu ține cont de CAM 2,25%, de concediu (minimum 20 de zile), de sărbători (în 2027, 9 cad în zile lucrătoare) și de zilele de boală. Costul real la salariul minim de 4.325 lei brut este de aproximativ **232 lei pe zi lucrată** (4.422 lei/lună × 12 / 229 zile). | Dacă se introduce salariul brut împărțit la zilele lunii: −14%. Dacă se introduce netul: −48%. |
| F2 | **Zilele plătite fără lucrări nu sunt incluse în costul salariilor.** Ocuparea zilei (zile echivalente) împarte corect manopera, amortizarea și costurile fixe între lucrările din aceeași zi. Calculul presupune însă că fiecare zi plătită a unui angajat e o zi facturată: nu există un grad de ocupare lunar care să încarce salariul cu zilele fără lucrări. | La 80% grad de ocupare, costul pe zi facturată ajunge la ~290 lei; la 70%, la ~331 lei. |
| F3 | **TVA pe cheltuieli tratat inconsecvent.** TVA-ul e scăzut din *toate* costurile fixe, inclusiv din cele fără TVA (asigurări, taxe locale, comisioane bancare, chirie de la persoană fizică, la care firma reține 8% impozit). La motorină, consumabile și subcontractori nu se precizează dacă valoarea e cu sau fără TVA. | Costuri fixe subestimate; costuri directe posibil supraestimate |
| F4 | **Mașinile cu folosință mixtă:** TVA-ul și cheltuiala sunt deductibile doar 50%, dacă nu există foi de parcurs. Calculatorul nu știe asta. | Motorină cu ~+10% față de prețul fără TVA |
| F5 | **Costurile mașinii** (RCA, ITP, rovinietă, anvelope, service, impozit auto) nu au câmp. Intră doar dacă cineva le adaugă la „Alte costuri fixe”. Datele există în modulul Flotă (sumele termenelor), dar nu sunt legate. | Variabil |
| F6 | **Coeficientul de noapte** se aplică pe toată manopera, nu doar pe orele 22–06. Legea cere minimum +25% pe orele de noapte. | Supra- sau subestimare, după caz |
| F7 | **CASS pe dividende** (asociat) lipsește. E o sumă fixă pe an, în trepte: 6/12/24 salarii minime; în 2026, între 2.430 și 9.720 lei. | Mic per ofertă, dar real |
| F8 | **Bonuri de masă** (până la 45 lei/zi), medicina muncii, SSM/PSI și echipamentul de protecție nu au câmp. | +45 lei pe om pe zi dacă se dau bonuri |
| F9 | **Setările de preț nu sunt folosite** (4.6). | Valorile implicite trebuie schimbate în cod |
| F10 | **Valorile fiscale sunt scrise în cod** și nu au dată de verificare. Scutirea de 200 lei la salariul minim expiră pe 31.12.2026; există un proiect care ar prelungi-o, neadoptat la 15.12.2026. | Risc de valori depășite |
| F11 | **Dublarea logicii** TS/Python: orice schimbare se face în două locuri. Paritatea a fost testată o singură dată, nu automat. | Risc de divergență |
| F12 | **Fără limite superioare** pentru valori (TVA 210% e acceptat) (B6). | Erori de tastare acceptate |

**Ce e corect:** formulele inverse pentru cele trei regimuri, pragul de rentabilitate, cotele 2026 (TVA 21%, micro 1%, profit 16%, dividende 16%) și protecția la împărțirea cu zero.

**Întrebare deschisă pentru contabilă:** dacă cifra de afaceri pe 2026 rămâne sub 100.000 euro și firma are cel puțin un angajat, revenirea la regimul micro din 01.01.2027 ar putea fi posibilă. Aceasta e o deducție, neconfirmată.

---

## 7. Securitate și pregătirea pentru producție

Auditul complet, cu 46 de constatări și identificatorii S/B/A, este documentul Claude „Audit InovaClean – cod, funcții și securitate”. Mai jos este situația la 16.12.2026.

### 7.1 Remediat în etapa 1 (doar pe ramura de test, nu în producție) **[COD]**

| ID | Remediere |
|---|---|
| A1 | „Calcul nou” nu mai suprascrie oferta salvată. **[VERIFICAT]** |
| A2 | Incluziunile se refac exact la redeschiderea unei oferte |
| A3 | Fără discount fals din rotunjire. **[VERIFICAT]** |
| A4 | Data de valabilitate sincronizată în condiții. **[VERIFICAT]** |
| B1 | Lista flotei trimite doar miniaturi. Pozele sunt validate: doar `data:image/webp|jpeg|png;base64,` sau căi `/vehicule/...`. |
| B2 | Oferta trimisă și modificată revine la ciornă |
| S1 | Doar administratorul gestionează utilizatorii; rolul din listă fixă; parolă de minimum 10 caractere |
| S2 | Locațiile sunt verificate după proprietarul clientului |
| S3 | Cheia de sesiune e aleatorie și păstrată în baza de date. Înainte era derivată din adresa bazei de date. |
| S5 | Blocare 5 încercări / 15 minute |
| S7 | Integritate (SRI) pentru biblioteca PDF și antete de securitate. **[VERIFICAT]** |
| S14 | Migrații automate, sub lacăt |
| S11 (parțial) | Diagnosticul public nu mai afișează numărul de utilizatori |

**Producția** (`main`) are încă toate problemele de mai sus.

**⚠️ Producția nu are remedierile de securitate.** `main` rulează codul inițial, fără nicio remediere din etapele 1 și 2, inclusiv cea pentru cheia de semnare a sesiunilor (S3). Iar API-ul de producție folosește aceeași bază de date ca testul. **Unirea PR #1 în `main` este urgentă** și închide problema. Până atunci, o alternativă este setarea unei valori aleatorii lungi pentru `JWT_SECRET_KEY` în Vercel (Production) și un redeploy. Detaliile sunt în auditul intern al proprietarului, care nu e publicat în acest depozit public.

### 7.1b Remediat în etapa 2 (21.12.2026, tot doar pe ramura de test)

| ID | Remediere |
|---|---|
| S4 / B12 | `app/core/scope.py`: ofertele, oportunitățile și comenzile se creează doar pe clienții proprii; locația și oportunitatea trebuie să fie ale clientului |
| S6 | Sesiuni de 12 h, revocabile (`token_version`), deconectare de pe toate dispozitivele |
| S8 | Panoul: agentul vede doar activitatea și vânzările proprii; termenele flotei doar adminul |
| S9 | Comenzi: cantitate > 0, preț ≥ 0, prețul diferit de cel standard doar pentru admin/manager, stări din listă fixă |
| S10 | Parolă minimum 10 caractere peste tot |
| S12 | Agentul șterge doar ciorne și oferte respinse; o ofertă programată nu se șterge |
| S13 | Versiuni fixe în `frontend/package.json`, sincronizate cu lockfile-ul |
| S15 | `seed.py` refuză orice bază de date care nu e locală (excepție: `ALLOW_DEMO_SEED=da`) |
| B3 | Termenul următor al unei repetări nu se mai creează de două ori |
| B6 | Limite pentru valorile din calculator, cu mesaje în română |
| B11 | Doar o ofertă acceptată se execută; lacăt pe ofertă (fără lucrări duble) |
| B13 | Câmpurile obligatorii nu pot fi golite prin API; stările flotei și repetările din listă fixă |
| — | Jurnal de autentificări; resetare și schimbare a parolei |

### 7.2 Rămase deschise

- **Securitate și conformitate:**
  - Biblioteca PDF se încarcă încă de pe CDN (protejată prin SRI).
  - S11: `/api/health/db` e public (nu conține date sensibile).
  - GDPR: fără export sau anonimizare a datelor unui client; fontul se încarcă de la Google; backup neverificat.
  - Bibliotecile `python-jose` și `passlib` sunt vechi (de înlocuit cu `PyJWT` și `bcrypt`/`pwdlib`).
  - Fără limită de cereri pe IP (doar pe cont).
- **Server:** B4 (termenele de document recunoscute după titlu gol), B5 (fișa clientului numără ultimele 30 de lucrări), B7 (conexiuni nereglate pentru serverless: host Neon cu `-pooler` și `NullPool`), B8, B9 (ora UTC în loc de Europe/Bucharest), B10 (scadența de pe 29–31 se mută pe 28), B14 (numere de înmatriculare cu sau fără spații), B15 (fără paginare).
- **Interfață:**
  - A5: PDF-ul nu are reguli de pagini.
  - A6: erori fără mesaj.
  - A7: calcule vechi peste cele noi.
  - A8: link spre ofertă inexistentă.
  - A9: câmp golit dă „∞”.
  - A10: lucrări peste miezul nopții.
  - A11: meniul de jos de pe telefon are 10 butoane.
  - A12: munca se pierde la expirarea sesiunii.
  - A13: ferestre fără derulare.
  - A14: fus orar.
  - A15: iOS vechi.
  - A16: texte fără diacritice.

### 7.3 Teste

| Există | Lipsește |
|---|---|
| Backend: 9 teste pentru calculul de preț, 3 pentru suprapunerea programărilor, 2 pentru e-mailul de resetare (pytest) | Teste API (rute, roluri, IDOR); teste de migrații; teste pentru flotă și oferte |
| Frontend: 9 teste pentru utilitarele de preț, 1 pentru client (vitest) | Teste de componente; teste end-to-end (Playwright); test automat de paritate TS/Python |
| — | **CI** (GitHub Actions): nimic nu rulează automat la push, în afară de build-ul Vercel |

### 7.4 Datorii tehnice

1. Logica de preț dublată (TS/Python).
2. Biblioteci de autentificare vechi (`python-jose`, `passlib`).
3. Ore fără fus orar.
4. Poze în baza de date.
5. Fără paginare.
6. Valori implicite scrise în cod.
7. Setări de preț nefolosite.
8. Modulele lui Timotei (comenzi, produse, oportunități, echipe) nerevizuite în profunzime.
9. Machete de design neimplementate.
10. Fără CI, fără medii separate, fără backup.

### 7.5 Ce trebuie rezolvat înainte de folosirea în producție (minim)

1. Merge PR #1 în `main`, cu acordul proprietarului (închide 7.1).
2. Configurarea e-mailului (`SMTP_*`) în Vercel, ca resetarea parolei să funcționeze.
3. **Bază de date separată pentru Preview** (o ramură Neon), ca testele să nu atingă datele reale.
4. **Backup**: export zilnic automat în afara Neon, plus o restaurare testată.
5. Ce a rămas din etapa 2: A5, A6, A11, B4, B9.
6. Depozit privat (10.1) și CI minim (teste + build).

---

## 8. Agentul AI financiar (director financiar virtual)

### 8.1 Compatibilitatea arhitecturii actuale

| Aspect | Evaluare |
|---|---|
| Backend FastAPI + PostgreSQL | ✅ Bun pentru tabele financiare, API-uri și interogări analitice |
| Autentificare și roluri | ✅ Există; trebuie adăugate un rol sau permisiune „financiar” și un utilizator tehnic doar-citire |
| Jurnal de activitate | ⚠️ Prea simplu pentru auditul financiar; trebuie extins |
| Vercel serverless | ⚠️ Limite: corp de cerere de ~4,5 MB, durată limitată a funcțiilor, fără procese de fundal. Importul de extrase mari și rapoartele programate cer stocare de fișiere (de exemplu Vercel Blob) și o coadă sau un worker (Vercel Cron, un worker separat sau un serviciu de cozi). |
| Neon plan gratuit | ⚠️ Pentru date financiare trebuie un plan cu backup și retenție clare |
| Date existente reutilizabile | Clienți, oferte (cu cost intern și profit estimat), lucrări, flotă (sume pe termene), activitate. Sunt baza pentru „profitabilitate estimată vs. reală”. |

### 8.2 Componente noi necesare (propunere)

| Componentă | Conținut |
|---|---|
| Tabele | `bank_accounts`, `statement_imports` (fișier, sursă, hash, stare), `transactions` (dată, sumă, monedă, descriere, contrapartidă, IBAN mascat, hash pentru deduplicare, import_id), `counterparties`, `categories` (plan de categorii venit/cheltuială, legat de costurile din calculator), `classification_rules` (învățate din confirmări), `transaction_classifications` (categorie, sursă = regulă/AI/utilizator, încredere, confirmat_de), `recurring_expenses`, `payroll_costs` (pe lună, fără date personale în analize), `ai_queries_log` |
| Import | CSV/Excel: parsere pe bancă (BT, UniCredit). PDF: extragere de text (pdfplumber/pdftotext) și, ca rezervă, un model AI. Validare: soldul inițial + rulaje = soldul final. Deduplicare prin hash (dată + sumă + referință + cont). |
| Clasificare | Întâi regulile (contrapartidă, cuvinte cheie), apoi modelul AI cu un prag de încredere. Ce rămâne nesigur apare într-un **formular de clarificare** generat dinamic. Confirmarea utilizatorului devine o regulă nouă. |
| Analiză | Agregări lunare pe categorii, cash-flow (sold zilnic + intrări/ieșiri așteptate din oferte acceptate și cheltuieli recurente), anomalii (sume neobișnuite, plăți dublate, abonamente noi), profitabilitate pe client și contract (încasări reale vs. costul estimat în ofertă). |
| Legătura cu calculatorul | Costurile medii reale (motorină/km, consumabile/m², cost om/zi din salarii, costuri fixe lunare) devin **valorile implicite propuse** în calculator, cu sursă și dată. Rezolvă F1–F5 și F9. |
| Rapoarte | Zilnic, săptămânal, lunar: generate programat, salvate și trimise prin e-mail (de adăugat un serviciu de e-mail). |
| Interfață conversațională | Pagina „Întreabă directorul financiar”. Modelul AI apelează **doar unelte de citire** (funcții backend fixe, parametrizate), niciodată SQL liber pe tabelele principale. |

### 8.3 Reguli de siguranță pentru agent (cerință: doar citire)

1. **Utilizator Postgres separat**, cu drept `SELECT` doar pe **view-uri** dedicate (fără parole, hash-uri sau secrete), ori un API intern doar-citire.
2. **Fără unelte de scriere.** Clasificările propuse de AI se salvează doar după confirmarea utilizatorului, prin API-ul normal.
3. **Fără plăți** și fără acces la internet banking.
4. **Jurnal** pentru fiecare întrebare și fiecare unealtă apelată.
5. **GDPR:** datele bancare și salariale sunt date personale sau confidențiale. Ai nevoie de un furnizor de model cu DPA și procesare în UE, de mascarea IBAN-urilor și a numelor persoanelor fizice înainte de a trimite textul la model, și de retenție definită.
6. Răspunsurile agentului **citează** tranzacțiile și perioadele folosite, ca să poată fi verificate.

### 8.4 Ordine recomandată

1. Import CSV pentru o bancă.
2. Deduplicare.
3. Categorii și reguli manuale.
4. Rapoarte lunare.
5. Clasificare AI cu confirmare.
6. Import PDF.
7. Cash-flow și anomalii.
8. Legătura cu calculatorul.
9. Interfața conversațională.

---

## 9. Extinderea aplicației

| Modul | Ce există deja | Ce trebuie |
|---|---|---|
| Conturi pentru angajați | Rolul `employee`, calendarul propriu, cererile de asignare **[COD]** | Profil de angajat separat de utilizator; documente cu termene (permis, medicina muncii, SSM/PSI, contract pe perioadă determinată, conform machetei Angajați); acces simplificat pe telefon |
| Conturi pentru agenți de vânzări | Rolul `agent`, clienții atribuiți, ofertele proprii **[COD]** | Închiderea S4, S8, S12; comisioane; obiective |
| Manager operațional | Rolul `manager` (calendar, oferte, comenzi) **[COD]** | De clarificat accesul la clienți (4.1); aprobări |
| Roluri și permisiuni distincte | Roluri fixe prin `require_roles` **[COD]** | Permisiuni pe acțiuni (matrice rol × acțiune), testate automat |
| Planificarea echipelor și lucrărilor | Lucrări, asignări, verificarea suprapunerilor, echipe (doar tabelă) **[COD]** | Administrarea echipelor, vedere săptămânală pe echipe, lucrări peste miezul nopții, recurențe pentru contractele lunare |
| Pontaje | Nimic | Început și sfârșit pe lucrare (din telefon, opțional cu locație), aprobare, export pentru salarizare. Sunt baza costului real pe lucrare. |
| Managementul echipamentelor | Doar valoarea totală în calculator | Registru: echipament, valoare, dată, amortizare, service, alocare pe lucrări |
| KPI | Panou cu numărători | Marja reală pe lucrare, grad de ocupare, preț mediu pe m², rata de câștig a ofertelor, zile de încasare |
| Rapoarte automate | Nimic | Programare (cron), șabloane, e-mail; aceeași infrastructură ca la agentul financiar |

**Dependențe:** pontajele și registrul de angajați sunt necesare pentru costul real al personalului. Costul real e necesar pentru calculator și pentru KPI-ul de marjă reală.

---

## 10. Transferul către Codex

### 10.1 Transferul securizat al codului

1. **Depozit nou, privat** (de exemplu `tiresias87/innova-clean-console`). Un fork public nu poate deveni privat.
   - **Recomandat:** `git clone --mirror` al fork-ului, urmat de push în depozitul nou. Se păstrează tot istoricul, inclusiv ramura `claude/lucrari-manuale`.
   - **Atenție la merge:** PR #1 e deschis pe fork. Fă merge **înainte** de copiere sau imediat după, în depozitul nou.
2. **Reconectarea Vercel** la depozitul nou. Variabilele de mediu rămân în Vercel, nu în cod.
3. **Fork-ul public:** decizie a proprietarului. Poate fi arhivat sau șters după mutare. Codul e oricum public de la 12.07.2026; nu conține secrete reale.
4. **Acces Codex:** doar la depozitul privat. Codex nu primește acces la Vercel, la Neon producție sau la conturile bancare.
5. **Secretele** (conexiunea Neon, chei viitoare de AI sau e-mail) stau doar în Vercel Environment Variables și într-un manager de parole. Niciodată în chat, în `AGENTS.md` sau în commituri.

### 10.2 Organizarea depozitului

- **Ramuri:** `main` = producție, protejată: merge doar prin PR, cu CI verde și o aprobare din partea proprietarului. Lucrul se face pe `feat/…` și `fix/…`.
- **Documentație în depozit, în `docs/`:**
  - acest document (`docs/INNOVA_CLEAN_PROJECT_HANDOVER.md`);
  - auditurile, exportate din documentele Claude;
  - `docs/decisions/` (o pagină pe decizie: Neon, Vercel, cheia de sesiune, migrații automate etc.);
  - `CHANGELOG.md`.
- **Fișiere de mutat sau curățat:** `README.md` (actualizat pentru Vercel/Neon, conturile demo marcate „doar local”); `backend/.pytest_cache` și `__pycache__` din copia locală nu sunt în Git (`.gitignore` corect).

### 10.3 Separarea mediilor

| Mediu | Cod | Bază de date | Acces |
|---|---|---|---|
| Dezvoltare | local sau Codex cloud | Docker `postgres:16` cu `seed.py` (date demo) | dezvoltatorul / agentul |
| Test (Preview) | orice ramură → Vercel Preview | **ramură Neon separată** (copie anonimizată sau date demo) | proprietarul, pentru verificare |
| Producție | `main` → Vercel Production, domeniu propriu | Neon principal, plan cu backup | doar utilizatorii firmei |

Variabile Vercel diferite pe mediu: `DATABASE_URL` pentru Preview diferit de cel pentru Production.

### 10.4 Subagenți AI specializați și economia de credite

| Sarcină | Model | Motiv |
|---|---|---|
| Arhitectură, migrații, securitate, logică financiară și fiscală, review final | Model mare (de raționament) | Erorile costă bani sau date |
| Implementarea pe un plan clar, teste, refactorizări locale | Model mediu | Raport bun cost / calitate |
| Texte în română, diacritice, etichete, documentație, formatare, actualizarea versiunilor | Model economic | Sarcini simple, repetitive |
| Cercetare fiscală (legi, cote) | Subagenți mici, câte unul pe subiect, cu surse obligatorii, plus verificare de către contabilă | Preferința proprietarului; legea se schimbă des |

**Reguli:**
- sarcini mici, cu criterii de acceptare;
- un PR per sarcină;
- testele rulează înainte de review;
- review automat cu un model diferit de cel care a scris codul pentru modificările de securitate și finanțe.

### 10.5 Păstrarea istoricului și a contextului

- Fiecare PR are descriere în română: ce, de ce, cum s-a testat.
- Deciziile se scriu în `docs/decisions/`.
- Constatările de audit se urmăresc ca issues GitHub, cu ID-urile din audit (S1, B3, A5…).
- `AGENTS.md` (de mai jos) e citit automat de Codex.

### 10.6 `AGENTS.md`

Versiunea actualizată se află la rădăcina depozitului (`AGENTS.md`). Mai jos e propunerea inițială, păstrată pentru istoric.

#### Propunerea inițială (16.12.2026)

```markdown
# AGENTS.md – Innova Clean Business Console

## Despre proiect
Consola internă a firmei Innova Clean (curățenie comercială, Suceava, RO). Utilizator principal: proprietarul,
mai ales de pe telefon. Interfața este EXCLUSIV în limba română, cu diacritice. Moneda: RON. Fus orar: Europe/Bucharest.
Citește întâi docs/INNOVA_CLEAN_PROJECT_HANDOVER.md.

## Stack
- backend/: Python 3.12, FastAPI, SQLAlchemy 2 (stil Mapped), Alembic, Pydantic 2, PostgreSQL (Neon în producție).
- frontend/: React 19 + TypeScript + Vite + Tailwind 3. Rutare hash în src/nav.tsx. API pe același domeniu (/api).
- Găzduire: Vercel (vercel.json: services frontend + backend). Migrațiile rulează automat la pornire (app/core/migrations.py).

## Comenzi
- Backend teste: cd backend && pip install -r requirements.txt && pytest -q
- Frontend: cd frontend && npm ci && npm test -- --run && npm run build
- Local complet: docker compose up --build ; docker compose exec backend alembic upgrade head ; python -m app.db.seed (doar local)

## Reguli obligatorii
1. Nu scrie niciodată secrete (conexiuni DB, chei, parole) în cod, commituri, PR-uri sau loguri. Secretele sunt doar în Vercel.
2. Nu rula seed.py, scripturi de test sau migrații manuale pe baza de date de producție.
3. Orice schimbare de schemă = migrație Alembic nouă, idempotentă și doar aditivă când e posibil. Nu modifica migrațiile existente.
4. Calculul de preț există în DOUĂ locuri: backend/app/services/pricing_service.py (sursa de adevăr) și frontend/src/utils/pricing.ts (preview). Orice schimbare se face în ambele, cu test în ambele și test de paritate.
5. Banii: Decimal în Python, rotunjire ROUND_HALF_UP; niciodată float pentru sume pe server.
6. Fiecare rută nouă: require_roles explicit + filtrare pe proprietar pentru rolurile care nu văd tot (vezi scoped_clients / scoped_quotes). Adaugă test de autorizare.
7. Texte vizibile: română cu diacritice; mesajele de eroare ale API-ului sunt traduse în frontend/src/api/client.ts.
8. Valorile fiscale (TVA, impozite, salariu minim, contribuții) nu se iau din memorie: se verifică în sursa oficială și se notează data verificării.
9. Datele ofertei pentru client nu conțin niciodată costuri interne.
10. Agentul financiar AI (când va exista) are acces doar de citire; nicio unealtă de scriere sau de plată.
11. Un PR = o sarcină; descriere în română: ce, de ce, cum s-a testat; ID-ul constatării din audit, dacă există.

## Unde sunt lucrurile
- Roluri și autentificare: backend/app/core/deps.py, security.py; frontend/src/components/layout/AppLayout.tsx (meniu pe roluri).
- Oferte: backend/app/api/routes/quotes.py; frontend/src/pages/QuoteCalculatorPage.tsx, OffersPage.tsx, OfferDocumentPage.tsx.
- Flotă: backend/app/api/routes/fleet.py; frontend/src/pages/FleetPage.tsx, VehicleDetailPage.tsx, utils/fleet.ts.
- Clienți: routes/clients.py, locations.py; pages/ClientsPage.tsx, ClientDetailsPage.tsx.

## Probleme cunoscute
Vezi docs/INNOVA_CLEAN_PROJECT_HANDOVER.md, secțiunile 6.6 și 7.2 (ID-uri S*, B*, A*, F*).
```

---

## 11. Evaluarea maturității

Scorurile sunt aprecieri pe baza dovezilor din cod și din teste. Nu sunt măsurători.

| Categorie | Scor | Dovezi |
|---|---|---|
| Arhitectură | **60** | (+) Separare clară: rute subțiri, servicii, scheme, migrații; un singur domeniu; serverul e sursa de adevăr pentru calcul. (−) Logică de preț dublată; serverless fără procese de fundal; poze în baza de date; setări nefolosite. |
| Funcționalități | **45** | (+) Fluxul client → calcul → ofertă → PDF → execuție → calendar funcționează cap-coadă **[VERIFICAT]**; flota cu termene. (−) Lipsesc cheltuieli recurente, costuri de personal, registru de echipamente, financiar, angajați, pontaje, notificări. |
| Securitate | **60** pe ramura de test / **20** în producție | (+) bcrypt, blocare la autentificare, cheie aleatorie, SRI, CSP, roluri pe rute, fără injecții SQL găsite. (−) Producția rulează fără remedieri (7.1) până la unirea PR #1; fără limită de cereri pe IP; biblioteci de autentificare vechi; GDPR incomplet. |
| Stabilitate | **40** | (+) Build-urile Vercel au trecut; teste de flux manuale reușite. (−) 12 teste backend + 10 frontend, fără CI, fără teste API sau e2e; erori silențioase în interfață (A6); conexiunile nereglate (B7). |
| Calitatea codului | **55** | (+) Tipuri TS și Pydantic, Decimal, cod lizibil, comentarii în română. (−) Pagini mari (calculatorul are 442 de linii), dialoguri copiate de 4 ori, dependențe `latest`, biblioteci de autentificare vechi. |
| Baza de date | **55** | (+) Chei externe, cascade gândite, migrații versionate și aplicate, ștergeri protejate. (−) Fără fus orar, fără backup testat, Preview și Production pe aceeași bază, JSONB fără versiune. |
| Scalabilitate | **40** | (+) Volumul unei firme mici e acoperit ușor; Postgres și FastAPI scalează. (−) Fără paginare; poze în răspunsuri; pool-ul de conexiuni nereglat pentru serverless; limitele Vercel la importuri. |
| Pregătirea pentru producție | **30** | (−) Munca e nemerge-uită; producția e vulnerabilă; fără backup, medii separate, monitorizare, domeniu sau CI. |
| Pregătirea pentru integrarea AI | **25** | (+) API JSON clar, date structurate pentru oferte. (−) Nu există date financiare reale, procese de fundal, stocare de fișiere, permisiuni doar-citire sau jurnal de audit. |

**[NECUNOSCUT]:** performanța sub încărcare (netestată) și comportamentul pe iOS vechi (A15, nevalidat).

---

## 12. Roadmap de dezvoltare

### Etapa 0 – Critic, înainte de orice altceva (zile)

1. **Imediat:** închiderea vulnerabilității critice din producție (7.1): `JWT_SECRET_KEY` în Vercel Production sau oprirea deployment-ului de producție.
2. Proprietarul testează PDF-ul pe ramura de test și șterge datele de test. Urmează merge PR #1 în `main`.
3. Depozit privat nou + reconectarea Vercel (10.1).
4. Ramură Neon separată pentru Preview (10.3).
5. Backup automat zilnic, cu restaurare testată o dată.
6. CI minim: pytest, vitest, build pe fiecare PR. Versiuni fixate în `package.json`.

### Etapa 1 – Stabilitate și securitate (1–2 săptămâni)

- Etapa 2 din audit: S4, S6, S8, S9, S12; A5, A6, A7, A8, A9, A11, A13; B3, B4, B9, B10, B6.
- Fus orar Europe/Bucharest peste tot. Paginare.
- Teste API pentru roluri și pentru fluxul ofertelor.
- **Dependență:** etapa 0.

### Etapa 2 – Calcul de preț pe costuri reale (2–3 săptămâni)

- F1–F12: costul omului calculat din salariul brut (CAM, concedii, sărbători, boală, bonuri), grad de ocupare lunar, cheltuieli fără TVA cu marcaj pentru costurile fără TVA, regula de 50% la mașinile cu folosință mixtă, spor de noapte pe ore, CASS pe dividende ca sumă fixă anuală.
- Setări fiscale centrale, cu dată de verificare, citite de calculator.
- Test automat de paritate TS/Python, sau mutarea calculului doar pe server.
- **Dependență:** etapa 1 (teste), confirmarea contabilei pentru valorile fiscale.

### Etapa 3 – Date operaționale reale (1–2 luni)

- Cheltuieli recurente (modul), registru de echipamente, costul flotei pe km din modulul Flotă.
- Angajați cu documente și alerte (macheta Angajați); notificări e-mail sau push pentru termene.
- Pontaje; marja reală pe lucrare (cost real vs. ofertă).
- **Dependență:** etapa 2 (modelul de cost).

### Etapa 4 – Director financiar AI, doar citire (2–3 luni, incremental)

- Ordinea din 8.4.
- **Dependențe:** stocare de fișiere, procese de fundal, permisiuni doar-citire, DPA cu furnizorul AI, etapa 3 (pentru corelarea cu prețurile).

### Etapa 5 – Opțional

- Domeniu propriu.
- Trimiterea ofertelor pe e-mail.
- e-Factura (doar citire la început).
- Contracte lunare cu recurență.
- KPI avansați.
- Aplicație instalabilă (PWA).
- Rapoarte de management automate.

**Probleme critice:** etapa 0 și S4, S6, S8 din etapa 1. **Restul este funcțional sau opțional** și poate fi reordonat după prioritățile firmei (proprietarul a indicat ca priorități flota, ofertele, clienții și, mai târziu, echipele).

---

## Anexa A – Rutele API (cod, `f467c7c`)

| Metodă | Rută | Acces |
|---|---|---|
| POST | /api/auth/login | public |
| GET | /api/auth/me | autentificat |
| POST | /api/auth/forgot-password ; /api/auth/reset-password | public (răspuns identic, link folosit o singură dată) |
| POST | /api/auth/change-password ; /api/auth/logout-all | autentificat |
| GET, POST | /api/clients | admin, agent |
| GET, PUT, DELETE | /api/clients/{id} (DELETE `?permanent=true` = ștergere definitivă) | admin, agent |
| GET | /api/clients/{id}/summary | admin, agent |
| POST | /api/clients/{id}/locations | admin, agent |
| PUT | /api/clients/{id}/locations/{loc} | admin, agent |
| GET | /api/locations | admin, agent |
| PUT | /api/locations/{id} | admin, manager, agent (cu verificarea proprietarului) |
| GET, POST | /api/opportunities ; PUT /api/opportunities/{id} | admin, agent |
| POST | /api/quotes/calculate | admin, manager, agent |
| GET, POST | /api/quotes ; GET, PUT, DELETE /api/quotes/{id} | admin, manager, agent (agentul vede doar ofertele create de el) |
| PUT | /api/quotes/{id}/status ; POST /api/quotes/{id}/execute | admin, manager, agent (filtrat) |
| GET | /api/products | admin, manager, agent |
| POST, PUT | /api/products[/{id}] | admin, manager |
| GET, POST | /api/orders ; PUT /api/orders/{id}/status | admin, manager, agent |
| GET | /api/services ; /api/services/teams ; /api/services/requests | autentificat (filtrat pe rol) |
| POST | /api/services | admin, manager (verificare în corpul funcției) |
| GET | /api/services/planning-clients ; /api/services/{id}/available-employees | admin, manager |
| POST, DELETE | /api/services/{id}/assignments[/{employee}] | admin, manager |
| GET | /api/services/available ; POST /api/services/{id}/requests | employee |
| PUT | /api/services/requests/{id} | admin, manager |
| PUT | /api/services/{id}/status | admin, manager; team_lead doar pe lucrările lui; employee refuzat |
| DELETE | /api/services/{id} | admin, manager |
| GET, POST | /api/fleet/vehicles ; GET, PUT, DELETE /api/fleet/vehicles/{id} | admin |
| POST, PUT, DELETE | /api/fleet/vehicles/{id}/reminders[/{rid}] | admin |
| GET | /api/dashboard/manager | admin, agent |
| GET | /api/dashboard/agent-activity ; /api/dashboard/sales-summary | admin, agent (verificare în corpul funcției) |
| GET, PUT | /api/settings/pricing | admin |
| GET, POST | /api/users ; PUT /api/users/{id} | GET: admin, manager ; POST/PUT: admin |
| GET | /api/setup/status ; POST /api/setup | public (POST se închide după primul utilizator) |
| GET | /api/setup/schema ; POST /api/setup/upgrade | admin |
| GET | /health ; /api/health/db | public (fără date sensibile) |

## Anexa B – Glosar

| Termen | Explicație |
|---|---|
| CAM | Contribuția asiguratorie pentru muncă, 2,25%, plătită de angajator |
| CASS | Contribuția la sănătate, 10% |
| CAS | Contribuția la pensie, 25% |
| Micro | Regimul microîntreprinderilor: 1% din venituri |
| Impozit pe profit | 16% din profit |
| Preview / Production | Mediile Vercel: test (pe ramuri) și producție (pe `main`) |
| PR | Pull request: cerere de unire a unei ramuri în `main` |
| JWT | Tokenul de sesiune semnat |
| SRI | Subresource Integrity: amprenta care garantează că un fișier încărcat din alt site nu a fost modificat |
| IDOR | Acces la datele altcuiva prin schimbarea unui ID în cerere |
| PITR | Point-in-time recovery: restaurarea bazei de date la un moment anterior |
| DPA | Data Processing Agreement: contractul de prelucrare a datelor cu un furnizor |
