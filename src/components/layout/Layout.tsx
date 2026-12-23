import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TravelContext, type Inquiry } from "../../features/trips/trip";
import { destinations } from "../../features/trips/destinations";
import TripDialog from "../trips/TripDialog";
import Navbar from "./Navbar";
import Footer from "./Footer";

const key = "swiss-travel-favorites";
const titles: Record<string, string> = {
  "/": "Holiday packages, flights & hotels",
  "/destinations": "Destinations",
  "/offers": "Travel offers",
  "/testimonials": "Traveler reviews",
};

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(ids)) return destinations.map(p => p.id).filter(id => ids.includes(id));
  } catch { /* Storage can be disabled. */ }
  return [];
}

export default function Layout() {
  const [saved, setSaved] = useState<string[]>(readSaved);
  const [dialog, setDialog] = useState<Inquiry | "contact" | null>(null);
  const { hash, pathname, search } = useLocation();

  useEffect(() => {
    document.title = (titles[pathname] || "Page not found") + " | Swiss Travel";
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, search]);

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep in memory. */ }
  }

  return (
    <TravelContext.Provider value={{ saved, toggle, inquire: setDialog, contact: () => setDialog("contact") }}>
      <a className="skip" href="#main">Skip to content</a>
      <Navbar key={pathname + hash + search} />
      <main id="main"><Outlet /></main>
      <Footer />
      {dialog && <TripDialog request={dialog} close={() => setDialog(null)} />}
    </TravelContext.Provider>
  );
}
