import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { call, phones, whatsapp } from "../../features/trips/trip";
import Brand from "./Brand";

export default function Footer() {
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
            <Link to="/destinations?saved=1">Saved trips</Link>
            <Link to="/services#reviews">Traveler reviews</Link>
          </div>
          <div>
            <h3>Our services</h3>
            <Link to="/services?type=flight">Flight tickets</Link>
            <Link to="/services?type=holiday">Holiday packages</Link>
            <Link to="/services?type=hotel">Hotel bookings</Link>
            <Link to="/services?type=help">Travel assistance</Link>
          </div>
          <div>
            <h3>Get in touch</h3>
            <span><MapPin size={16} /> Gostivar, North Macedonia</span>
            {phones.map(number => <a key={number} href={call(number)}><Phone size={15} />{number}</a>)}
            <a href={whatsapp("Hello Swiss Travel! I have a travel question.")} target="_blank" rel="noreferrer">
              Chat on WhatsApp <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="foot-base">
          <span>© {new Date().getFullYear()} Swiss Travel. All rights reserved.</span>
          <span>Made by Muhamedali Halili</span>
        </div>
      </div>
    </footer>
  );
}
