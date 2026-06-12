# Pricing Console Parity Design

## Scop

Pagina Calculator Ofertare din InovaClean va reproduce functionalitatea din `innova-clean-console (1).html` in React, integrata cu autentificarea, CRM-ul si salvarea ofertelor existente.

## Arhitectura

Motorul frontend ramane in `frontend/src/utils/pricing.ts` pentru preview instant si este aliniat cu `backend/app/services/pricing_service.py`, sursa de adevar la calcul API si salvare. Scenariile si comenzile consolei sunt functii pure testabile, separate de pagina React.

## Interfata

Pagina include tip lucrare, hinturi, incluziuni, toate intrarile financiare, KPI-uri, breakdown cu bare, scenarii clickabile, consola operationala, actiuni rapide, salvare oferta si print/PDF prin `window.print()`.

## Formule

Formulele din referinta sunt aceleasi cu backend-ul existent: benchmark, zile echivalente, manopera, consumabile, transport, overhead, amortizare, risc, cost intern, variabil din pret, recomandat calculat invers, break-even, impozit firma, profit net, TVA separat si cash dupa dividende.

