import { useState } from "react";
import { ArrowRight, Check, Copy, Heart, MapPin, Moon } from "lucide-react";
import { photo, type Destination } from "../../features/trips/destinations";
import { useAgency } from "../../features/agency/context";
import { itinerary, styleNames } from "../../features/trips/itineraries";
import { useTravel } from "../../features/trips/trip";

export default function Itinerary({ place, onQuote }: { place: Destination; onQuote: () => void }) {
  const { content } = useAgency();
  const days = content.guides.find(g => g.id === place.id)?.days || itinerary(place);
  const { saved, toggle } = useTravel();
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const link = new URL("/offers?trip=" + place.id, window.location.origin).href;
  const liked = saved.includes(place.id);
  async function share() {
    try {
      await navigator.clipboard.writeText(link);
      setCopy("copied");
    } catch {
      setCopy("manual");
    }
  }

  return <div className="plan">
    <div className="plan-art">
      <img src={photo(place.id)} alt="" />
      <div>
        <span><MapPin size={16} />{place.region}</span>
        <h2 id="dialog-title">{place.name}</h2>
        <span><Moon size={16} />{place.duration} · {styleNames[place.style]}</span>
      </div>
    </div>
    <div className="plan-content">
      <div className="plan-actions">
        <button onClick={() => toggle(place.id)} aria-pressed={liked}><Heart size={17} fill={liked ? "currentColor" : "none"} />{liked ? "Saved" : "Save trip"}</button>
        <button onClick={share}>{copy === "copied" ? <Check size={17} /> : <Copy size={16} />}
          {copy === "copied" ? "Link copied" : "Copy link"}</button>
      </div>
      {copy === "manual" && <input aria-label="Trip link" readOnly value={link} onFocus={e => e.target.select()} />}
      <h3>{place.title}</h3>
      <p>Suggested itinerary. We can adapt the dates, hotels and activities to suit you.</p>
      <ol>
        {days.map((day, i) => <li key={day}><b>Day {i + 1}</b>{day}</li>)}
      </ol>
      <div className="plan-bottom">
        <button className="btn" onClick={onQuote}>Request a quote <ArrowRight size={17} /></button>
      </div>
    </div>
  </div>;
}
