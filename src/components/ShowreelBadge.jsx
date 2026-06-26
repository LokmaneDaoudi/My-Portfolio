import { showreel } from "../data/projects";
import "./ShowreelBadge.css";

// Bottom-left badge: a small reel thumbnail with circular text orbiting it.
export default function ShowreelBadge() {
  const ring = "showreel • 2025 • showreel • 2025 • ";
  return (
    <button type="button" className="reel" aria-label="Play showreel" data-cursor>
      <svg className="reel__ring" viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <path
            id="reel-circle"
            d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0"
          />
        </defs>
        <text className="reel__text">
          <textPath href="#reel-circle" startOffset="0">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="reel__thumb">
        <img src={showreel.thumb} alt={showreel.alt} loading="lazy" />
        <span className="reel__play" aria-hidden="true">
          ▶
        </span>
      </span>
    </button>
  );
}
