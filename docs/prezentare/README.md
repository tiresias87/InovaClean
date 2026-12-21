# Prezentarea interfeței (date simulate)

`Innova Clean - Prezentare aplicatie.pdf`: 20 de pagini A4 orizontale, 19.12.2026.
Ecranele sunt reconstruite fidel după designul aplicației și umplute cu date fictive. Nu sunt capturi din aplicația live.
Unele ecrane (Angajați, Setări extinse, panoul grafic) arată funcții propuse, nu implementate.
Eticheta de pe fiecare pagină arată stadiul modulului.

Regenerare (necesită Python + Playwright + Chrome):
1. `python3 screens.py > list.txt` (generează `html/`; imaginile se iau din `img/`: logo-ul și pozele din `frontend/public`)
2. `python3 shoot.py` (capturi în `shots/`)
3. `python3 build_pdf.py` (PDF-ul final)
