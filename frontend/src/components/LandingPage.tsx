import type { Navigate, ViewType } from "../types";

interface Props {
  onNavigate: Navigate;
}

const QUICK_LINKS: {
  number: string;
  title: string;
  description: string;
  action: string;
  view: ViewType;
}[] = [
  {
    number: "01",
    title: "Pokoje",
    description: "Sprawdź dostępność i wybierz pokój dla siebie.",
    action: "Zobacz pokoje",
    view: "rooms",
  },
  {
    number: "02",
    title: "Galeria",
    description: "Zajrzyj do wnętrz i poczuj atmosferę hotelu.",
    action: "Otwórz galerię",
    view: "gallery",
  },
  {
    number: "03",
    title: "Kontakt",
    description: "Masz pytanie? Jesteśmy do dyspozycji.",
    action: "Napisz do nas",
    view: "contact",
  },
];

function LandingPage({ onNavigate }: Props) {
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
              onClick={() => onNavigate("booking")}
            >
              Zarezerwuj pobyt
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--lg"
              onClick={() => onNavigate("hotel")}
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
      </section>

      <section className="landing-links" aria-label="Skróty">
        {QUICK_LINKS.map((link) => (
          <button
            key={link.title}
            type="button"
            className="landing-link"
            onClick={() => onNavigate(link.view)}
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
