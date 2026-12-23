import { ArrowUpRight } from "lucide-react";
import { useTravel, type Search } from "../../features/trips/trip";

export default function Callout({ search }: { search?: Search }) {
  const { inquire } = useTravel();
  return <section className="callout">
    <div className="wrap">
      <div>
        <h2>Have another trip in mind?</h2>
        <p>Tell us where you’d like to go and we’ll put together a personal quote.</p>
      </div>
      <button className="btn" onClick={() => inquire({ search })}>Plan a custom trip <ArrowUpRight size={18} /></button>
    </div>
  </section>;
}
