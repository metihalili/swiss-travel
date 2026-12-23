import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ChevronDown, Compass, MapPin, Minus, Plus, Search as SearchIcon, UsersRound } from "lucide-react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useAgency } from "../../features/agency/context";
import { matchesPlace, photo } from "../../features/trips/destinations";
import { dateKey, displayDate, party, readSearch, type Search } from "../../features/trips/trip";

type Panel = "where" | "dates" | "travelers";

export default function TripFinder({ initial = readSearch() }: { initial?: Search }) {
  const { content: { guides: destinations } } = useAgency();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(initial);
  const [panel, open] = useState<Panel | null>(null);
  const finder = useRef<HTMLFormElement>(null);
  const { where, from, to, adults, children } = trip;
  const matches = destinations.filter(item => matchesPlace(item, where));
  const toggle = (next: Panel) => open(next === panel ? null : next);

  useEffect(() => {
    if (!panel) return;
    const popup = finder.current?.querySelector(".popup");
    popup?.scrollIntoView({ block: "nearest" });
    function outside(e: Event) {
      if (!finder.current?.contains(e.target as Node)) open(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);

  function choose(place: string) {
    setTrip({ ...trip, where: place });
    open(null);
    finder.current?.querySelector<HTMLButtonElement>(".date-button")?.focus();
  }

  return (
    <form ref={finder} className="finder" aria-label="Find a trip"
      onKeyDown={e => { if (e.key === "Escape") open(null); }}
      onSubmit={e => {
        e.preventDefault();
        open(null);
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(trip)) {
          if (String(value).trim()) params.set(key, String(value).trim());
        }
        navigate("/destinations?" + params.toString());
      }}>
      <div className="field-block destination-block">
        <label className="finder-field">
          <MapPin className="finder-icon" />
          <span><b>Destination</b>
            <input autoComplete="off" placeholder="Where to?" value={where}
              maxLength={80} onFocus={e => { open("where"); e.target.select(); }}
              onClick={() => open("where")}
              onChange={e => { setTrip({ ...trip, where: e.target.value }); open("where"); }}
              onKeyDown={e => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (panel !== "where") open("where");
                  else finder.current?.querySelector<HTMLButtonElement>(".suggestions button")?.focus();
                }
              }}
            />
          </span>
          <ChevronDown size={17} />
        </label>
        {panel === "where" && <div className="popup suggestions">
          <button type="button" onClick={() => choose("")}><Compass size={21} /> All destinations</button>
          {matches.map(p => <button key={p.id} type="button" onClick={() => choose(p.name)}>
            <img alt="" src={photo(p.id)} /> <span>{p.name}<small>{p.region}</small></span>
          </button>)}
          {!matches.length && <button type="button" onClick={() => choose(where)}><MapPin size={20} /> Enter “{where}” as a custom trip</button>}
        </div>}
      </div>

      <div className="field-block dates-block">
        <button type="button" className="finder-field date-button" aria-expanded={panel === "dates"}
          onClick={() => toggle("dates")}>
          <CalendarDays className="finder-icon" />
          <span><b>Travel dates</b>
            <span>{from ? displayDate(from) + (to ? " – " + displayDate(to) : " onwards") : "Select dates"}</span>
          </span>
          <ChevronDown size={17} />
        </button>
        {panel === "dates" && <div className="popup calendar">
          <strong>{to ? displayDate(from) + " – " + displayDate(to, true) : from ? "Select return or finish" : "Select departure"}</strong>
          <DayPicker mode="range" weekStartsOn={1} startMonth={new Date()} disabled={{ before: new Date() }}
            defaultMonth={from ? new Date(from + "T12:00:00") : new Date()}
            selected={{ from: from ? new Date(from + "T12:00:00") : undefined,
              to: to ? new Date(to + "T12:00:00") : undefined }}
            onDayClick={(day, modifiers) => {
              if (modifiers.disabled) return;
              const key = dateKey(day);
              if (!from || to || key < from) setTrip({ ...trip, from: key, to: "" });
              else setTrip({ ...trip, to: key });
            }} />
          <div className="popup-actions">
            <button type="button" onClick={() => setTrip({ ...trip, from: "", to: "" })}>Clear dates</button>
            <button type="button" className="btn" onClick={() => open(null)}>Done</button>
          </div>
        </div>}
      </div>

      <div className="field-block travelers-block">
        <button type="button" className="finder-field" aria-expanded={panel === "travelers"}
          onClick={() => toggle("travelers")}>
          <UsersRound className="finder-icon" />
          <span><b>Travelers</b><span>{party(adults, children)}</span></span>
          <ChevronDown size={17} />
        </button>
        {panel === "travelers" && <div className="popup passengers">
          {(["adults", "children"] as const).map(key => (
            <div className="stepper" key={key}>
              <b>{key === "adults" ? "Adults" : "Children"}</b>
              <button type="button" aria-label={"Fewer " + key} disabled={trip[key] <= (key === "adults" ? 1 : 0)}
                onClick={() => setTrip({ ...trip, [key]: trip[key] - 1 })}><Minus size={16} /></button>
              <span aria-live="polite">{trip[key]}</span>
              <button type="button" aria-label={"More " + key} disabled={trip[key] >= 20}
                onClick={() => setTrip({ ...trip, [key]: trip[key] + 1 })}><Plus size={16} /></button>
            </div>
          ))}
          <button type="button" className="btn" onClick={() => open(null)}>Done</button>
        </div>}
      </div>

      <button type="submit" className="btn search-btn"><SearchIcon size={21} /> Search trips</button>
    </form>
  );
}
