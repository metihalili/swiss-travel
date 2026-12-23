import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { call, phones, useTravel } from "../../features/trips/trip";
import Brand from "./Brand";

const links = [
  ["/", "Home"], ["/destinations", "Destinations"], ["/offers", "Offers"],
  ["/#services", "Services"], ["/testimonials", "Reviews"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { contact } = useTravel();
  return (
    <header className="site-header" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap nav-row">
        <Brand />
        <nav id="menu" aria-label="Main" className={open ? "main-nav open" : "main-nav"}>
          {links.map(([url, label]) => (
            <Link key={url} to={url} aria-current={pathname + hash === url ? "page" : undefined}
              onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <a className="menu-phone" href={call(phones[0])}><Phone size={17} />{phones[0]}</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-phone" href={call(phones[0])}><Phone size={17} />{phones[0]}</a>
          <button className="btn contact-button" onClick={() => { setOpen(false); contact(); }}>
            <MessageCircle size={18} /> Contact us
          </button>
          <button className="menu-toggle" onClick={() => setOpen(!open)} aria-controls="menu"
            aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <button className="menu-shade" aria-label="Dismiss menu" tabIndex={-1} onClick={() => setOpen(false)} />}
    </header>
  );
}
