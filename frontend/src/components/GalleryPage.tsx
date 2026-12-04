import { useCallback, useEffect, useState } from "react";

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
  const [index, setIndex] = useState(0);

  const images = selected ? imagesFor(selected.id) : [];
  const count = images.length;

  const close = useCallback(() => setSelected(null), []);

  const open = (item: GalleryItem) => {
    setSelected(item);
    setIndex(0);
  };

  const go = useCallback(
    (delta: number) => {
      setIndex((current) => {
        if (count === 0) return 0;
        return (current + delta + count) % count;
      });
    },
    [count],
  );

  useEffect(() => {
    if (!selected) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected, close, go]);

  return (
    <section className="page gallery-page">
      <div className="container">
        <div className="page-header">
          <p className="eyebrow">Galeria</p>
          <h1 className="page-title">Zobacz hotel od środka</h1>
          <p className="page-subtitle">
            Wybrane przestrzenie hotelu Agat — od recepcji, przez restaurację,
            aż po strefę wellness i ogród.
          </p>
        </div>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item, itemIndex) => {
            const images = imagesFor(item.id);
            const cover = images[0];

            return (
              <button
                key={item.id}
                type="button"
                className={`gallery-tile gallery-tile--${item.tone}${
                  itemIndex === 0 ? " gallery-tile--featured" : ""
                }`}
                onClick={() => open(item)}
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
                    {images.length > 1
                      ? `${images.length} zdjęć · kliknij, aby powiększyć`
                      : "Kliknij, aby powiększyć"}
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
          onClick={close}
        >
          <div
            className="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="gallery-modal__close"
              onClick={close}
              aria-label="Zamknij podgląd"
              autoFocus
            >
              ×
            </button>

            {count > 0 ? (
              <div className="gallery-lightbox__stage">
                {count > 1 && (
                  <button
                    type="button"
                    className="gallery-lightbox__nav gallery-lightbox__nav--prev"
                    onClick={() => go(-1)}
                    aria-label="Poprzednie zdjęcie"
                  >
                    ‹
                  </button>
                )}

                <img
                  className="gallery-lightbox__image"
                  src={images[index]}
                  alt={`${selected.title} — zdjęcie ${index + 1} z ${count}`}
                />

                {count > 1 && (
                  <button
                    type="button"
                    className="gallery-lightbox__nav gallery-lightbox__nav--next"
                    onClick={() => go(1)}
                    aria-label="Następne zdjęcie"
                  >
                    ›
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`gallery-lightbox__stage gallery-tile--${selected.tone}`}
              >
                <span className="gallery-tile__pattern" aria-hidden="true" />
              </div>
            )}

            <div className="gallery-lightbox__bar">
              <h2
                id="gallery-lightbox-title"
                className="gallery-lightbox__title"
              >
                {selected.title}
              </h2>

              {count > 0 && (
                <span className="gallery-lightbox__counter">
                  {index + 1} / {count}
                </span>
              )}
            </div>

            {count > 1 && (
              <div className="gallery-lightbox__thumbs">
                {images.map((src, thumbIndex) => (
                  <button
                    key={src}
                    type="button"
                    className={`gallery-lightbox__thumb${
                      thumbIndex === index
                        ? " gallery-lightbox__thumb--active"
                        : ""
                    }`}
                    onClick={() => setIndex(thumbIndex)}
                    aria-label={`Pokaż zdjęcie ${thumbIndex + 1}`}
                    aria-current={thumbIndex === index}
                  >
                    <img src={src} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {count === 0 && (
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
