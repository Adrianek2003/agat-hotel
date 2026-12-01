import "./LandingPage.css";

interface Props {
  onEnter: () => void;
  onRooms: () => void;
  onGallery: () => void;
  onContact: () => void;
  onBooking: () => void;
}

const QUICK_LINKS = [
  {
    number: "01",
    title: "Pokoje",
    description: "Sprawdź dostępność i wybierz pokój dla siebie.",
    action: "Zobacz pokoje",
  },
  {
    number: "02",
    title: "Galeria",
    description: "Zajrzyj do wnętrz i poczuj atmosferę hotelu.",
    action: "Otwórz galerię",
  },
  {
    number: "03",
    title: "Kontakt",
    description: "Masz pytanie? Jesteśmy do dyspozycji.",
    action: "Napisz do nas",
  },
];

function LandingPage({
  onEnter,
  onRooms,
  onGallery,
  onContact,
  onBooking,
}: Props) {
  const linkHandlers = [onRooms, onGallery, onContact];

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-hero__copy">
          <p className="landing-kicker">Agat Hotel · Warszawa</p>

          <h1>
            Prosty hotel.
            <br />
            <em>Niezwykłe wrażenia.</em>
          </h1>

          <p className="landing-lead">
            Poznaj Agat Hotel zanim do niego przyjedziesz. Zwiedź budynek i
            pokoje w 3D, sprawdź dostępność i zarezerwuj pobyt w kilka chwil.
          </p>

          <div className="landing-actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={onBooking}
            >
              Zarezerwuj pobyt
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--lg"
              onClick={onEnter}
            >
              Wejdź do hotelu 3D
            </button>
          </div>

          <dl className="landing-facts">
            <div>
              <dt>14</dt>
              <dd>pokoi</dd>
            </div>
            <div>
              <dt>3</dt>
              <dd>kategorie</dd>
            </div>
            <div>
              <dt>od 240 zł</dt>
              <dd>za noc</dd>
            </div>
          </dl>
        </div>

        <div className="landing-hero__visual" aria-hidden="true">
          <div className="landing-visual">
            <span className="landing-visual__badge">3D</span>
            <span className="landing-visual__mark" aria-hidden="true">
              A
            </span>
            <p>Interaktywna wizualizacja hotelu</p>
          </div>
        </div>
      </section>

      <section className="landing-links" aria-label="Skróty">
        {QUICK_LINKS.map((link, index) => (
          <button
            key={link.title}
            type="button"
            className="landing-link"
            onClick={linkHandlers[index]}
          >
            <span className="landing-link__number">{link.number}</span>
            <strong>{link.title}</strong>
            <span className="landing-link__description">
              {link.description}
            </span>
            <span className="landing-link__action">
              {link.action} <span aria-hidden="true">→</span>
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}

export default LandingPage;
