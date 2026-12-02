import { useEffect, useState } from "react";

interface GalleryItem {
  id: string;
  title: string;
  tone: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  { id: "reception", title: "Recepcja", tone: "lobby" },
  { id: "restaurant", title: "Restauracja", tone: "restaurant" },
  { id: "wellness", title: "Strefa wellness", tone: "wellness" },
  { id: "pool", title: "Basen", tone: "pool" },
  { id: "garden", title: "Taras i ogród", tone: "garden" },
];

/**
 * Zdjęcia są wykrywane przy buildzie — wystarczy wrzucić pliki do
 * `src/assets/gallery/<kategoria>/`, bez zmian w kodzie.
 */
const galleryFiles = import.meta.glob(
  "../assets/gallery/*/*.{jpg,jpeg,png,webp,avif}",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;

const IMAGES_BY_CATEGORY: Record<string, string[]> = {};
for (const path of Object.keys(galleryFiles).sort()) {
  const category = path.match(/gallery\/([^/]+)\//)?.[1];
  if (!category) continue;
  (IMAGES_BY_CATEGORY[category] ??= []).push(galleryFiles[path]);
}

function imagesFor(id: string): string[] {
  return IMAGES_BY_CATEGORY[id] ?? [];
}

function GalleryPage() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  useEffect(() => {
    if (!selected) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  const selectedImages = selected ? imagesFor(selected.id) : [];

  return (
    <section className="page gallery-page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Galeria</p>
          <h1 className="page-title">Zobacz hotel od środka</h1>
          <p className="page-subtitle">
            Wybrane przestrzenie hotelu Agat — od recepcji i pokoi, przez
            restaurację, aż po strefę wellness i ogród.
          </p>
        </div>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item, index) => {
            const images = imagesFor(item.id);
            const cover = images[0];

            return (
              <button
                key={item.id}
                type="button"
                className={`gallery-tile gallery-tile--${item.tone}${
                  index === 0 ? " gallery-tile--featured" : ""
                }`}
                onClick={() => setSelected(item)}
                aria-label={`Powiększ: ${item.title}`}
              >
                {cover ? (
                  <img
                    className="gallery-tile__image"
                    src={cover}
                    alt={item.title}
                    loading="lazy"
                  />
                ) : (
                  <span className="gallery-tile__pattern" aria-hidden="true" />
                )}
                <span className="gallery-tile__caption">
                  <span className="gallery-tile__title">{item.title}</span>
                  <span className="gallery-tile__hint">
                    Kliknij, aby powiększyć
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div
          className="gallery-modal"
          role="presentation"
          onClick={() => setSelected(null)}
        >
          <div
            className="gallery-modal__content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-modal__close"
              onClick={() => setSelected(null)}
              aria-label="Zamknij podgląd"
              autoFocus
            >
              ×
            </button>

            {selectedImages.length > 0 ? (
              <div className="gallery-modal__images">
                {selectedImages.map((src, index) => (
                  <img
                    key={src}
                    src={src}
                    alt={`${selected.title} — zdjęcie ${index + 1}`}
                  />
                ))}
              </div>
            ) : (
              <div
                className={`gallery-modal__visual gallery-tile--${selected.tone}`}
              >
                <span className="gallery-tile__pattern" aria-hidden="true" />
              </div>
            )}

            <h2 id="gallery-modal-title" className="gallery-modal__title">
              {selected.title}
            </h2>

            {selectedImages.length === 0 && (
              <p className="gallery-modal__note">
                Zdjęcia dla tej kategorii pojawią się po dodaniu plików do
                <code> src/assets/gallery/{selected.id}/</code>.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default GalleryPage;
