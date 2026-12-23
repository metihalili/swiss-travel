import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { TravelContext, type Inquiry } from "../../features/trips/trip";
import { useAgency } from "../../features/agency/context";
import { enterPreview, preview } from "../../features/auth/auth.store";
import HelpDesk from "../HelpDesk";
import TripDialog from "../trips/TripDialog";
import Navbar from "./Navbar";
import Footer from "./Footer";

const titles: Record<string, string> = {
  "/account": "My account",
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

export default function Layout() {
  const { pathname, search } = useLocation();
  return <Page key={pathname + (pathname === "/account" ? search : "")} />;
}

function Page() {
  const { saved, toggle } = useAgency();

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

  return (
    <TravelContext.Provider value={{ saved, toggle, inquire: setDialog, contact: () => setDialog("contact") }}>
      <a className="skip" href="#main">Skip to content</a>
      {preview && <div className="preview-line">Local preview · Changes stay in this browser
        <button onClick={() => enterPreview(preview !== "staff")}>{preview === "staff" ? "Switch to traveler" : "Open dashboard"}</button></div>}
      <Navbar key={pathname + hash + search} />
      <main id="main"><Outlet /></main>
      <Footer />
      {page !== "/account" && <HelpDesk />}
      {dialog && <TripDialog request={dialog} close={() => setDialog(null)} />}
    </TravelContext.Provider>
  );
}
