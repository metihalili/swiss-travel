import { ArrowUpRight } from "lucide-react";
import OffersGrid from "../components/offers/OffersGrid";
import Callout from "../components/trips/Callout";
import { useOffers } from "../features/offers/useOffers";
import { destinations, photo } from "../features/trips/destinations";
import { useTravel } from "../features/trips/trip";

export default function Offers() {
  const { inquire } = useTravel();
  const { offers, state } = useOffers();
  return <>
    <section className="listing-head">
      <div className="wrap">
        <span className="eyebrow">Swiss Travel</span>
        <h1>Travel offers</h1>
        <p>Choose a trip and ask our team for pricing on your dates.</p>
      </div>
    </section>
    <div className="wrap section">
      {state === "loading" && <p role="status">Checking current offers…</p>}
      {state === "offline" && <p role="status">Live offers are unavailable right now. You can still request a quote below.</p>}
      {offers.length > 0 && <section className="offer-results">
        <h2>Current offers</h2>
        <OffersGrid offers={offers} />
      </section>}
      <span className="eyebrow">Tailor-made trips</span>
      <h2>Holidays by request</h2>
      <p className="results-note">Use these suggested itineraries as a starting point. We’ll tailor the length, flights and hotel to your plans.</p>
      <div className="offer-grid">
        {destinations.filter(p => ["istanbul", "amalfi", "cappadocia", "paris", "maldives", "alps"].includes(p.id)).map(place =>
          <article className="offer" key={place.id}>
            <img src={photo(place.id)} loading="lazy" alt="" />
            <div>
              <span className="kicker">{place.name} · {place.duration}</span>
              <h3>{place.title}</h3>
              <p>{place.highlights.join(" · ")}</p>
              <div className="offer-action">
                <button className="text-link" onClick={() => inquire({ place })}>Request a quote <ArrowUpRight size={17} /></button>
              </div>
            </div>
          </article>)}
      </div>
    </div>
    <Callout />
  </>;
}
