import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import { call } from "../../features/trips/trip";
import Brand from "./Brand";

export default function Footer() {
  const { content, phones, whatsapp, social, member } = useAgency();
  return (
    <footer id="contact" className="footer">
      <div className="wrap">
        <div className="foot-links">
          <div>
            <Brand />
            <p>Your local travel agency for holidays, flights and hotels in Gostivar, North Macedonia.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <Link to="/destinations">Destinations</Link>
            <Link to="/offers">Travel offers</Link>
            <Link to="/account?tab=saved">Saved trips</Link>
            <Link to="/account">My messages</Link>
            {!member && <Link to="/account?signup=1">Create an account</Link>}
            {!!content.reviews.length && <Link to="/services#reviews">Traveler reviews</Link>}
          </div>
          <div>
            <h3>Our services</h3>
            {content.services.filter(s => s.enabled).map(s => <Link key={s.id} to={"/services?type=" + s.id}>{s.label}</Link>)}
          </div>
          <div>
            <h3>Get in touch</h3>
            <span><MapPin size={16} /> {content.address}</span>
            {content.hours && <span>{content.hours}</span>}
            <a href={social} target="_blank" rel="noreferrer">@{content.instagram} <ArrowUpRight size={15} /></a>
            {phones.map(number => <a key={number} href={call(number)}><Phone size={15} />{number}</a>)}
            <a href={whatsapp("Hello Swiss Travel! I have a travel question.")} target="_blank" rel="noreferrer">
              Chat on WhatsApp <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="foot-base">
          <span>© {new Date().getFullYear()} Swiss Travel. All rights reserved.</span>
          <Link to="/admin">Staff login</Link>
          <span>Made by Muhamedali Halili</span>
        </div>
      </div>
    </footer>
  );
}
