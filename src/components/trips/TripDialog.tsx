import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin, MessageCircle, Phone, X } from "lucide-react";
import Itinerary from "./Itinerary";
import { photo } from "../../features/trips/destinations";
import { useAgency } from "../../features/agency/context";
import { call, dateKey, displayDate, party, readSearch, type Inquiry } from "../../features/trips/trip";

function Contact() {
  const { phones, whatsapp, content, ask, social } = useAgency();
  return <div className="dialog-body contact-details">
    <span className="eyebrow">Swiss Travel</span>
    <h2 id="dialog-title">Talk to our team</h2>
    <p><MapPin size={18} /> {content.address}</p>
    {content.hours && <p>{content.hours}</p>}
    <button className="secondary" onClick={() => ask()}><MessageCircle size={17} />Message our team here</button>
    <a className="subtle" href={social} target="_blank" rel="noreferrer">@{content.instagram} <ArrowUpRight size={15} /></a>
    {phones.map(number => <a className="call" key={number} href={call(number)}>
      <Phone size={19} /> {number} <ArrowUpRight size={18} />
    </a>)}
    <a className="btn" target="_blank" rel="noreferrer"
      href={whatsapp("Hello Swiss Travel! I’d like help planning a trip.")}>
      <MessageCircle size={19} /> Chat on WhatsApp
    </a>
  </div>;
}

function Quote({ place, offer, service, search = readSearch() }: Inquiry) {
  const { ask, whatsapp } = useAgency();
  const today = dateKey(new Date());
  const [from, setFrom] = useState(search.from || (offer?.startDate && offer.startDate >= today ? offer.startDate : ""));
  const [to, setTo] = useState(search.to || offer?.endDate || "");
  const [where, setWhere] = useState(place?.name || offer?.destination || search.where);
  const [adults, setAdults] = useState(search.adults);
  const [kids, setKids] = useState(search.children);
  const [details, setDetails] = useState("");
  const suggestedStay = place && !from && !to ? " (" + place.duration + " suggested)" : "";
  const about = offer
    ? offer.title + " (from " + offer.priceFrom + " " + offer.currency + ")"
    : service || (place ? "a trip to " + place.name + suggestedStay : "a trip");
  const message = [
    "Hello Swiss Travel! I’d like to ask about " + about + ".",
    !place && where.trim() && "Destination: " + where.trim(),
    "Dates: " + (from ? displayDate(from, true) : "Flexible") + (to ? " – " + displayDate(to, true) : ""),
    "Travelers: " + party(adults, kids),
    details.trim(),
    "Could you send me options and prices?",
  ].filter(Boolean).join("\n");

  return (
    <div className="quote">
      {place && <img className="dialog-photo" src={photo(place.id)} alt="" />}
      <form className="dialog-body" onSubmit={e => {
        e.preventDefault();
        window.open(whatsapp(message), "_blank", "noopener,noreferrer");
      }}>
        <span className="eyebrow">{place ? place.region + " · Suggested stay of " + place.duration : "Get a quote"}</span>
        <h2 id="dialog-title">{place?.name || offer?.title || service || "Plan a custom trip"}</h2>
        {place && <p>{place.description}</p>}
        {offer && <p>{offer.destination} · From {offer.priceFrom} {offer.currency}</p>}
        {!place && !offer && <label>Destination
          <input value={where} onChange={e => setWhere(e.target.value)} maxLength={80} placeholder="City, country or flexible" />
        </label>}
        <div className="quote-fields">
          <label>Departure<input type="date" min={today} value={from} onChange={e => {
            setFrom(e.target.value);
            if (to < e.target.value) setTo("");
          }} /></label>
          <label>Return<input type="date" min={from || today} value={to} onChange={e => setTo(e.target.value)} /></label>
          <label>Adults<select value={adults} onChange={e => setAdults(+e.target.value)}>
            {Array.from({ length: 20 }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select></label>
          <label>Children<select value={kids} onChange={e => setKids(+e.target.value)}>
            {Array.from({ length: 21 }, (_, i) => <option key={i}>{i}</option>)}
          </select></label>
        </div>
        <label>Trip notes <span>(optional)</span>
          <textarea rows={2} maxLength={650} value={details} onChange={e => setDetails(e.target.value)}
            placeholder="Departure airport, budget, preferred hotel…" />
        </label>
        <button type="button" className="secondary" onClick={e => {
          if (e.currentTarget.form?.reportValidity()) ask(offer?.title || place?.name || service || where || "Custom trip", message);
        }}>Send a website inquiry</button>
        <button type="submit" className="btn"><MessageCircle size={19} /> Continue to WhatsApp</button>
        <small>Review your message in WhatsApp before sending. Our team will confirm prices and availability.</small>
      </form>
    </div>
  );
}

export default function TripDialog({ request, close }: { request: Inquiry | "contact"; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [planOpen, setPlanOpen] = useState(request !== "contact" && !!request.showPlan);
  const place = request !== "contact" ? request.place : undefined;
  function openQuote() {
    setPlanOpen(false);
    ref.current?.scrollTo(0, 0);
    ref.current?.querySelector<HTMLButtonElement>(".dialog-close")?.focus();
  }
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="dialog-title" className="trip-dialog"
      onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}>
      <button className="dialog-close" aria-label="Close dialog" onClick={close}><X size={21} /></button>
      {request === "contact" ? <Contact /> : planOpen && place ?
        <Itinerary place={place} onQuote={openQuote} /> : <Quote {...request} />}
    </dialog>
  );
}
