import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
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
  "/services": "Travel services & trip planner",
};

const descriptions: Record<string, string> = {
  "/": "Plan a holiday with Swiss Travel in Gostivar. Discover trip ideas and get help with flights, hotels and travel packages.",
  "/destinations": "Explore beach, city and nature trips. Save favorites and compare suggested stays and highlights side by side.",
  "/offers": "Browse travel offers and day-by-day itineraries, then request prices for your dates and group.",
  "/services": "Plan a holiday, request flight or hotel options, or get help with an existing booking from the Swiss Travel team.",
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
  const navigate = useNavigate();
  const page = pathname.toLowerCase().replace(/\/$/, "") || "/";

  useEffect(() => {
    if (page === "/" && hash === "#services") {
      navigate("/services", { replace: true });
      return;
    }
    document.title = (titles[page] || "Page not found") + " | Swiss Travel";
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = descriptions[page] || descriptions["/"];
    const section = hash ? document.getElementById(hash.slice(1)) : null;
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [page, hash, search, navigate]);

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
