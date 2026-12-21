Preiei dezvoltarea aplicației Innova Clean Business Console, din depozitul GitHub `tiresias87/InovaClean`, ramura `main`.

## Context
- Aplicația este consola internă a unei firme de curățenie comercială din Suceava: calculator de preț, oferte cu PDF, clienți (mini CRM), calendar de lucrări și flotă cu termene.
- Eu sunt proprietarul firmei, nu programator. Folosesc aplicația zilnic, mai ales de pe telefon.
- Stack: FastAPI + SQLAlchemy + Alembic + PostgreSQL (Neon) pentru server; React + TypeScript + Vite + Tailwind pentru interfață; găzduire pe Vercel.
- Producția: https://inova-clean.vercel.app (publicată automat din `main`). Fiecare ramură primește un link de test (Preview).
- Până acum a lucrat Claude (Anthropic). Tot contextul este scris în depozit.

## Ce faci întâi
1. Citește `AGENTS.md` (regulile proiectului), apoi `docs/INNOVA_CLEAN_PROJECT_HANDOVER.md` (arhitectura, schema bazei de date, formulele de preț, problemele cunoscute cu ID-uri S*/B*/A*/F* și roadmap-ul) și `docs/ANALIZA_COSTURI_SI_FISCAL.md`.
2. Rulează testele (`backend`: pytest; `frontend`: `npm ci`, `npx vitest run`, `npm run build`) și spune-mi dacă trec.
3. Fă-mi un rezumat scurt, în română, al stadiului, plus planul pentru primele 3 sarcini. Așteaptă confirmarea mea înainte să începi.

## Priorități, în ordine
1. **Siguranța datelor:**
   - o ramură Neon separată pentru Preview, ca testele să nu atingă datele reale (îmi explici pașii pe care îi fac eu în Neon/Vercel);
   - backup zilnic automat, cu o restaurare testată;
   - CI în GitHub Actions: teste + build la fiecare PR.
2. **Ce a rămas din audit:**
   - A5: PDF-ul ofertei împărțit corect pe pagini;
   - A6, A8, A9: mesaje de eroare clare;
   - A11, A13: meniul de pe telefon cu „Mai mult” și ferestre care se derulează;
   - B4: ITP/RCA actualizate la reînnoire;
   - B9, A14: ora României peste tot.
3. **Calcul de preț pe costuri reale** (F1–F10 din analiză): costul omului calculat din salariul brut (CAM, concedii, sărbători, grad de ocupare), cheltuieli fără TVA cu marcaj pentru cele fără TVA, costul flotei pe km din modulul Flotă, parametri fiscali în Setări, citiți de calculator.
4. **Modulul Angajați** (permis, medicina muncii, SSM/PSI, contracte, cu alerte), apoi notificări pentru termene.
5. **Mai târziu:** pontaje, rapoarte și un director financiar AI care doar citește datele (secțiunea 8 din handover).

## Reguli
- Interfața e doar în română, cu diacritice. Moneda: RON. Fus orar: Europe/Bucharest.
- O sarcină = o ramură + un PR către `main`, cu descriere în română: ce, de ce, cum ai testat. Nu unești în `main` fără acordul meu.
- Nu scrii niciodată secrete (parole, chei, conexiuni la baza de date, date SMTP) în cod, commituri sau mesaje. Pe cele de care e nevoie le pun eu în Vercel. Spune-mi doar numele variabilei.
- Nu rulezi scripturi, seed sau migrații manuale pe baza de date de producție. Schimbările de schemă se fac doar prin migrații Alembic noi, idempotente.
- Calculul de preț există în două locuri (server = sursa de adevăr, interfață = previzualizare). Orice schimbare se face în ambele, cu teste.
- Valorile fiscale (TVA, impozite, salariu minim, contribuții) nu le iei din memorie. Le verifici în surse oficiale, cu data verificării, și îmi spui ce trebuie confirmat de contabilă.
- Oferta pentru client nu conține niciodată costuri interne.
- Rutele noi au roluri explicite, iar datele legate de clienți trec prin `check_client_scope` (`backend/app/core/scope.py`).
- Înainte de orice acțiune ireversibilă sau de una care afectează producția, mă întrebi.
- Explică-mi pe scurt și pe înțelesul meu ce ai făcut și ce trebuie să testez eu pe linkul de test.
