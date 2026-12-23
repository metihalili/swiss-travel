import { useState } from "react";
import type { Offer } from "../../features/offers/Offers.types";
import type { Search } from "../../features/trips/trip";
import OfferCard from "./OfferCard";

export default function OffersGrid({ offers, search }: { offers: Offer[]; search?: Search }) {
  const [filter, setFilter] = useState("All");
  const categories = Array.from(new Set(offers.map(o => o.category)));
  const visible = filter === "All" ? offers : offers.filter(o => o.category === filter);

  return <>
    {categories.length > 1 && <div className="filters">
      {["All", ...categories].map(cat => <button key={cat} aria-pressed={cat === filter} onClick={() => setFilter(cat)}>
        {cat === "CityBreak" ? "City break" : cat === "LastMinute" ? "Last minute" : cat}
      </button>)}
    </div>}
    <div className="offer-grid">
      {visible.map(offer => <OfferCard key={offer.id} offer={offer} search={search} />)}
    </div>
  </>;
}
