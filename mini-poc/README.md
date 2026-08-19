# Mini-POC – System Rezerwacji Wizyt
## Serwis Rezerwacji Wizyt ↔ Serwis Harmonogramów Lekarzy

---

## Co tu jest?

Dwa niezależne serwisy NestJS komunikujące się przez HTTP:

- **Serwis Harmonogramów** (port 3001) – przechowuje dostępne terminy lekarzy
- **Serwis Rezerwacji** (port 3000) – przyjmuje żądanie rezerwacji, pyta Serwis Harmonogramów czy termin jest wolny, zapisuje rezerwację

---

## Krok 1 – Zainstaluj Node.js (jeśli nie masz)

Pobierz i zainstaluj ze strony: https://nodejs.org  
Wybierz wersję **LTS** (np. 20.x).

Sprawdź po instalacji:
```
node --version
npm --version
```
Powinno wyświetlić numery wersji.

---

## Krok 2 – Zainstaluj zależności

Otwórz **dwa osobne terminale** (cmd / PowerShell / Terminal).

**Terminal 1 – Serwis Harmonogramów:**
```
cd serwis-harmonogramow
npm install
```

**Terminal 2 – Serwis Rezerwacji:**
```
cd serwis-rezerwacji
npm install
```

---

## Krok 3 – Uruchom oba serwisy

**Terminal 1:**
```
cd serwis-harmonogramow
npm start
```
Zobaczysz: `✅ Serwis Harmonogramów Lekarzy działa na http://localhost:3001`

**Terminal 2:**
```
cd serwis-rezerwacji
npm start
```
Zobaczysz: `✅ Serwis Rezerwacji Wizyt działa na http://localhost:3000`

---

## Krok 4 – Testowanie

Do testowania użyj narzędzia **Postman** (https://postman.com) lub rozszerzenia
**Thunder Client** w VS Code. Możesz też użyć przeglądarki dla żądań GET.

---

### TEST 1 – Health-check obu serwisów

Otwórz w przeglądarce:
- http://localhost:3001/health  →  `{ "status": "ok", "serwis": "Serwis Harmonogramów Lekarzy" }`
- http://localhost:3000/health  →  `{ "status": "ok", "serwis": "Serwis Rezerwacji Wizyt" }`

---

### TEST 2 – Udana rezerwacja

**POST** `http://localhost:3000/rezerwacja`  
Body (JSON):
```json
{
  "pacjent_id": "pacjent-123",
  "lekarza_id": "lekarz-1",
  "termin": "2025-06-10 09:00"
}
```
Oczekiwana odpowiedź:
```json
{
  "sukces": true,
  "wiadomosc": "Wizyta zarezerwowana pomyślnie",
  "rezerwacja": {
    "id": "REZ-...",
    "pacjent_id": "pacjent-123",
    "lekarza_id": "lekarz-1",
    "termin": "2025-06-10 09:00"
  }
}
```

---

### TEST 3 – Termin zajęty / niedostępny

**POST** `http://localhost:3000/rezerwacja`
```json
{
  "pacjent_id": "pacjent-456",
  "lekarza_id": "lekarz-1",
  "termin": "2025-06-10 13:00"
}
```
Oczekiwana odpowiedź:
```json
{
  "sukces": false,
  "blad": "TERMIN_NIEDOSTEPNY",
  "wiadomosc": "Termin jest zajęty lub nie istnieje w harmonogramie",
  "dostepneTerminy": ["2025-06-10 09:00", "2025-06-10 10:00", "2025-06-10 11:00"]
}
```

---

### TEST 4 – Obsługa błędu (serwis niedostępny)

**Zatrzymaj Serwis Harmonogramów** (Ctrl+C w Terminalu 1), a następnie wyślij:

**POST** `http://localhost:3000/rezerwacja`
```json
{
  "pacjent_id": "pacjent-789",
  "lekarza_id": "lekarz-1",
  "termin": "2025-06-10 09:00"
}
```
Oczekiwana odpowiedź:
```json
{
  "sukces": false,
  "blad": "SERWIS_NIEDOSTEPNY",
  "wiadomosc": "Serwis Harmonogramów Lekarzy jest aktualnie niedostępny. Spróbuj ponownie później."
}
```

---

### TEST 5 – Pobierz listę rezerwacji

**GET** `http://localhost:3000/rezerwacje`

---

## Dostępne dane testowe (Serwis Harmonogramów)

| lekarza_id | Dostępne terminy |
|---|---|
| lekarz-1 | 2025-06-10 09:00, 2025-06-10 10:00, 2025-06-10 11:00 |
| lekarz-2 | 2025-06-10 14:00, 2025-06-10 15:00 |
| lekarz-3 | (brak wolnych terminów) |
| lekarz-999 | (lekarz nie istnieje) |

---

## Struktura projektu

```
mini-poc/
├── serwis-harmonogramow/       ← PORT 3001
│   ├── src/
│   │   ├── main.ts             ← uruchomienie serwisu
│   │   ├── app.module.ts       ← moduł NestJS
│   │   ├── app.controller.ts   ← endpointy: GET /health, GET /harmonogram
│   │   └── app.service.ts      ← logika: sprawdzanie dostępności terminów
│   ├── package.json
│   └── tsconfig.json
│
└── serwis-rezerwacji/          ← PORT 3000
    ├── src/
    │   ├── main.ts             ← uruchomienie serwisu
    │   ├── app.module.ts       ← moduł NestJS
    │   ├── app.controller.ts   ← endpointy: GET /health, GET /rezerwacje, POST /rezerwacja
    │   └── app.service.ts      ← logika: HTTP call + obsługa błędu/timeoutu + zapis
    ├── package.json
    └── tsconfig.json
```

---

## Co demonstruje ten POC?

✅ **2 niezależne usługi** – każda działa jako osobny proces na osobnym porcie  
✅ **Komunikacja HTTP między serwisami** – Serwis Rezerwacji wywołuje Serwis Harmonogramów  
✅ **Obsługa błędu** – gdy serwis jest niedostępny (ECONNREFUSED)  
✅ **Obsługa timeoutu** – gdy serwis nie odpowiada w 3 sekundy (ECONNABORTED)  
✅ **Demonstracja wywołania między usługami** – widoczne w logach w terminalu  
✅ **Health-check** – endpoint /health na każdym serwisie
