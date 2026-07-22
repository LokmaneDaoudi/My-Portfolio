import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { projects } from "../data/projects";
import { cardDataUrl } from "../lib/cardArt";
import "./ListGallery.css";

const EASE = [0.16, 1, 0.3, 1];

export default function ListGallery() {
  const [active, setActive] = useState(null);
  const previews = useMemo(
    () => projects.map((p, i) => p.card || cardDataUrl(i)),
    []
  );

  // The preview image trails the cursor on a spring for a smooth, weighted feel.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 320, damping: 34, mass: 0.6 });
  const y = useSpring(my, { stiffness: 320, damping: 34, mass: 0.6 });

  const onMove = (e) => {
    mx.set(e.clientX);
    my.set(e.clientY);
  };

  return (
    <section className="listv" onPointerMove={onMove}>
      <motion.header
        className="listv__head"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <span className="listv__kicker mono">selected works</span>
        <span className="listv__meta mono">
          {String(projects.length).padStart(2, "0")} films · paris · 2023—2025
        </span>
      </motion.header>

      <ul className="listv__rows" onMouseLeave={() => setActive(null)}>
        {projects.map((p, i) => (
          <motion.li
            key={p.slug}
            className="listv__item"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.045 * i }}
          >
            <Link
              to={`/work/${p.slug}`}
              className={`listv__row${
                active !== null && active !== i ? " is-dim" : ""
              }${active === i ? " is-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              data-cursor
              data-cursor-label="view"
            >
              <span className="listv__num mono">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="listv__title">{p.title}</span>
              <span className="listv__cat mono">{p.category}</span>
              <span className="listv__year mono">{p.year}</span>
              <span className="listv__arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          </motion.li>
        ))}
      </ul>

      <motion.div className="listv__cursor" style={{ x, y }} aria-hidden="true">
        <div
          className="listv__preview"
          style={{ opacity: active !== null ? 1 : 0 }}
        >
          {projects.map((p, i) => (
            <img
              key={p.slug}
              src={previews[i]}
              alt=""
              className={active === i ? "is-on" : ""}
              onError={(e) => {
                const fallback = cardDataUrl(i);
                if (e.currentTarget.src !== fallback)
                  e.currentTarget.src = fallback;
              }}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
