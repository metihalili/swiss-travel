import { Quote } from "lucide-react";

const reviews = [
  { name: "Arben", city: "Gostivar", text: "Very fast reply and the best price. Everything was clear." },
  { name: "Elena", city: "Skopje", text: "Great support when we needed to change the dates." },
  { name: "Blerim", city: "Tetovo", text: "Professional service. I’ll book again with them." },
];

export default function Reviews() {
  return <div className="reviews">
    {reviews.map(r => (
      <figure key={r.name}>
        <Quote size={24} />
        <blockquote>“{r.text}”</blockquote>
        <figcaption>{r.name} <span>· {r.city}</span></figcaption>
      </figure>
    ))}
  </div>;
}
