import { Link, useSearchParams } from "react-router-dom";
import { Heart, MessageSquare, Settings } from "lucide-react";
import { useAgency } from "../features/agency/context";
import { useInbox } from "../features/agency/inbox";
import { enterPreview, preview } from "../features/auth/auth.store";
import { useOffers } from "../features/offers/useOffers";

import SignIn, { SignOut } from "../components/SignIn";
import PasswordSettings from "../components/PasswordSettings";
import Inbox from "../components/Inbox";
import Resorts from "../components/Resorts";
import DestinationGrid from "../components/trips/DestinationGrid";
import OffersGrid from "../components/offers/OffersGrid";

function Favorites() {
  const { saved, toggle, content } = useAgency();
  const { offers, state } = useOffers();
  const destinations = content.guides;
  const trips = destinations.filter(p => saved.includes(p.id));
  const deals = offers.filter(o => saved.includes("offer:" + o.id));
  const unavailable = saved.filter(key => key.startsWith("offer:") ?
    state === "ready" && !deals.some(o => "offer:" + o.id === key) :
    !trips.some(p => p.id === key) && !content.resorts.some(r => r.enabled && "resort:" + r.id === key));
  if (!saved.length) return <div className="desk-empty"><Heart /><h2>Save a trip for later</h2>
    <p>Tap a heart on any holiday, destination or offer to keep it here.</p><Link className="btn" to="/offers">Browse offers</Link></div>;
  return <div className="account-saves">
    {state === "offline" && <p>We couldn’t check live offers. Try again later.</p>}
    {deals.length > 0 && <><h2>Saved offers</h2><OffersGrid offers={deals} /></>}
    <Resorts favorites />
    {trips.length > 0 && <><h2>Saved destinations</h2><DestinationGrid places={trips} /></>}
    {unavailable.map(id => <p key={id}>This item is no longer available. <button className="text-link" onClick={() => toggle(id)}>Remove</button></p>)}
  </div>;
}

function Messages({ id, start }: { id: string; start: boolean }) {
  const inbox = useInbox(id);
  return <Inbox inbox={inbox} start={start ? "new" : undefined} />;
}

export default function Account() {
  const { member, saved, recovering } = useAgency();
  const [params] = useSearchParams();
  const favorites = params.get("tab") === "saved";
  if (!member || member.suspended) return <SignIn />;
  return <div className="wrap account-page">
    <div className="between">
      <div><span className="eyebrow">My account</span><h1>{favorites ? "My favorites" : "Messages"}</h1><p>{member.email}</p></div>
      <div className="desk-actions">
        {preview && <button className="secondary" onClick={() => enterPreview(true)}>Local workspace</button>}
        {member.admin && <Link className="secondary" to="/admin"><Settings size={17} />Dashboard</Link>}
        <SignOut />
      </div>
    </div>
    {recovering && !preview && <PasswordSettings recovery />}
    <nav aria-label="Account">
      <Link to="/account" aria-current={!favorites ? "page" : undefined}><MessageSquare size={17} />Messages</Link>
      <Link to="/account?tab=saved" aria-current={favorites ? "page" : undefined}><Heart size={17} />Favorites ({saved.length})</Link>
    </nav>
    {favorites ? <Favorites /> : <Messages key={member.user_id + params.toString()} id={member.user_id} start={params.has("new")} />}
    {!recovering && !preview && <PasswordSettings />}
  </div>;
}
