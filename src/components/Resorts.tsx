import { ArrowUpRight, Heart, MessageSquare } from "lucide-react";
import { useAgency } from "../features/agency/context";
import { readSearch, useTravel } from "../features/trips/trip";
import { photo } from "../features/trips/destinations";

export default function Resorts({ favorites = false }: { favorites?: boolean }) {
  const { content, social, saved, toggle, ask } = useAgency();
  const { inquire } = useTravel();
  const resorts = content.resorts.filter(r => r.enabled && (!favorites || saved.includes("resort:" + r.id)));
  if (!resorts.length) return null;
  return <section className="resort-section">
    <div className="section-heading">
      <div><span className="eyebrow">From our Gostivar office</span><h2>Resort ideas</h2></div>
      <a href={social} className="text-link" target="_blank" rel="noreferrer">@{content.instagram} <ArrowUpRight size={18} /></a>
    </div>
    <p className="results-note">Inspired by past Swiss Travel trips. Ask us for current dates, prices and inclusions.</p>
    <div className="offer-grid">
      {resorts.map(r => {
        const id = "resort:" + r.id;
        const liked = saved.includes(id);
        return <article className="offer" key={id}>
          <img src={photo(r.id)} alt={r.city} loading="lazy" />
          <button className="save" aria-label={"Save " + r.hotel} aria-pressed={liked} onClick={() => toggle(id)}>
            <Heart size={18} fill={liked ? "currentColor" : "none"} />
          </button>
          <div>
            <span className="kicker">{r.city}</span><h3>{r.hotel}</h3><p>{r.text}</p>
            <a className="subtle" target="_blank" rel="noreferrer" href={"https://www.instagram.com/p/" + r.post + "/"}>View 2025 post <ArrowUpRight size={14} /></a>
            <div className="offer-action">
              <button className="text-link" onClick={() => inquire({ service: r.hotel, search: { ...readSearch(), where: r.city } })}>Get a quote <ArrowUpRight size={16} /></button>
              <button className="subtle" onClick={() => ask(r.hotel + " · " + r.city)}><MessageSquare size={16} />Ask a question</button>
            </div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
