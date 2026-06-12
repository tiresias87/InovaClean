# InovaClean Design

## Scop

InovaClean este un MVP operational pentru o companie romaneasca de servicii de curatenie. Aplicatia acopera autentificare locala, CRM, oportunitati, calculator de ofertare, comenzi, planificare servicii, parc auto, dashboard managerial si administrare utilizatori.

## Arhitectura

Aplicatia este un monorepo cu backend FastAPI si frontend React/Vite. Backend-ul expune API-uri JSON protejate cu JWT, foloseste PostgreSQL prin SQLAlchemy 2.x si migreaza schema cu Alembic. Logica financiara sta in `app/services/pricing_service.py`, iar rutele raman subtiri.

Frontend-ul foloseste React, TypeScript si Tailwind CSS. Experienta este dashboard-first, dark mode, responsive, cu sidebar pe desktop si tab bar jos pe mobil. Utilitarul frontend de pricing ofera preview rapid, dar backend-ul ramane sursa de adevar pentru calcul si salvare.

## Date si acces

Rolurile sunt `admin`, `manager`, `agent`, `team_lead`. Admin si manager vad toate datele operationale. Agentii vad si modifica datele proprii. Team lead vede serviciile asignate si poate marca finalizarea.

## MVP

MVP-ul livreaza CRUD pragmatic pentru clienti, locatii, oportunitati, produse, comenzi, servicii, flota, utilizatori si setari. Dashboard-ul agrega date reale. Seed-ul creeaza conturi demo si date reprezentative.

