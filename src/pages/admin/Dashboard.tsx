import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams, useParams } from "react-router-dom";
import { ArrowUpRight, Globe2, Inbox as Mail, LayoutDashboard, Plus, SlidersHorizontal, Ticket, Users } from "lucide-react";
import { supabase } from "../../lib/supabase";
import Brand from "../../components/layout/Brand";
import Inbox from "../../components/Inbox";
import { SignOut } from "../../components/SignIn";
import { useAgency } from "../../features/agency/context";
import { enterPreview, preview, suspend, type Customer } from "../../features/auth/auth.store";
import { useInbox } from "../../features/agency/inbox";
import { offersApi, status } from "../../features/offers/offers.api";
import type { Offer } from "../../features/offers/Offers.types";
import AdminOffers from "./AdminOffers";
import SiteEditor from "./SiteEditor";

const menu = [
  ["overview", "Overview", LayoutDashboard], ["offers", "Offers", Ticket], ["inbox", "Inbox", Mail],
  ["customers", "Customers", Users], ["website", "Website", SlidersHorizontal],
] as const;

function PasswordSettings() {
  const [notice, update] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password") || "");
    if (fields.get("repeat") !== password) return update("The passwords don’t match.");
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return update("Unable to update. Sign in again and use a new, unique password.");
      form.reset();
      update("Password updated.");
    } catch { update("Couldn’t connect. Please try again."); }
    finally { setBusy(false); }
  }

  return <details className="desk-card account-security">
    <summary>Change my password</summary>
    <form onSubmit={save} className="desk-form">
      <div className="pair">
        <label>New password<input type="password" name="password" minLength={12} autoComplete="new-password" required /></label>
        <label>Repeat password<input type="password" name="repeat" minLength={12} autoComplete="new-password" required /></label>
      </div>
      <small>Choose a unique password with at least 12 characters.</small>
      <button className="secondary" disabled={busy}>Update password</button>
      <p role="status">{notice}</p>
    </form>
  </details>;
}

function Customers({ inbox }: { inbox: ReturnType<typeof useInbox> }) {
  const { member } = useAgency();
  const [q, search] = useState("");
  const [result, note] = useState("");
  async function change(c: Customer) {
    if (!confirm((c.suspended ? "Restore" : "Pause") + " website messaging and favorites for " + c.email + "?")) return;
    try { await suspend(c.user_id, !c.suspended); inbox.reload(); note("Account access updated."); }
    catch { note("Couldn’t update this account."); }
  }
  const visible = inbox.customers.filter(c => c.user_id !== member?.user_id && c.email.toLowerCase().includes(q.toLowerCase()));
  return <>
    <h1>Customers</h1>
    <p>Manage access to saved trips and private messages. Paused customers can still browse public pages.</p>
    <section className="desk-card">
      <input type="search" aria-label="Search customers" placeholder="Search by email" value={q} onChange={e => search(e.target.value)} />
      {result && <p role="status">{result}</p>}
      {visible.map(c => {
        const threads = inbox.threads.filter(t => t.last.user_id === c.user_id);
        return <div className="between customer-row" key={c.user_id}>
          <div><b>{c.email}</b><small>Joined {new Date(c.joined_at).toLocaleDateString("en-GB")} · {threads.length} conversations</small></div>
          <span className={"state " + (c.suspended ? "Expired" : "Live")}>{c.suspended ? "Paused" : "Active"}</span>
          <div className="desk-actions">{!c.suspended && <Link className="secondary" to={"/admin/inbox?to=" + c.user_id}>Message</Link>}
            <button className="subtle" onClick={() => change(c)}>{c.suspended ? "Restore access" : "Pause access"}</button></div>
        </div>;
      })}
      {!visible.length && <p>{inbox.state === "loading" ? "Loading…" : "No matching customers."}</p>}
    </section>
  </>;
}

export default function Dashboard() {
  const { member, content } = useAgency();
  const { section = "overview" } = useParams();
  const [params] = useSearchParams();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState(false);
  const inbox = useInbox();
  async function load() {
    try { setOffers(await offersApi.list()); setError(false); }
    catch { setError(true); }
  }
  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    window.addEventListener("focus", load);
    return () => { window.clearTimeout(timer); window.removeEventListener("focus", load); };
  }, []);
  const waiting = inbox.threads.filter(t => !t.last.staff);
  const stats = [
    ["Live offers", offers.filter(o => status(o) === "Live").length, "offers"],
    ["Drafts", offers.filter(o => status(o) === "Draft").length, "offers"],
    ["Need a reply", waiting.length, "inbox"],
    ["Customers", inbox.customers.filter(c => c.user_id !== member?.user_id).length, "customers"],
  ];
  if (!menu.some(([key]) => key === section)) return <Navigate to="/admin" replace />;
  return <div className="workspace">
    <aside className="desk-sidebar">
      <Brand />
      <nav aria-label="Management">
        {menu.map(([key, label, Icon]) => <Link key={key} to={"/admin/" + key} aria-current={key === section ? "page" : undefined}>
          <Icon size={19} />{label}{key === "inbox" && !!waiting.length && <b>{waiting.length}</b>}</Link>)}
      </nav>
      <div><Link className="subtle" to="/"><Globe2 size={17} />View website</Link>
        <small>{member?.email}</small><SignOut /></div>
    </aside>
    <main>
      <div className="desk-top between">
        <span className="eyebrow">Gostivar · Agency desk</span>
        <div className="desk-actions"><Link to="/" className="subtle">Website <ArrowUpRight size={16} /></Link><SignOut /></div>
      </div>
      {preview && <div className="local-bar between"><span>Local preview · Changes stay in this browser</span>
        <button onClick={() => enterPreview(false)}>Switch to traveler →</button></div>}
      {error && <button className="subtle" onClick={load}>Couldn’t load offers. Retry</button>}
      {inbox.state === "error" && <button className="subtle" onClick={inbox.reload}>Couldn’t sync customer data. Retry</button>}
      {section === "overview" && <>
        <div className="desk-hero">
          <img src="/images/riviera.webp" alt="" />
          <span>Swiss Travel · {content.address}</span>
          <h1>Agency overview</h1>
          <Link to="/admin/offers?new=1" className="btn"><Plus size={17} />New offer</Link>
        </div>
        <div className="desk-stats">{stats.map(([name, value, page]) => <Link to={"/admin/" + page} key={name}><span>{name}</span><b>{value}</b><ArrowUpRight size={17} /></Link>)}</div>
        <div className="desk-panels">
          <section className="desk-card">
            <div className="between"><h2>Latest inquiries</h2><Link to="/admin/inbox" className="text-link">Inbox</Link></div>
            {inbox.threads.slice(0,5).map(t => <Link className="desk-item" to={"/admin/inbox?thread=" + encodeURIComponent(t.key)} key={t.key}>
              <div><b>{t.last.subject}</b><small>{inbox.customers.find(c => c.user_id === t.last.user_id)?.email}</small></div>
              <span className={t.last.staff ? "state Live" : "state Scheduled"}>{t.last.staff ? "Replied" : "New"}</span>
            </Link>)}
            {!inbox.threads.length && <p>Website inquiries and replies will appear here.</p>}
          </section>
          <section className="desk-card">
            <div className="between"><h2>Recent offers</h2><Link to="/admin/offers" className="text-link">Manage</Link></div>
            {offers.slice(0,5).map(o => <Link key={o.id} className="desk-item" to="/admin/offers">
              <div><b>{o.title}</b><small>{o.destination} · {o.priceFrom} {o.currency}</small></div>
              <span className={"state " + status(o)}>{status(o)}</span>
            </Link>)}
            {!offers.length && <p>Create a new offer to set a price, choose a photo and schedule publication.</p>}
          </section>
        </div>
        {!preview && <PasswordSettings />}
      </>}
      {section === "offers" && <AdminOffers offers={offers} reload={load} create={params.has("new")} />}
      {section === "inbox" && <><h1>Inbox</h1><Inbox key={params.toString()} staff inbox={inbox} recipient={params.get("to") || undefined}
        start={params.has("to") ? "new" : params.get("thread") || undefined} /></>}
      {section === "customers" && <Customers inbox={inbox} />}
      {section === "website" && <SiteEditor />}
    </main>
  </div>;
}
