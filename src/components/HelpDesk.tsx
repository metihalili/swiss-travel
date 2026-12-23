import { useState } from "react";
import { ArrowRight, MessageCircleMore, X } from "lucide-react";
import { useAgency } from "../features/agency/context";
import { useTravel } from "../features/trips/trip";

export default function HelpDesk() {
  const [open, show] = useState(false);
  const [selected, select] = useState(-1);
  const { content, ask } = useAgency();
  const { contact } = useTravel();
  const { questions } = content;
  return <div className="help-desk" onKeyDown={e => { if (e.key === "Escape") show(false); }}>
    {open && <section aria-label="Quick answers" id="quick-answers">
      <header><img src="/swiss.svg" width="33" alt="" /><div><b>Swiss Travel</b><small>Gostivar office</small></div>
        <button onClick={() => show(false)} aria-label="Close help"><X size={20} /></button></header>
      <div className="help-body">
        <h3>How can we help?</h3>
        {questions.map(([q,a], i) => <div key={i}>
          <button aria-expanded={selected === i} onClick={() => select(selected === i ? -1 : i)}>{q}</button>
          {selected === i && <p>{a}</p>}
        </div>)}
        <button className="btn" onClick={() => ask(questions[selected]?.[0])}>Message our team <ArrowRight size={16} /></button>
        <button className="subtle" onClick={() => { show(false); contact(); }}>Call or use WhatsApp</button>
      </div>
    </section>}
    <button className="help-bubble" aria-label="Ask Swiss Travel" aria-expanded={open} aria-controls={open ? "quick-answers" : undefined} onClick={() => show(!open)}>
      {open ? <X /> : <MessageCircleMore size={26} />}
    </button>
  </div>;
}
