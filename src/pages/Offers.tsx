import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Heart, MapPin, Moon, SlidersHorizontal } from "lucide-react";
import OffersGrid from "../components/offers/OffersGrid";
import Callout from "../components/trips/Callout";
import TripDialog from "../components/trips/TripDialog";
import { useOffers } from "../features/offers/useOffers";
import { useAgency } from "../features/agency/context";
import Resorts from "../components/Resorts";
import { photo } from "../features/trips/destinations";
import { nights, styleNames } from "../features/trips/itineraries";
import { useTravel } from "../features/trips/trip";

const featured = [
  { id: "maldives", image: "lagoon" }, { id: "alps", image: "caravan" },
  { id: "bali", image: "lakeside" }, { id: "paris", image: "paris-wide" },
];
const alternate: Record<string, string> = {
  antalya: "riviera", rome: "rome-wide", maldives: "resort", alps: "caravan", bali: "lakeside",
};

function Spotlight() {
  const { content: { guides: destinations } } = useAgency();
  const { inquire } = useTravel();
  const [index, setIndex] = useState(0);
  const { id, image } = featured[index];
  const place = destinations.find(p => p.id === id)!;
  const move = (n: number) => setIndex((index + n + featured.length) % featured.length);
  return <section className="spotlight" aria-label="Trip inspiration">
    <img key={image} src={photo(image)} fetchPriority="high" alt="" />
    <div className="spot-content" aria-live="polite">
      <span className="eyebrow">Trip spotlight</span>
      <h2>{place.name}</h2>
      <p>{place.title}</p>
      <div className="meta-row"><span><Moon size={16} /> {place.duration}</span><span><MapPin size={16} /> {place.region}</span></div>
      <button className="btn" onClick={() => inquire({ place, showPlan: true })}>View itinerary <ArrowRight size={18} /></button>
    </div>
    <div className="slide-nav">
      <button aria-label="Previous idea" onClick={() => move(-1)}><ArrowLeft size={19} /></button>
      <button aria-label="Next idea" onClick={() => move(1)}><ArrowRight size={19} /></button>
    </div>
  </section>;
}

export default function Offers() {
  const { content: { guides: destinations } } = useAgency();
  const { inquire, saved, toggle } = useTravel();
  const { offers, state } = useOffers();
  const [params, setParams] = useSearchParams();
  const linked = destinations.find(p => p.id === params.get("trip"));
  const [type, setType] = useState("All");
  const [stay, setStay] = useState("any");
  const [expanded, setExpanded] = useState(false);
  const visible = destinations.filter(p => (type === "All" || type === p.style) &&
    (stay === "any" || (stay === "short" ? nights(p) <= 4 : nights(p) >= 5)));

  return <>
    <div className="wrap offers-page">
      <div className="offers-title">
        <h1>Travel offers</h1>
        <button className="text-link" onClick={() => inquire({})}>Request a custom trip <ArrowUpRight size={18} /></button>
      </div>
      <Spotlight />
      {state === "loading" && <p role="status">Checking current offers…</p>}
      {state === "offline" && <p role="status">Live offers are unavailable right now. You can still request a quote below.</p>}
      {offers.length > 0 && <section className="offer-results">
        <span className="eyebrow">From our team</span>
        <h2>Current offers</h2>
        <OffersGrid offers={offers} />
      </section>}
      <Resorts />
      <section className="suggestions-section">
        <span className="eyebrow">Tailor-made trips</span>
        <h2>Holidays by request</h2>
        <p className="results-note">Choose an itinerary and ask for a quote. We’ll check flights, stays and prices for your dates.</p>
        <div className="guide-controls">
          <div className="filters">
            {["All", "Beach", "City", "Nature"].map(t =>
              <button key={t} aria-pressed={type === t} onClick={() => { setType(t); setExpanded(false); }}>{t}</button>)}
          </div>
          <label className="duration-filter">
            <SlidersHorizontal size={17} />
            <select value={stay} aria-label="Filter by stay length" onChange={e => { setStay(e.target.value); setExpanded(false); }}>
              <option value="any">Any duration</option>
              <option value="short">Up to 4 nights</option>
              <option value="long">5 nights or more</option>
            </select>
            <ChevronDown size={16} />
          </label>
        </div>
        <div className="offer-grid">
          {(expanded ? visible : visible.slice(0, 6)).map(place => {
            const liked = saved.includes(place.id);
            return <article className="offer holiday" key={place.id}>
              <button className="trip-photo" aria-label={"View " + place.name + " itinerary"} onClick={() => inquire({ place, showPlan: true })}>
                <img src={photo(alternate[place.id] || place.id)} loading="lazy" alt="" />
                <span><Moon size={14} />{place.duration}</span>
              </button>
              <button className="save" aria-label={"Save " + place.name} aria-pressed={liked} onClick={() => toggle(place.id)}>
                <Heart size={19} fill={liked ? "currentColor" : "none"} />
              </button>
              <div>
                <span className="kicker">{styleNames[place.style]}</span>
                <h3>{place.name}</h3>
                <p>{place.highlights.join(" · ")}</p>
                <div className="offer-action">
                  <button className="text-link" onClick={() => inquire({ place, showPlan: true })}>Itinerary <ArrowRight size={16} /></button>
                  <button className="quote-link" onClick={() => inquire({ place })}>Get a quote</button>
                </div>
              </div>
            </article>;
          })}
        </div>
        {!expanded && visible.length > 6 &&
          <button className="more-trips" onClick={() => setExpanded(true)}>
            Show {visible.length - 6} more trips <ChevronDown size={18} />
          </button>}
        {!visible.length && <div className="empty"><h3>No matching stays</h3>
          <button className="text-link" onClick={() => { setStay("any"); setType("All"); }}>Reset filters</button>
        </div>}
      </section>
    </div>
    <Callout />
    {linked && <TripDialog key={linked.id} request={{ place: linked, showPlan: true }}
      close={() => setParams({}, { replace: true })} />}
  </>;
}
