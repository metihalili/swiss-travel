import { ArrowUpRight, Heart, MapPin } from "lucide-react";
import { photo, type Destination } from "../../features/trips/destinations";
import { useTravel, type Search } from "../../features/trips/trip";

type Props = { places: Destination[]; search?: Search };

export default function DestinationGrid({ places, search }: Props) {
  const { saved, toggle, inquire } = useTravel();
  return (
    <div className="place-grid">
      {places.map(place => {
        const liked = saved.includes(place.id);
        return <article className="place" key={place.id}>
          <button className="place-image" onClick={() => inquire({ place, search, showPlan: true })}>
            <img loading="lazy" src={photo(place.id)} alt="" />
            <span className="place-text">
              <strong>{place.name}</strong>
              <span><MapPin size={15} /> {place.region}</span>
            </span>
            <ArrowUpRight className="place-arrow" size={24} />
          </button>
          <button className="save" aria-label={"Save " + place.name} aria-pressed={liked}
            onClick={() => toggle(place.id)}>
            <Heart size={19} fill={liked ? "currentColor" : "none"} />
          </button>
        </article>;
      })}
    </div>
  );
}
