import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return <div className="wrap section empty">
    <span className="eyebrow">404</span>
    <h1>Page not found</h1>
    <p>We couldn’t find the page you were looking for.</p>
    <Link className="btn" to="/">Back to home <ArrowRight size={18} /></Link>
  </div>;
}
