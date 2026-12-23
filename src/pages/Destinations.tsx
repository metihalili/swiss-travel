import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, SearchX } from "lucide-react";
import TripFinder from "../components/trips/TripFinder";
import DestinationGrid from "../components/trips/DestinationGrid";
import Callout from "../components/trips/Callout";
import OffersGrid from "../components/offers/OffersGrid";
import { destinations, matchesPlace } from "../features/trips/destinations";
import { readSearch, useTravel } from "../features/trips/trip";
import { useOffers } from "../features/offers/useOffers";

export default function Destinations() {
  const [params] = useSearchParams();
  return <Results key={params.toString()} params={params} />;
}

function Results({ params }: { params: URLSearchParams }) {
  const { saved, inquire } = useTravel();
  const { offers } = useOffers();
  const search = readSearch(params);
  const { where, from, to } = search;
  const [filter, setFilter] = useState(params.has("saved") ? "Saved" : "All");
  const matches = destinations.filter(p => matchesPlace(p, where));
  const places = matches.filter(p => filter === "All" || (filter === "Saved" ? saved.includes(p.id) : p.style === filter));
  const results = offers.filter(o => [o.title, o.destination].join(" ").toLowerCase().includes(where.toLowerCase())
    && (!from || !o.endDate || o.endDate >= from) && (!to || !o.startDate || o.startDate <= to));

  return <>
    <section className="listing-head">
      <div className="wrap">
        <span className="eyebrow">Explore the world</span>
        <h1>Destinations</h1>
        <TripFinder initial={search} />
      </div>
    </section>
    <div className="wrap section results">
      {results.length > 0 && <section className="offer-results">
        <h2>Travel offers</h2>
        <OffersGrid offers={results} search={search} />
      </section>}
      <div className="section-heading">
        <h2>{where ? "Trip ideas for “" + where + "”" : "Trip ideas"}</h2>
        {!!params.size && <Link className="text-link" to="/destinations">Clear search</Link>}
      </div>
      {(from || params.has("adults")) && <p className="results-note">Your dates and travelers will be included in your inquiry. We’ll check availability with you.</p>}
      <div className="filters">
        {["All", "Beach", "City", "Nature", "Saved"].map(f => (
          <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>
            {f === "Saved" ? <><Heart size={16} /> Saved ({saved.length})</> : f}
          </button>
        ))}
      </div>
      {places.length > 0 ? <DestinationGrid places={places} search={search} /> :
        <div className="empty">
          <SearchX size={30} />
          <h3>{filter === "Saved" ? "No saved trips here yet" : "No matching guides"}</h3>
          {filter === "Saved" && <p>Tap the heart on a destination to save it on this device.</p>}
          {matches.length ? <button className="text-link" onClick={() => setFilter("All")}>Show all trip ideas</button>
            : <button className="btn" onClick={() => inquire({ search })}>Request a custom quote</button>}
        </div>}
    </div>
    {matches.length > 0 && <Callout search={search} />}
  </>;
}
