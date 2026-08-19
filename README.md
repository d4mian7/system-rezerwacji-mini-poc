# System rezerwacji wizyt — mini-POC (mikroserwisy NestJS)

Proof-of-concept komunikacji między dwiema niezależnymi usługami HTTP:

- **Serwis Harmonogramów** (port 3001) — przechowuje dostępne terminy lekarzy,
- **Serwis Rezerwacji** (port 3000) — przyjmuje rezerwację, odpytuje Serwis
  Harmonogramów o dostępność terminu i zapisuje wizytę.

Poza szczęśliwą ścieżką POC demonstruje obsługę awarii zależnego serwisu:
niedostępność (`ECONNREFUSED`), timeout (3 s, `ECONNABORTED`) oraz health-check
na obu usługach.

**Stack:** NestJS 10 · TypeScript · ts-node

## Szybki start

```bash
# terminal 1
cd mini-poc/serwis-harmonogramow && npm install && npm start

# terminal 2
cd mini-poc/serwis-rezerwacji && npm install && npm start
```

Pełna instrukcja krok po kroku, scenariusze testowe (udana rezerwacja, termin
zajęty, serwis niedostępny) i dane testowe: **[mini-poc/README.md](mini-poc/README.md)**.
