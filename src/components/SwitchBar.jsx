import { useState } from "react";
import { Link } from "react-router-dom";
import "./SwitchBar.css";

// Floating switcher: ← / → step through projects (looping); hovering an arrow
// peeks the target project; the center pill returns to all works (home).
export default function SwitchBar({ current, prev, next, onPrev, onNext }) {
  const [peek, setPeek] = useState(null); // "prev" | "next" | null

  return (
    <div className="switchbar" role="navigation" aria-label="Project switcher">
      <button
        type="button"
        className="switchbar__arrow"
        aria-label={`Previous project: ${prev.title}`}
        onClick={onPrev}
        onMouseEnter={() => setPeek("prev")}
        onMouseLeave={() => setPeek(null)}
        data-cursor
      >
        ←
        {peek === "prev" && (
          <span className="switchbar__tip switchbar__tip--left">
            <span className="switchbar__tip-cap">
              Prev · {prev.category}
            </span>
            {prev.title}
          </span>
        )}
      </button>

      <Link
        to="/"
        className="switchbar__pill"
        aria-label="Back to all works"
        data-cursor
        data-cursor-label="works"
      >
        <img src={current.thumb} alt="" />
        <span className="switchbar__meta">
          <span className="switchbar__cap">Category</span>
          <span className="switchbar__cat">{current.category}</span>
        </span>
      </Link>

      <button
        type="button"
        className="switchbar__arrow"
        aria-label={`Next project: ${next.title}`}
        onClick={onNext}
        onMouseEnter={() => setPeek("next")}
        onMouseLeave={() => setPeek(null)}
        data-cursor
      >
        →
        {peek === "next" && (
          <span className="switchbar__tip switchbar__tip--right">
            <span className="switchbar__tip-cap">
              Next · {next.category}
            </span>
            {next.title}
          </span>
        )}
      </button>
    </div>
  );
}
