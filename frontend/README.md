# Agat Hotel — frontend

Frontend aplikacji hotelu Agat: React + TypeScript + Vite + Babylon.js.

## Uruchamianie

```bash
npm install
npm run dev
```

## Skrypty

```bash
npm run dev      # serwer developerski Vite
npm run build    # typecheck + build produkcyjny do dist/
npm run preview  # podgląd builda produkcyjnego
npm run lint     # ESLint
```

## Wdrożenie

Vercel:

- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Brak zmiennych środowiskowych

Aplikacja nie wymaga backendu. Formularze rezerwacji i kontaktu są demonstracyjne.
