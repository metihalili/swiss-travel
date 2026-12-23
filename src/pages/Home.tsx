import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, Moon, PlaneTakeoff } from "lucide-react";
import Hero from "../components/trips/Hero";
import DestinationGrid from "../components/trips/DestinationGrid";
import OffersGrid from "../components/offers/OffersGrid";
import { useOffers } from "../features/offers/useOffers";
import { useAgency } from "../features/agency/context";
import { serviceIcons } from "../features/agency/content";
import { useTravel } from "../features/trips/trip";

export default function Home() {
  const { content: { guides: destinations, services, popular, featuredGuide } } = useAgency();
  const { offers } = useOffers();
  const { inquire } = useTravel();
  const guide = destinations.find(p => p.id === featuredGuide) || destinations[0];
  const rome = guide.id === "rome";

  return <>
    <Hero />
    <section className="wrap section popular">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Get inspired</span>
          <h2>Popular destinations</h2>
        </div>
        <Link className="text-link" to="/destinations">View all<span> destinations</span> <ArrowRight size={19} /></Link>
      </div>
      <DestinationGrid places={destinations.filter(d => popular.includes(d.id))} />
    </section>
    {offers.length > 0 && <section className="wrap section featured">
      <div className="section-heading">
        <div><span className="eyebrow">Just in</span><h2>Featured offers</h2></div>
        <Link className="text-link" to="/offers">View offers <ArrowRight size={19} /></Link>
      </div>
      <OffersGrid offers={offers.slice(0, 3)} />
    </section>}
    <section className="weekend">
      <div className="wrap">
        <div className="weekend-art">
          <img src={"/images/" + (rome ? "rome-wide" : guide.id) + ".webp"} alt={guide.name} loading="lazy" />
          <span><MapPin size={16} /> {guide.name}, {guide.region}</span>
        </div>
        <div className="weekend-text">
          <span className="eyebrow">{rome ? "The weekend guide" : "Travel guide"}</span>
          <h2>{rome ? <>Three nights <br />in <em>Rome.</em></> : <>{guide.duration} in <em>{guide.name}.</em></>}</h2>
          <p>{guide.description}</p>
          <div className="meta-row"><span><Moon size={17} /> {guide.duration}</span><span><PlaneTakeoff size={18} /> {guide.style} break</span></div>
          <button className="btn" onClick={() => inquire({ place: guide, showPlan: true })}>See itinerary <ArrowRight size={18} /></button>
          <Link className="text-link" to="/offers">All travel offers <ArrowRight size={17} /></Link>
        </div>
      </div>
    </section>
    <section className="wrap section">
      <div className="section-heading">
        <div><span className="eyebrow">Swiss Travel services</span><h2>Plan with our team</h2></div>
        <Link to="/services" className="text-link">Services <ArrowRight size={18} /></Link>
      </div>
      <div className="quick-links">
        {services.filter(s => s.enabled).map(({ id: type, label: title, description: text }) => {
          const Icon = serviceIcons[type];
          return <Link to={"/services?type=" + type} key={type}>
          <Icon size={29} /><ArrowUpRight size={18} />
          <h3>{title}</h3><p>{text}</p>
        </Link>; })}
      </div>
    </section>
  </>;
}
