import { useState } from "react";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import type { Offer, OfferCategory } from "../../features/offers/Offers.types";
import { displayDate, useTravel, type Search } from "../../features/trips/trip";
import { photo } from "../../features/trips/destinations";

const labels: Record<OfferCategory, string> = {
  Holiday: "Holiday package", Flights: "Flights", CityBreak: "City break",
  Summer: "Summer", LastMinute: "Last minute", Other: "Travel offer",
};

export default function OfferCard({ offer, search }: { offer: Offer; search?: Search }) {
  const { inquire } = useTravel();
  const [failed, setFailed] = useState(false);
  return <article className="offer">
    <img src={failed || !offer.imageUrl ? photo("flight") : offer.imageUrl}
      onError={() => setFailed(true)} loading="lazy" alt="" />
    <div>
      <span className="kicker">{labels[offer.category] || "Offer"}</span>
      <h3>{offer.title}</h3>
      <p><MapPin size={16} /> {offer.destination}</p>
      {(offer.startDate || offer.endDate) && <p><CalendarDays size={16} />
        {offer.startDate && displayDate(offer.startDate, true)}
        {offer.endDate && (offer.startDate ? " – " : "Until ") + displayDate(offer.endDate, true)}
      </p>}
      {!!offer.includes?.length && <p>{offer.includes.join(" · ")}</p>}
      <div className="offer-action">
        <span>From <b>{offer.priceFrom} {offer.currency}</b></span>
        <button className="text-link" onClick={() => inquire({ offer, search })}>Inquire <ArrowUpRight size={17} /></button>
      </div>
    </div>
  </article>;
}
