import { useState, type FormEvent } from "react";
import { ArrowLeft, Copy, Download, Eye, EyeOff, ImagePlus, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import type { Offer, OfferCategory } from "../../features/offers/Offers.types";
import { offersApi, status } from "../../features/offers/offers.api";
import { uploadOfferImage } from "../../features/offers/offers.upload";
import { destinations, photo } from "../../features/trips/destinations";
import { displayDate } from "../../features/trips/trip";

const empty: Offer = { id: "", createdAt: "", title: "", destination: "", category: "Holiday", currency: "EUR", priceFrom: 0, active: false };
const categories: OfferCategory[] = ["Holiday", "Flights", "CityBreak", "Summer", "LastMinute", "Other"];
const gallery = [...destinations.map(d => d.id), "flight", "bodrum", "hurghada"];

function Editor({ initial, close, commit }: { initial: Offer; close: () => void; commit: (offer: Offer) => Promise<void> }) {
  const { content } = useAgency();
  const [o, set] = useState(initial);
  const [included, setIncluded] = useState(initial.includes?.join("\n") || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const patch = (changes: Partial<Offer>) => set(prev => ({ ...prev, ...changes }));
  function template(id: string) {
    const resort = content.resorts.find(r => r.id === id);
    if (!resort) return;
    patch({ title: resort.hotel, destination: resort.city, imageUrl: photo(id), active: false });
    setIncluded(resort.text);
  }
  async function upload(file: File) {
    setBusy(true);
    setError("");
    try { patch({ imageUrl: await uploadOfferImage(file) }); }
    catch (e) { setError(e instanceof Error ? e.message : "Photo upload failed."); }
    finally { setBusy(false); }
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const offer = { ...o, title: o.title.trim(), destination: o.destination.trim(),
      includes: included.split("\n").map(s => s.trim()).filter(Boolean) };
    if (!offer.title || !offer.destination) return setError("Add a title and destination.");
    if (offer.endDate && offer.publishOn && offer.endDate < offer.publishOn) return setError("Choose a publication date before the offer ends.");
    if (offer.active && status(offer) === "Draft") return setError("Rename the sample before publishing.");
    setBusy(true);
    try { await commit(offer); }
    catch { setError("Couldn’t save the offer. Check permissions, fields and available storage."); setBusy(false); }
  }

  return <form className="edit-offer" onSubmit={submit}>
    <button type="button" className="subtle" onClick={close}><ArrowLeft size={16} />All offers</button>
    <div className="between"><h1>{initial.id ? "Edit offer" : "New offer"}</h1>
      <div className="desk-actions"><button type="button" className="secondary" onClick={close}>Cancel</button>
        <button className="btn" disabled={busy}>{busy ? "Working…" : "Save offer"}</button></div>
    </div>
    <div className="edit-columns">
      <section className="desk-card desk-form">
        <h2>Trip details</h2>
        {!initial.id && <label>Start with a resort idea
          <select defaultValue="" onChange={e => template(e.target.value)}>
            <option value="">Custom offer</option>
            {content.resorts.map(r => <option value={r.id} key={r.id}>{r.hotel}</option>)}
          </select>
        </label>}
        <label>Offer title<input value={o.title} maxLength={90} required onChange={e => patch({ title: e.target.value })} placeholder="Seven nights on the Turkish Riviera" /></label>
        <div className="pair">
          <label>Destination<input required value={o.destination} maxLength={65} onChange={e => patch({ destination: e.target.value })} placeholder="Antalya, Türkiye" /></label>
          <label>Category<select value={o.category} onChange={e => patch({ category: e.target.value as OfferCategory })}>
            {categories.map(cat => <option key={cat} value={cat}>{cat.replace(/([a-z])([A-Z])/g, "$1 $2")}</option>)}</select></label>
          <label>Price from<input type="number" min="0.01" step="0.01" max="9999999" required value={o.priceFrom || ""} onChange={e => patch({ priceFrom: Number(e.target.value) })} /></label>
          <label>Currency<select value={o.currency} onChange={e => patch({ currency: e.target.value as Offer["currency"] })}><option>EUR</option><option>CHF</option></select></label>
          <label>Start date<input type="date" value={o.startDate || ""} onChange={e => patch({ startDate: e.target.value })} /></label>
          <label>End date<input type="date" min={o.startDate || ""} value={o.endDate || ""} onChange={e => patch({ endDate: e.target.value })} /></label>
        </div>
        <label>Included services · one per line<textarea value={included} rows={4} maxLength={800} placeholder="Return flights, airport transfers…" onChange={e => setIncluded(e.target.value)} /></label>
        <h2>Offer photo</h2>
        <div className="photo-picker">
          {gallery.map(id => <button type="button" aria-label={"Choose " + id} key={id} aria-pressed={o.imageUrl === photo(id)} onClick={() => patch({ imageUrl: photo(id) })}>
            <img alt="" src={photo(id)} /></button>)}
        </div>
        <label className="upload"><span><ImagePlus size={17} />Upload a public photo · 2 MB max</span>
          <input type="file" accept="image/png,image/webp,image/jpeg" disabled={busy} onChange={e => { if (e.target.files?.[0]) void upload(e.target.files[0]); }} /></label>
      </section>
      <aside>
        <section className="desk-card desk-form">
          <div className="between"><h2>Visibility</h2><span className={"state " + status(o)}>{status(o)}</span></div>
          <label className="tick"><input type="checkbox" checked={o.active} onChange={e => patch({ active: e.target.checked })} />Publish on website</label>
          <label>Publish on<input type="date" value={o.publishOn || ""} onChange={e => patch({ publishOn: e.target.value })} /></label>
          <small>Leave blank to publish immediately. Offers expire after the end date in Gostivar.</small>
          <label className="tick"><input type="checkbox" checked={!!o.featured} onChange={e => patch({ featured: e.target.checked })} />Feature on homepage</label>
        </section>
        <article className="offer">
          <img src={o.imageUrl || photo("flight")} alt="" />
          <div><span className="kicker">{o.category}</span><h3>{o.title || "Your offer"}</h3><p>{o.destination || "Destination"}</p>
            <p>{included.split("\n").filter(Boolean).join(" · ")}</p><b>From {o.priceFrom} {o.currency}</b>
          </div>
        </article>
        {error && <p role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Working…" : "Save changes"}</button>
      </aside>
    </div>
  </form>;
}

export default function AdminOffers({ offers, reload, create }: { offers: Offer[]; reload: () => Promise<void>; create: boolean }) {
  const [editing, edit] = useState<Offer | null>(create ? empty : null);
  const [filter, setFilter] = useState("All");
  const [query, search] = useState("");
  const [sort, setSort] = useState("Newest");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const visible = offers.filter(o => (filter === "All" || filter === status(o)) &&
    [o.title, o.destination, o.category].join(" ").toLowerCase().includes(query.toLowerCase()));
  if (sort === "Destination") visible.sort((a, b) => a.destination.localeCompare(b.destination));
  if (sort === "Ending soon") visible.sort((a, b) => (a.endDate || "9999").localeCompare(b.endDate || "9999"));
  function open(item: Offer | null) {
    edit(item);
    window.scrollTo(0, 0);
  }
  async function change(action: () => Promise<void>, message: string) {
    setBusy(true);
    try { await action(); await reload(); setFeedback(message); }
    catch { setFeedback("Cannot update this offer. Check your access and try again."); }
    finally { setBusy(false); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(offers, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "swiss-travel-offers.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (editing) return <Editor initial={editing} close={() => open(null)} commit={async offer => {
    await offersApi.save(offer);
    await reload();
    setFilter("All");
    search("");
    open(null);
    setFeedback("Offer saved · " + status(offer));
  }} />;
  return <>
    <div className="between">
      <h1>Travel offers</h1>
      <div className="desk-actions"><button className="secondary" onClick={download} disabled={!offers.length}><Download size={16} />Export</button>
        <button className="btn" onClick={() => open(empty)}><Plus size={18} />New offer</button></div>
    </div>
    <div className="desk-filters">{["All", "Live", "Draft", "Scheduled", "Expired"].map(f =>
      <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f} <b>{f === "All" ? offers.length : offers.filter(o => status(o) === f).length}</b></button>)}</div>
    <section className="desk-card">
      <div className="between"><label className="search-box"><Search size={18} /><input type="search" aria-label="Search offers" placeholder="Search title or destination" value={query} onChange={e => search(e.target.value)} /></label>
        <select aria-label="Sort offers" value={sort} onChange={e => setSort(e.target.value)}><option>Newest</option><option>Destination</option><option>Ending soon</option></select></div>
      {feedback && <p role="status">{feedback}</p>}
      {visible.map(o => <div className="deal-row" key={o.id}>
        <img src={o.imageUrl || photo("flight")} alt="" />
        <div><button onClick={() => open(o)}>{o.title}</button><small>{o.destination} · {o.category}</small></div>
        <div><b>{o.priceFrom} {o.currency}</b><small>{o.endDate ? "Ends " + displayDate(o.endDate, true) : "No end date"}</small></div>
        <span className={"state " + status(o)}>{status(o)}</span>
        <div className="row-buttons">
          <button title="Edit" onClick={() => open(o)}><Pencil /></button>
          <button title="Duplicate" onClick={() => open({ ...o, id: "", active: false, featured: false, title: (o.title + " (copy)").slice(0, 90) })}><Copy /></button>
          <button title={o.featured ? "Unfeature" : "Feature"} disabled={busy} onClick={() => change(() => offersApi.save({ ...o, featured: !o.featured }), "Homepage preference updated.")}>
            <Star fill={o.featured ? "currentColor" : "none"} /></button>
          <button title={o.active ? "Unpublish" : "Publish"} disabled={busy} onClick={() => {
            if (!o.active && ["Expired", "Draft"].includes(status({ ...o, active: true }))) return open(o);
            void change(() => offersApi.save({ ...o, active: !o.active }), "Visibility updated.");
          }}>{o.active ? <EyeOff /> : <Eye />}</button>
          <button title="Delete" disabled={busy} onClick={() => { if (confirm("Permanently delete “" + o.title + "”?")) void change(() => offersApi.remove(o.id), "Offer deleted."); }}><Trash2 /></button>
        </div>
      </div>)}
      {!visible.length && <div className="desk-empty"><h3>{offers.length ? "No matching offers" : "Create your first offer"}</h3>
        <p>{offers.length ? "Try another search or status." : "Start with a resort idea or create a package from scratch."}</p>
        {!offers.length && <button className="btn" onClick={() => open(empty)}>Create offer</button>}</div>}
    </section>
  </>;
}
