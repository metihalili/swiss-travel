import { Quote } from "lucide-react";

import { useAgency } from "../../features/agency/context";

export default function Reviews() {
  const { content: { reviews } } = useAgency();
  return <div className="reviews">
    {reviews.map((r, index) => (
      <figure key={index}>
        <Quote size={24} />
        <blockquote>“{r.text}”</blockquote>
        <figcaption>{r.name} <span>· {r.city}</span></figcaption>
      </figure>
    ))}
  </div>;
}
