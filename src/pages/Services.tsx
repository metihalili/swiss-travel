import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BedDouble, Check, Headphones, MapPin, MessageCircle, Palmtree, Phone, PlaneTakeoff, Plus } from "lucide-react";
import Reviews from "../components/trips/Reviews";
import { call, dateKey, displayDate, party, phones, whatsapp } from "../features/trips/trip";
import { destinations } from "../features/trips/destinations";

const services = [
  { id: "holiday", label: "Holiday package", icon: Palmtree, description: "Bring flights, accommodation and transfers together in one request." },
  { id: "flight", label: "Flights", icon: PlaneTakeoff, description: "Compare fares and routes for a one-way or return journey." },
  { id: "hotel", label: "Hotel stay", icon: BedDouble, description: "Find a hotel to match your location, meal plan and room preferences." },
  { id: "help", label: "Travel assistance", icon: Headphones, description: "Ask about a booking, a change of dates or the documents for a trip." },
];

const questions = [
  ["What happens after I send a request?", "Our team checks the available options and replies on WhatsApp. Review the dates, total price and what’s included with your agent before confirming a booking."],
  ["Can I ask for a quote without fixed dates?", "Yes. Leave the date fields blank and tell us which month or weeks work for you. For a flexible flight search, include any airports you’re happy to use."],
  ["Can you help with an existing booking?", "Choose Travel assistance in the planner and describe the change you need. Keep passport numbers, payment details and other sensitive information out of the request."],
  ["Can I customize one of the itineraries?", "Yes. The day plans are suggestions. Tell us which stops you want to keep, how long you’d like to stay and which activities matter most to you."],
];

function Planner({ initial }: { initial: string | null }) {
  const [type, choose] = useState(services.find(s => s.id === initial) || services[0]);
  const [step, setStep] = useState(initial === type.id ? 1 : 0);
  const [origin, setOrigin] = useState("");
  const [where, setWhere] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [single, setSingle] = useState(false);
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [notes, setNotes] = useState("");
  const [budget, setBudget] = useState("");
  const flight = type.id === "flight";
  const help = type.id === "help";
  const hotel = type.id === "hotel";
  const oneWay = flight && single;
  const today = dateKey(new Date());
  const rows = [
    ["Service", type.label + (flight ? oneWay ? " · One way" : " · Return" : "")],
    ...(!help && !hotel && origin.trim() ? [["Leaving from", origin.trim()]] : []),
    ...(where.trim() ? [["Destination", where.trim()]] : []),
    ...(!help ? [
      ["Dates", (start ? displayDate(start, true) : "Flexible") + (!oneWay && end ? " – " + displayDate(end, true) : "")],
      ["Travelers", party(adults, kids)],
      ...(budget ? [["Total budget", "€" + budget]] : []),
    ] : []),
    ...(notes.trim() ? [["Details", notes.trim()]] : []),
  ];
  const message = ["Hello Swiss Travel! Could you help me with this request?", ...rows.map(row => row.join(": "))].join("\n");

  function go(next: number) {
    setStep(next);
    const panel = document.getElementById("planner");
    if (panel && panel.getBoundingClientRect().top < 80) panel.scrollIntoView();
    requestAnimationFrame(() => document.getElementById("planner-title")?.focus({ preventScroll: true }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (step < 2) go(step + 1);
    else window.open(whatsapp(message), "_blank", "noopener,noreferrer");
  }
  return <div className="planner" id="planner">
    <div className="planner-cover">
      <img src="/images/wing.webp" alt="" />
      <div>
        <span className="eyebrow">Our services</span>
        <h1>Plan with <em>us.</em></h1>
        <p>Tell us what you need. A travel agent in Gostivar will help you put the details together.</p>
      </div>
      <a href={call(phones[0])}><Phone size={18} />{phones[0]}</a>
    </div>
    <form className="planner-form" onSubmit={submit}>
      <ol className="steps" aria-label="Request progress">
        {["Service", "Details", "Review"].map((text, i) => <li key={text} aria-current={step === i ? "step" : undefined}>
          <button type="button" disabled={i >= step} onClick={() => go(i)}>
            <span>{i < step ? <Check size={14} /> : i + 1}</span>{text}
          </button>
        </li>)}
      </ol>
      <h2 id="planner-title" tabIndex={-1}>{["How can we help?", type.label, "Review your request"][step]}</h2>
      {step === 0 && <div className="service-options">
        {services.map(({ id, label, icon: Icon, description }, i) => (
          <button type="button" key={id} aria-pressed={id === type.id} onClick={() => choose(services[i])}>
            <Icon size={23} />
            <span><b>{label}</b>{description}</span>
            <i>{id === type.id && <Check size={14} />}</i>
          </button>
        ))}
      </div>}
      {step === 1 && <div className="planner-fields">
        {flight && <div className="flight-options span-all">
          {["Return", "One way"].map((name, i) => <button key={name} type="button"
            aria-pressed={single === !!i} onClick={() => setSingle(!!i)}>{name}</button>)}
        </div>}
        {!help && !hotel && <label>Leaving from
          <input placeholder="City or airport" maxLength={80} value={origin} onChange={e => setOrigin(e.target.value)}
            required={flight} pattern={flight ? ".*\\S.*" : undefined} />
        </label>}
        <label className={help || hotel ? "span-all" : ""}>Destination{help && " (optional)"}
          <input placeholder="City or country" list="places" value={where} maxLength={80} required={!help}
            pattern={help ? undefined : ".*\\S.*"} onChange={e => setWhere(e.target.value)} />
          <datalist id="places">{destinations.map(p => <option key={p.id} value={p.name} />)}</datalist>
        </label>
        {!help && <>
          <label className={oneWay ? "span-all" : ""}>{hotel ? "Check-in" : "Departure"}
            <input type="date" value={start} min={today} onChange={e => {
              setStart(e.target.value);
              if (end < e.target.value) setEnd("");
            }} />
          </label>
          {!oneWay && <label>{hotel ? "Check-out" : "Return"}
            <input type="date" value={end} min={start || today} onChange={e => setEnd(e.target.value)} />
          </label>}
          <label>Adults<select value={adults} onChange={e => setAdults(+e.target.value)}>
            {Array.from({ length: 20 }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select></label>
          <label>Children<select value={kids} onChange={e => setKids(+e.target.value)}>
            {Array.from({ length: 21 }, (_, i) => <option key={i}>{i}</option>)}
          </select></label>
          <label className="span-all">Total budget in EUR (optional)
            <input type="number" min={1} max={9999999} value={budget} onChange={e => setBudget(e.target.value)} placeholder="Flexible" />
          </label>
        </>}
        <label className="span-all">{help ? "How can we help?" : "Preferences (optional)"}
          <textarea value={notes} maxLength={600} rows={help ? 6 : 2} required={help}
            placeholder={help ? "Describe your question without personal or payment details." : flight ? "Cabin class, bags, flexible dates…" : "Room type, meals, preferred area…"}
            onChange={e => { setNotes(e.target.value); e.target.setCustomValidity(""); }}
            onBlur={e => e.target.setCustomValidity(help && !notes.trim() ? "Please describe your request." : "")} />
        </label>
      </div>}
      {step === 2 && <>
        <dl className="summary">{rows.map(([name, value]) =>
          <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <p className="review-note">Your request will open as a WhatsApp draft. Send it when you’re ready. Our team will confirm prices and availability.</p>
      </>}
      <div className="planner-buttons">
        {step > 0 && <button className="back" type="button" onClick={() => go(step - 1)}><ArrowLeft size={16} />Back</button>}
        <button className="btn" type="submit">
          {step === 2 ? <><MessageCircle size={17} />Open WhatsApp</> :
            <>{step === 0 ? "Continue" : "Review request"} <ArrowRight size={17} /></>}
        </button>
      </div>
    </form>
  </div>;
}

export default function Services() {
  const [params] = useSearchParams();
  return <>
    <section className="planner-section">
      <div className="wrap">
        <Planner key={params.toString()} initial={params.get("type")} />
      </div>
    </section>
    <section className="wrap section questions">
      <div>
        <span className="eyebrow">Before you book</span>
        <h2>Common questions</h2>
        <p><MapPin size={17} /> Gostivar, North Macedonia</p>
      </div>
      <div>
        {questions.map(([q, a]) => <details key={q}>
          <summary>{q}<Plus size={21} /></summary>
          <p>{a}</p>
        </details>)}
      </div>
    </section>
    <section className="wrap section featured" id="reviews">
      <span className="eyebrow">Traveler reviews</span>
      <h2>In their words</h2>
      <Reviews />
    </section>
  </>;
}
