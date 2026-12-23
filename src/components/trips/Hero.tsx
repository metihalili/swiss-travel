import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { useAgency } from "../../features/agency/context";
import { photo } from "../../features/trips/destinations";
import { useTravel } from "../../features/trips/trip";
import TripFinder from "./TripFinder";

const scenes = [
  { id: "amalfi", location: "Positano, Italy" },
  { id: "cappadocia", location: "Cappadocia, Türkiye" },
  { id: "resort", location: "Maldives", destination: "maldives" },
  { id: "alps", location: "Jungfrau, Switzerland" },
];

export default function Hero() {
  const { content } = useAgency();
  const destinations = content.guides;
  const first = scenes.find(s => s.id === content.firstSlide) || scenes[0];
  const slides = [first, ...scenes.filter(s => s !== first)];
  const [index, setIndex] = useState(0);
  const { inquire } = useTravel();
  const slide = slides[index];
  const place = destinations.find(p => p.id === (slide.destination || slide.id));
  function move(delta: number) {
    setIndex((index + delta + slides.length) % slides.length);
  }

  return (
    <section className="hero" aria-label="Featured destinations">
      <div className="hero-scene">
        <picture key={slide.id}>
          <source media="(max-width: 620px)" srcSet={photo(slide.id)} />
          <img src={photo(slide.id + "-wide")} fetchPriority="high" alt={slide.location} />
        </picture>
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <h1>{content.headline}<br />
              <em>{content.accent}</em>
              <svg className="flight-path" viewBox="0 0 188 96" aria-hidden="true">
                <path d="M3 77C28 87 96 65 80 37 64 9 29 62 78 66 114 69 140 41 154 25" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round"/>
                <path fill="currentColor" d="M182 2c-3-1-7 1-10 4l-10 10-22-4-5 4 19 9-7 9-8-1-3 3 10 5 5 10 3-3-1-8 9-8 10 19 4-5-5-22 10-12c3-4 4-8 1-10Z"/>
              </svg>
            </h1>
            <p>{content.intro}</p>
          </div>
          <div className="hero-controls">
            <div className="slide-nav">
              <button aria-label="Previous destination" onClick={() => move(-1)}><ArrowLeft size={21} /></button>
              <button aria-label="Next destination" onClick={() => move(1)}><ArrowRight size={21} /></button>
              <span className="slide-progress">0{index + 1}<span><i style={{ width: (index + 1) * 100 / slides.length + "%" }} /></span>0{slides.length}</span>
            </div>
            <button className="location" aria-live="polite" onClick={() => inquire({ place, showPlan: true })}>
              <MapPin size={18} />{slide.location}
            </button>
          </div>
        </div>
      </div>
      <div className="wrap finder-wrap"><TripFinder /></div>
    </section>
  );
}
