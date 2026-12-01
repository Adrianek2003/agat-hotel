# agat-hotel

Frontendowa aplikacja webowa dla hotelu Agat zbudowana w React, TypeScript,
Vite i Babylon.js. Projekt jest hostowany na Vercel i nie wymaga backendu ani
bazy danych.

## Funkcje

- interaktywna scena 3D hotelu (Babylon.js) z obracaniem i przybliżaniem kamery,
- klikalne okna pokoi z podświetleniem i panelem szczegółów,
- osobna wizualizacja 3D każdego pokoju (Standard, Deluxe, Apartament),
- lista pokoi z filtrem dostępności,
- galeria z podglądem powiększenia,
- strona kontaktu z walidacją formularza,
- demonstracyjna rezerwacja z wyliczeniem liczby nocy i kosztu,
- wspólny layout, nawigacja i responsywny interfejs.

Formularze rezerwacji i kontaktu działają wyłącznie po stronie przeglądarki —
dane nie są wysyłane na serwer ani trwale zapisywane.

## Struktura projektu

```text
agat-hotel/
└── frontend/        # React + Vite + TypeScript + Babylon.js
```

## Uruchamianie lokalne

```bash
cd frontend
npm install
npm run dev
```

Aplikacja będzie dostępna pod adresem wyświetlonym przez Vite (domyślnie
`http://localhost:5173`).

## Build produkcyjny

```bash
cd frontend
npm run build
npm run preview
```

Wynik trafia do `frontend/dist`.

## Wdrożenie na Vercel

- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Zmienne środowiskowe:** brak

Projekt nie korzysta z API, więc nie trzeba ustawiać `VITE_API_URL`.

## TODO

- [x] Import silnika Babylon do projektu
- [x] Wytworzenie prostej sceny 3D
- [x] Wypracowanie spójnego interfejsu dla użytkownika
- [x] Klikalne pokoje w scenie 3D i panel szczegółów
- [x] Wizualizacja 3D poszczególnych pokoi
- [x] Hosting frontendu na Vercel
- [ ] Ewentualne podłączenie płatności lub zewnętrznego systemu rezerwacji
