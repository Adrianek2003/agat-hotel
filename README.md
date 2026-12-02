# agat-hotel

Frontendowa aplikacja webowa dla hotelu Agat zbudowana w React, TypeScript,
Vite i Babylon.js. Projekt działa bez backendu i jest przygotowany do hostingu
na Vercel.

Interfejs utrzymany jest w minimalistycznej stylistyce ciemnej zieleni ze
złotymi akcentami. Najważniejszym elementem serwisu są interaktywne wizualizacje
3D hotelu i pokoi.

## Funkcje

- strona startowa z czytelnym hero, szybkimi skrótami i wejściem do widoku 3D,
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

## Stack technologiczny

- React 19
- TypeScript
- Vite
- Babylon.js
- ESLint

## Struktura projektu

```text
agat-hotel/
└── frontend/
    ├── src/
    │   ├── components/   # widoki, layout i sceny 3D
    │   ├── data/         # dane pokoi
    │   ├── lib/          # wspólne helpery (walidacja formularzy)
    │   ├── styles/       # wspólny arkusz powłoki i stron
    │   └── assets/
    │       └── gallery/  # zdjęcia galerii (podkatalogi kategorii)
    └── public/
```

## Galeria — zdjęcia

Zdjęcia galerii są trzymane w `src/assets/gallery/<kategoria>/` — po jednym
podkatalogu na kategorię: `reception`, `restaurant`, `wellness`, `pool`,
`garden`.

Aby dodać zdjęcia, wystarczy wrzucić pliki (`.jpg`, `.jpeg`, `.png`, `.webp`,
`.avif`) do wybranego podkatalogu — galeria wykrywa je automatycznie przy
buildzie, bez zmian w kodzie. Pierwsze zdjęcie w katalogu staje się okładką
kafelka, a wszystkie są widoczne w podglądzie. Gdy kategoria nie ma jeszcze
zdjęć, wyświetla się kafel z gradientem.

## Uruchamianie lokalne

```bash
cd frontend
npm install
npm run dev
```

Aplikacja będzie dostępna pod adresem wyświetlonym przez Vite (domyślnie
`http://localhost:5173`).

## Skrypty

```bash
npm run dev      # serwer developerski Vite
npm run build    # typecheck + build produkcyjny do dist/
npm run preview  # podgląd builda produkcyjnego
npm run lint     # ESLint
```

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
- [x] Przebudowa strony startowej na prostszy layout
- [x] Spójna szata graficzna: ciemna zieleń i złoto
- [x] Hosting frontendu na Vercel
- [ ] Ewentualne podłączenie płatności lub zewnętrznego systemu rezerwacji
