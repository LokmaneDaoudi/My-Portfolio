import { Link } from "react-router-dom";
import logoUrl from "../assets/logo.svg";
import "./LogoMark.css";

// Lokmane's mark: the source SVG drawn in white, with a slow sheen sweep and a
// gentle float. The SVG is used as a CSS mask so the moving highlight is
// clipped to the logo shape.
export default function LogoMark({ onLight = false }) {
  return (
    <Link
      to="/"
      className={`logo${onLight ? " logo--ink" : ""}`}
      aria-label="Lokmane, home"
      data-cursor
    >
      <span
        className="logo__mark"
        style={{ "--logo": `url(${logoUrl})` }}
        aria-hidden="true"
      />
    </Link>
  );
}
