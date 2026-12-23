import { useState } from "react";
import { ArrowRight, Columns2, X } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import { photo, type Destination } from "../../features/trips/destinations";
import { styleNames } from "../../features/trips/itineraries";
import { useTravel, type Search } from "../../features/trips/trip";

export default function Compare({ search, places }: { search: Search; places: Destination[] }) {
  const { content: { guides: destinations } } = useAgency();
  const { saved, inquire } = useTravel();
  const order = [...new Set([...saved.filter(id => destinations.some(p => p.id === id)), ...places.map(p => p.id), ...destinations.map(p => p.id)])];
  const [pair, setPair] = useState(order.slice(0, 2));
  const [open, setOpen] = useState(false);

  return <>
    <button className="compare-toggle" aria-expanded={open}
      onClick={() => { setOpen(!open); if (!open) setPair(order.slice(0, 2)); }}>
      {open ? <X size={17} /> : <Columns2 size={17} />} {open ? "Close comparison" : "Compare trips"}
    </button>
    {open && <div className="comparison">
      {pair.map((id, i) => {
        const place = destinations.find(p => p.id === id)!;
        return <article key={i}>
          <select aria-label={"Destination " + (i + 1)} value={id} onChange={e =>
            setPair(pair.map((item, j) => j === i ? e.target.value : item))}>
            {destinations.map(p => <option key={p.id} value={p.id}
              disabled={pair[1 - i] === p.id}>{p.name}</option>)}
          </select>
          <img src={photo(id)} alt={place.name} />
          <dl>
            <dt>Location</dt><dd>{place.region}</dd>
            <dt>Trip style</dt><dd>{styleNames[place.style]}</dd>
            <dt>Suggested stay</dt><dd>{place.duration}</dd>
            <dt>Highlights</dt><dd>{place.highlights.map(text => <span key={text}>{text}</span>)}</dd>
          </dl>
          <button className="text-link" onClick={() => inquire({ place, search, showPlan: true })}>Itinerary <ArrowRight size={16} /></button>
        </article>;
      })}
    </div>}
  </>;
}
