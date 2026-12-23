import { useState, type FormEvent } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import { saveContent, type Content } from "../../features/agency/content";

export default function SiteEditor() {
  const { content, update } = useAgency();
  const [c, set] = useState(content);
  const [section, change] = useState("Office");
  const [notice, notify] = useState("");
  const [busy, setBusy] = useState(false);
  function patch(value: Partial<Content>) {
    set({ ...c, ...value });
    notify("");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (c.popular.length !== 4) return notify("Choose four popular destinations in Homepage.");
    if (!c.services.some(s => s.enabled)) return notify("Keep at least one service visible.");
    if (!/^[\d+ ()-]{6,25}$/.test(c.mobile) || !/^\d{7,15}$/.test(c.whatsappNumber) || !/^[\w.]{1,30}$/.test(c.instagram))
      return notify("Check the phone numbers and Instagram username in Office.");
    setBusy(true);
    try {
      await saveContent(c);
      update(c);
      notify("Website updated.");
    } catch { notify("Couldn’t save. Check your access and try again."); }
    finally { setBusy(false); }
  }
  const tabs = ["Office", "Homepage", "Services", "Resorts", "Guides", "FAQs", "Reviews"];
  return <form onSubmit={save}>
    <div className="between"><h1>Website</h1>
      <button className="btn" disabled={busy}><Check size={17} />Save website</button></div>
    <div className="desk-filters">{tabs.map(t => <button key={t} type="button" aria-pressed={section === t} onClick={e => {
      if (e.currentTarget.form?.reportValidity()) change(t);
    }}>{t}</button>)}</div>
    {notice && <p role="status">{notice}</p>}
    <section className="desk-card desk-form">
      {section === "Office" && <>
        <h2>Gostivar office</h2>
        <div className="pair">
          <label>Mobile<input required value={c.mobile} onChange={e => patch({ mobile: e.target.value })} /></label>
          <label>Office phone<input type="tel" pattern="[0-9+ ]{6,25}" value={c.office} onChange={e => patch({ office: e.target.value })} /></label>
          <label>WhatsApp · country code and digits only<input required pattern="[0-9]{7,15}" value={c.whatsappNumber} onChange={e => patch({ whatsappNumber: e.target.value })} /></label>
          <label>Instagram username<input pattern="[a-zA-Z0-9_.]{1,30}" required value={c.instagram} onChange={e => patch({ instagram: e.target.value })} /></label>
        </div>
        <label>Address<input required maxLength={120} value={c.address} onChange={e => patch({ address: e.target.value })} /></label>
        <label>Office hours · leave blank to hide<input maxLength={120} value={c.hours} onChange={e => patch({ hours: e.target.value })} /></label>
      </>}
      {section === "Homepage" && <>
        <h2>Homepage banner</h2>
        <div className="pair"><label>Headline<input required maxLength={22} value={c.headline} onChange={e => patch({ headline: e.target.value })} /></label>
          <label>Italic line<input required maxLength={18} value={c.accent} onChange={e => patch({ accent: e.target.value })} /></label></div>
        <label>Introduction<textarea required maxLength={118} value={c.intro} onChange={e => patch({ intro: e.target.value })} /></label>
        <div className="pair">
          <label>First banner photo<select value={c.firstSlide} onChange={e => patch({ firstSlide: e.target.value })}>
            <option value="amalfi">Positano</option><option value="cappadocia">Cappadocia</option>
            <option value="resort">Maldives</option><option value="alps">Jungfrau</option>
          </select></label>
          <label>Featured travel guide<select value={c.featuredGuide} onChange={e => patch({ featuredGuide: e.target.value })}>
            {c.guides.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select></label>
        </div>
        <h2>Popular destinations · choose four</h2>
        <div className="pair">{c.guides.map(g => <label className="tick" key={g.id}><input type="checkbox"
          checked={c.popular.includes(g.id)} onChange={e => patch({ popular: e.target.checked ? [...c.popular, g.id] : c.popular.filter(id => id !== g.id) })} />
          {g.name}</label>)}</div>
        <small>Use the star in Offers to prioritize live deals on the homepage.</small>
      </>}
      {section === "Services" && c.services.map(s => {
        const edit = (fields: Partial<typeof s>) => patch({ services: c.services.map(item => item === s ? { ...s, ...fields } : item) });
        return <div className="setting-group" key={s.id}>
          <label className="tick"><input type="checkbox" checked={s.enabled} onChange={e => edit({ enabled: e.target.checked })} />Show on website</label>
          <label>Service name<input required maxLength={32} value={s.label} onChange={e => edit({ label: e.target.value })} /></label>
          <label>Description<input required maxLength={120} value={s.description} onChange={e => edit({ description: e.target.value })} /></label>
        </div>;
      })}
      {section === "Resorts" && c.resorts.map(r => {
        const edit = (fields: Partial<typeof r>) => patch({ resorts: c.resorts.map(item => item === r ? { ...r, ...fields } : item) });
        return <div className="setting-group" key={r.id}>
          <label className="tick"><input type="checkbox" checked={r.enabled} onChange={e => edit({ enabled: e.target.checked })} />Show {r.city} idea</label>
          <label>Resort name<input required value={r.hotel} maxLength={70} onChange={e => edit({ hotel: e.target.value })} /></label>
          <label>Trip description<input required value={r.text} maxLength={150} onChange={e => edit({ text: e.target.value })} /></label>
        </div>;
      })}
      {section === "Guides" && c.guides.map(g => {
        const edit = (fields: Partial<typeof g>) => patch({ guides: c.guides.map(item => item === g ? { ...g, ...fields } : item) });
        return <details key={g.id}><summary>{g.name} · {g.duration}</summary><div className="setting-group">
          <label>Title<input required value={g.title} maxLength={90} onChange={e => edit({ title: e.target.value })} /></label>
          <label>Introduction<textarea required value={g.description} maxLength={500} onChange={e => edit({ description: e.target.value })} /></label>
          <label>Highlights · separate with commas<input required value={g.highlights.join(",")} onChange={e => edit({ highlights: e.target.value.split(",") })} /></label>
          {g.days.map((day,i) => <label key={i}>Day {i + 1}<input required maxLength={300} value={day}
            onChange={e => edit({ days: g.days.map((d,j) => i === j ? e.target.value : d) })} /></label>)}
        </div></details>;
      })}
      {section === "FAQs" && <>
        <h2>Quick answers</h2>
        {c.questions.map(([q,a],i) => <div className="setting-group" key={i}>
          <label>Question<input required maxLength={130} value={q} onChange={e => patch({ questions: c.questions.map((pair,j) => i === j ? [e.target.value,a] : pair) })} /></label>
          <label>Answer<textarea required maxLength={600} value={a} onChange={e => patch({ questions: c.questions.map((pair,j) => i === j ? [q,e.target.value] : pair) })} /></label>
          <button type="button" className="subtle" onClick={() => patch({ questions: c.questions.filter((_,j) => i !== j) })}><Trash2 size={16} />Remove</button>
        </div>)}
        <button className="secondary" type="button" onClick={() => patch({ questions: [...c.questions, ["",""]] })}><Plus size={16} />Add question</button>
      </>}
      {section === "Reviews" && <>
        <h2>Traveler reviews</h2><p>Publish only reviews you have permission to share.</p>
        {c.reviews.map((r,i) => {
          const edit = (fields: Partial<typeof r>) => patch({ reviews: c.reviews.map(item => item === r ? { ...r, ...fields } : item) });
          return <div key={i} className="setting-group">
            <div className="pair"><label>Name<input required maxLength={45} value={r.name} onChange={e => edit({ name: e.target.value })} /></label>
              <label>City<input required maxLength={45} value={r.city} onChange={e => edit({ city: e.target.value })} /></label></div>
            <label>Quote<textarea required maxLength={400} value={r.text} onChange={e => edit({ text: e.target.value })} /></label>
            <button type="button" className="subtle" onClick={() => patch({ reviews: c.reviews.filter((_,j) => i !== j) })}><Trash2 size={16} />Remove</button>
          </div>;
        })}
        <button className="secondary" type="button" onClick={() => patch({ reviews: [...c.reviews, { name:"", city:"", text:"" }] })}><Plus size={16} />Add review</button>
      </>}
    </section>
  </form>;
}
