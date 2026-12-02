# Galeria — zdjęcia

Ten katalog przechowuje zdjęcia używane w zakładce **Galeria**.

## Struktura

Każda kategoria to osobny podkatalog:

```text
gallery/
├── reception/
├── restaurant/
├── wellness/
├── pool/
└── garden/
```

## Jak dodać zdjęcia

1. Wrzuć pliki do podkatalogu wybranej kategorii.
2. Obsługiwane rozszerzenia: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`.
3. Nazwy plików są dowolne — zdjęcia są wykrywane automatycznie przy buildzie
   (`import.meta.glob`) i sortowane alfabetycznie.
4. Pierwsze zdjęcie w katalogu staje się okładką kafelka; wszystkie są widoczne
   w podglądzie po kliknięciu.

Jeśli dana kategoria nie ma jeszcze żadnego zdjęcia, w galerii wyświetla się
dotychczasowy kafel z gradientem. Nie trzeba niczego dopisywać w kodzie.
