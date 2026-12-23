import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BedDouble, Headphones, MapPin, Moon, Palmtree, PlaneTakeoff } from "lucide-react";
import Hero from "../components/trips/Hero";
import DestinationGrid from "../components/trips/DestinationGrid";
import OffersGrid from "../components/offers/OffersGrid";
import { useOffers } from "../features/offers/useOffers";
import { destinations } from "../features/trips/destinations";
import { useTravel } from "../features/trips/trip";

const services = [
  { type: "flight", title: "Flights", icon: PlaneTakeoff, text: "Compare routes and fares" },
  { type: "holiday", title: "Holiday packages", icon: Palmtree, text: "Combine flights and hotels" },
  { type: "hotel", title: "Hotel stays", icon: BedDouble, text: "Find a room that fits" },
  { type: "help", title: "Travel assistance", icon: Headphones, text: "Get help with a booking" },
];

export default function Home() {
  const { offers } = useOffers();
  const { inquire } = useTravel();
  const rome = destinations.find(p => p.id === "rome");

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
      <DestinationGrid places={destinations.slice(0, 4)} />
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
          <img src="/images/rome-wide.webp" alt="An afternoon at the Colosseum" loading="lazy" />
          <span><MapPin size={16} /> Rome, Italy</span>
        </div>
        <div className="weekend-text">
          <span className="eyebrow">The weekend guide</span>
          <h2>Three nights <br />in <em>Rome.</em></h2>
          <p>Walk through the ancient Forum, wander the cobbled lanes of Trastevere and find your favorite gelato on the way back to the hotel.</p>
          <div className="meta-row"><span><Moon size={17} /> 3 nights</span><span><PlaneTakeoff size={18} /> City break</span></div>
          <button className="btn" onClick={() => inquire({ place: rome, showPlan: true })}>See itinerary <ArrowRight size={18} /></button>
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
        {services.map(({ type, title, icon: Icon, text }) => <Link to={"/services?type=" + type} key={type}>
          <Icon size={29} /><ArrowUpRight size={18} />
          <h3>{title}</h3><p>{text}</p>
        </Link>)}
      </div>
    </section>
  </>;
}
