import { useEffect, useState } from "react";
import PageWrapper from "../components/PageWrapper";
import SpiralGL from "../components/SpiralGL";
import ListGallery from "../components/ListGallery";
import ShowreelBadge from "../components/ShowreelBadge";
import { play as playSfx } from "../lib/sfx";
import "./Works.css";

export default function Works() {
  const [view, setView] = useState("spiral");

  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches) setView("list");
  }, []);

  const switchTo = (v) => {
    if (v === view) return;
    setView(v); // switch first — never let a sound failure block the toggle
    try {
      playSfx(v); // "spiral" rises, "list" falls
    } catch {
      /* ignore */
    }
  };

  return (
    <PageWrapper className="home">
      <div className="grid-bg" />

      <div className="viewtoggle" role="tablist" aria-label="Gallery view">
        <button
          type="button"
          role="tab"
          aria-selected={view === "spiral"}
          className={view === "spiral" ? "is-on" : ""}
          onClick={() => switchTo("spiral")}
          onMouseEnter={() => playSfx("tick")}
          data-cursor
        >
          spiral
        </button>
        <span className="viewtoggle__dot" aria-hidden="true">
          •
        </span>
        <button
          type="button"
          role="tab"
          aria-selected={view === "list"}
          className={view === "list" ? "is-on" : ""}
          onClick={() => switchTo("list")}
          onMouseEnter={() => playSfx("tick")}
          data-cursor
        >
          list
        </button>
      </div>

      <div className="viewstage">
        {/* keyed so each switch replays the CSS entrance; no AnimatePresence
            exit step that could stall in some browsers */}
        <div className="viewpane" key={view}>
          {view === "spiral" ? <SpiralGL /> : <ListGallery />}
        </div>
      </div>

      <ShowreelBadge />
    </PageWrapper>
  );
}
