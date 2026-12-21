# Analiza calculului de preț: costuri și taxe (15.12.2026)

Scop: prețurile din calculator să acopere toate categoriile mari de cost, ca firma să nu rămână descoperită.
Nu urmărim precizia la virgulă. Valorile fiscale sunt luate din ghiduri ANAF, din OUG 8/2026 și OUG 89/2025,
din KPMG Tax Card 2026 și din presa de specialitate. **Trebuie confirmate de contabilă.**
Textul consolidat al Codului fiscal (legislatie.just.ro) nu a putut fi consultat direct.

## Concluzie
Impozitele firmei sunt aplicate corect: profit 16%, micro 1%, TVA 21%, dividende 16%.
Riscul principal e costul personalului, introdus manual ca o singură cifră („Cost om / zi”).
Acesta e probabil subestimat cu 14–48%, după ce cifră se introduce.

## Costul real al unui om (decembrie 2026)
- Salariu minim brut 4.325 lei (HG 146/2026, din 01.07.2026) + CAM 2,25% = **4.422 lei/lună**, adică 53.068 lei/an.
- Zile efectiv lucrate în 2027: 261 zile lucrătoare − 9 sărbători în zile lucrătoare − 20 concediu − ~3 boală = **229 zile**.
- **Cost pe zi lucrată ≈ 232 lei** (salariu minim); ≈ 268 lei la 5.000 lei brut.
- La un grad de ocupare de 80% (zile plătite cu lucrări), costul pe zi facturată ajunge la ~290 lei; la 70%, la ~331 lei.
- De adăugat după caz: bonuri de masă (max. 45 lei/zi, fără CAM), spor de noapte (min. +25% pe orele 22–06),
  ore suplimentare (min. +75% dacă nu se compensează cu timp liber), medicina muncii și SSM/PSI.
- Scutirea de 200 lei la salariul minim expiră pe 31.12.2026. Există un proiect, neadoptat la 15.12.2026, care ar prelungi-o.

## Ce lipsește sau e parțial în calculator
| # | Problemă | Impact |
|---|---|---|
| F1 | „Cost om / zi” fără CAM, concedii, sărbători, boală | −14% (dacă se introduce brutul) până la −48% (netul) |
| F2 | Zilele plătite fără lucrări nu sunt incluse în costul salariilor | +25–45% la ocupare de 70–80% |
| F3 | TVA-ul e scăzut din toate costurile fixe, inclusiv din cele fără TVA (asigurări, taxe locale, comisioane bancare, chirie de la persoană fizică, unde se mai reține 8% impozit) | Costurile fixe subestimate |
| F4 | Mașinile cu folosință mixtă au doar 50% TVA și cheltuială deductibilă, fără foi de parcurs | Motorină ~+10% |
| F5 | Costurile mașinii (RCA, ITP, rovinietă, service, anvelope, impozit) nu au câmp; datele există în modulul Flotă | Variabil |
| F6 | Coeficientul de noapte se aplică pe toată manopera | Supra- sau subestimare |
| F7 | CASS pe dividende (asociat) lipsește: în 2026 e o sumă fixă pe an, în trepte de 6/12/24 salarii minime (2.430–9.720 lei) | Mic, dar real |
| F8 | Bonuri de masă, medicina muncii, SSM fără câmp | +45 lei/om/zi cu bonuri |
| F9 | Setările de preț salvate nu sunt citite de calculator | Valorile implicite trebuie schimbate în cod |
| F10 | Valorile fiscale sunt scrise în cod, fără dată de verificare | Risc de valori depășite |

## Schimbări propuse (neimplementate)
1. Calcul automat al costului omului din salariul brut, plus grad de ocupare lunar.
2. Toate cheltuielile introduse fără TVA; costurile fixe împărțite în „cu TVA” și „fără TVA”; bifă pentru mașina cu folosință mixtă.
3. Cost pe km pentru fiecare mașină, din modulul Flotă.
4. Spor de noapte aplicat doar pe orele de noapte.
5. Parametri fiscali în Setări, cu data verificării, citiți de calculator.

## De întrebat contabila
Dacă cifra de afaceri pe 2026 rămâne sub 100.000 euro (aproximativ 510.000 lei) și firma are cel puțin un angajat,
revenirea la regimul de microîntreprindere (1% din venituri) din 01.01.2027 ar putea fi posibilă.
E o deducție, neconfirmată.

## Surse
- OUG 89/2025: https://static.anaf.ro/static/10/Anaf/legislatie/OUG_89_2025.pdf
- OUG 8/2026: https://static.anaf.ro/static/10/Anaf/legislatie/OUG_8_2026.pdf
- ANAF Galați – microîntreprinderi: https://static.anaf.ro/static/10/Galati/micro.pdf
- ANAF Timiș – dividende și CASS: https://static.anaf.ro/static/10/Timisoara/Timis/Tratamentul_fiscal.pdf
- ANAF Brașov – modificări 2026: https://static.anaf.ro/static/10/Brasov/Brasov/modificari_fiscale_2026.pdf
- ANAF Galați – cheltuieli auto: https://static.anaf.ro/static/10/Galati/Vrancea/Deduct-ch-auto.pdf
- ANAF Cluj – chirii: https://static.anaf.ro/static/10/Cluj/cj_chirii_20mai2025.pdf
- KPMG Tax Card 2026: https://assets.kpmg.com/content/dam/kpmgsites/ro/pdf/2026/tax-card-2026-RO.pdf.coredownload.inline.pdf
- ITM – timpul de muncă: https://www.inspectiamuncii.ro/documents/66402/201782/Timpul+de+munca+si+de+odihna.pdf/988b2715-d51b-4bc0-ae71-9956947248de
- HG 146/2026 (startupcafe): https://startupcafe.ro/salariu-minim-2026-in-monitorul-oficial-hg-146-96219
