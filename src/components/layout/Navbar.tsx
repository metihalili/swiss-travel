import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, MessageCircle, Phone, UserRound, X } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import { call, useTravel } from "../../features/trips/trip";
import Brand from "./Brand";

const links = [
  ["/", "Home"], ["/destinations", "Destinations"], ["/offers", "Travel offers"],
  ["/services", "Services"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { phones, member } = useAgency();
  const { contact, saved } = useTravel();
  return (
    <header className="site-header" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap nav-row">
        <Brand />
        <nav id="menu" aria-label="Main" className={open ? "main-nav open" : "main-nav"}>
          {links.map(([url, label]) => (
            <Link key={url} to={url} aria-current={pathname === url ? "page" : undefined}
              onClick={() => setOpen(false)}>{label}</Link>
          ))}
          <a className="menu-phone" href={call(phones[0])}><Phone size={17} />{phones[0]}</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-phone" href={call(phones[0])}><Phone size={17} />{phones[0]}</a>
          <Link className="saved-link" to="/account?tab=saved" aria-label={"Saved trips (" + saved.length + ")"} onClick={() => setOpen(false)}>
            <Heart size={21} />
            {saved.length > 0 && <span>{saved.length}</span>}
          </Link>
          <Link to="/account" className="account-link" aria-label={member ? "My account" : "Sign in"} title={member ? "My account" : "Sign in"}>
            <UserRound size={21} />{member && <i />}
          </Link>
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
