# Employee Scheduling Design

## Scop

InovaClean adauga rolul `employee` si planificarea angajatilor individuali pe lucrari. Adminul si managerul pot asigna direct angajati si aproba sau respinge cereri. Angajatul vede lucrarile proprii si poate solicita asignarea la lucrari viitoare, cu motiv obligatoriu.

## Drepturi

- `admin`: acces complet.
- `manager`: acces operational la calendar, servicii, comenzi si utilizatori; fara Dashboard, Parc Auto, Oportunitati, Clienti si Setari.
- `employee`: vede calendarul lucrarilor proprii si lucrarile disponibile, plus cererile proprii.
- Rolurile existente raman disponibile.

## Date

`service_job_assignments` leaga o lucrare de un angajat asignat efectiv. `service_assignment_requests` stocheaza solicitarile angajatilor cu motiv, status, aprobator si momentul procesarii.

## Reguli

Asignarea directa si aprobarea cererii sunt refuzate daca angajatul are o alta lucrare care se suprapune in interval. Raspunsul API include lucrarea conflictuala si intervalul. Cererile respinse raman in istoric.

## Interfata

Pagina Servicii devine calendar operational. Adminul si managerul vad lucrarile, angajatii asignati, disponibilitatea in interval si cererile in asteptare. Angajatul vede agenda proprie si poate trimite cereri motivate.

