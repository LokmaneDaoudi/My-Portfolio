import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { projects, spiralLayout } from "../data/projects";
import "./SpiralGallery.css";

export default function SpiralGallery() {
  const reduce = useRef(false);
  const [enabled, setEnabled] = useState(true);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 55, damping: 18, mass: 0.6 });
  const rotY = useTransform(sx, [-0.5, 0.5], [14, -14]);
  const rotX = useTransform(sy, [-0.5, 0.5], [-11, 11]);
  const tx = useTransform(sx, [-0.5, 0.5], [26, -26]);
  const ty = useTransform(sy, [-0.5, 0.5], [18, -18]);

  useEffect(() => {
    reduce.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setEnabled(window.matchMedia("(pointer: fine)").matches && !reduce.current);
  }, []);

  const onMove = (e) => {
    if (!enabled) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className="spiral" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div
        className="spiral__scene"
        style={enabled ? { rotateX: rotX, rotateY: rotY, x: tx, y: ty } : undefined}
      >
        {projects.map((p, i) => {
          const c = spiralLayout[i] || spiralLayout[0];
          return (
            <Link
              key={p.slug}
              to={`/work/${p.slug}`}
              className="card"
              data-cursor
              data-cursor-label="view"
              aria-label={`${p.title}, ${p.category}`}
              style={{
                left: `${c.x}%`,
                top: `${c.y}%`,
                width: `clamp(150px, ${c.w / 14}vw, ${c.w}px)`,
                "--z": c.z,
                "--rx": `${c.rx}deg`,
                "--ry": `${c.ry}deg`,
                "--rz": `${c.rz}deg`,
                "--bs": c.s,
                "--delay": `${(i % 6) * -1.4}s`,
                "--dur": `${5.5 + (i % 4)}s`,
                zIndex: Math.round(c.z) + 100,
              }}
            >
              <span className="card__inner">
                <img
                  src={p.card || p.thumb}
                  alt={p.alt}
                  loading={i < 4 ? "eager" : "lazy"}
                  draggable="false"
                />
              </span>
              <span className="card__label" aria-hidden="true">
                <img className="card__label-thumb" src={p.card || p.thumb} alt="" />
                <span className="card__label-title">{p.title}</span>
              </span>
            </Link>
          );
        })}
      </motion.div>
    </div>
  );
}
