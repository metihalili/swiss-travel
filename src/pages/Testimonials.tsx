import Callout from "../components/trips/Callout";
import Reviews from "../components/trips/Reviews";

export default function Testimonials() {
  return <>
    <section className="listing-head">
      <div className="wrap">
        <span className="eyebrow">In their words</span>
        <h1>Traveler reviews</h1>
        <p>What our clients say about booking with Swiss Travel.</p>
      </div>
    </section>
    <div className="wrap section"><Reviews /></div>
    <Callout />
  </>;
}
