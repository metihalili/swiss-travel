import { Link } from "react-router-dom";

export default function Brand() {
  return <Link className="brand" to="/" aria-label="Swiss Travel home">
    <img src="/swiss.svg" width="49" height="49" alt="" />
    <span>Swiss <strong>Travel</strong></span>
  </Link>;
}
