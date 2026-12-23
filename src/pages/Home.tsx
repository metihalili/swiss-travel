import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BedDouble, Headphones, Palmtree, PlaneTakeoff } from "lucide-react";
import Hero from "../components/trips/Hero";
import DestinationGrid from "../components/trips/DestinationGrid";
import OffersGrid from "../components/offers/OffersGrid";
import Callout from "../components/trips/Callout";
import Reviews from "../components/trips/Reviews";
import { useOffers } from "../features/offers/useOffers";
import { destinations } from "../features/trips/destinations";
import { useTravel } from "../features/trips/trip";

const services = [
  { title: "Flight tickets", icon: PlaneTakeoff, text: "Compare routes, fares and baggage for one-way, return or multi-city flights." },
  { title: "Holiday packages", icon: Palmtree, text: "Combine flights, accommodation and transfers around your budget." },
  { title: "Hotel bookings", icon: BedDouble, text: "Choose a neighborhood, room type and meal plan that suit your stay." },
  { title: "Travel assistance", icon: Headphones, text: "Get help with date changes, travel documents, registrations and insurance." },
];

export default function Home() {
  const { offers } = useOffers();
  const { inquire } = useTravel();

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

    <section className="services section" id="services">
      <div className="wrap service-grid">
        <img alt="View of the sunset from an airplane window" src="/images/flight.webp" loading="lazy" />
        <div>
          <span className="eyebrow">Our services</span>
          <h2>How can we help?</h2>
          {services.map(({ title, icon: Icon, text }) =>
            <button className="service" key={title} onClick={() => inquire({ service: title })}>
              <Icon size={26} />
              <span><b>{title}</b><span>{text}</span></span>
              <ArrowUpRight size={20} />
            </button>)}
        </div>
      </div>
    </section>

    <section className="wrap section">
      <div className="section-heading">
        <div><span className="eyebrow">Traveler reviews</span><h2>In their words</h2></div>
        <Link to="/testimonials" className="text-link">All reviews <ArrowRight size={19} /></Link>
      </div>
      <Reviews />
    </section>
    <Callout />
  </>;
}
