import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEntry } from "../context/EntryContext";
import KineticGrid from "./KineticGrid";
import logo from "../assets/logo.svg";
import "./IntroGate.css";

// Resolve a CSS custom property (e.g. "--accent") to {r,g,b,a} bytes so the
// canvas grid can tint itself from the site's design tokens. Painting the token
// onto a 1px canvas converts oklch()/any CSS color into plain sRGB bytes.
function resolveVar(name, fallback) {
  try {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    if (!raw) return fallback;
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const cx = c.getContext("2d");
    cx.fillStyle = "rgba(0,0,0,0)";
    cx.fillStyle = raw;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  } catch {
    return fallback;
  }
}

// CSS path() string: full viewport rect with a circular hole cut out (even-odd)
function gatePath(r) {
  const W = window.innerWidth, H = window.innerHeight;
  const cx = W / 2, cy = H / 2;
  return (
    `path(evenodd, ` +
    `'M 0 0 H ${W} V ${H} H 0 Z ` +
    `M ${cx - r} ${cy} ` +
    `A ${r} ${r} 0 1 0 ${cx + r} ${cy} ` +
    `A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z')`
  );
}

export default function IntroGate() {
  const { enter } = useEntry();
  const navigate = useNavigate();
  const gateRef   = useRef(null);  // gate motion.div — clip-path goes here
  const btnRef    = useRef(null);
  const springRef = useRef({ pos: 54, vel: 0, rafId: null, open: false });
  const [reduce]    = useState(
    () => typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [hover, setHover] = useState(false);
  const [clicking, setClicking] = useState(false);

  // Tint the kinetic grid from the site's tokens: dark void ground, vermilion
  // accent for the reactive warp glow, nodes, and click ripples.
  const gridTheme = useMemo(() => {
    const bg = resolveVar("--void", { r: 22, g: 22, b: 24, a: 1 });
    const accent = resolveVar("--accent", { r: 224, g: 84, b: 52, a: 1 });
    const accentSoft = resolveVar("--accent-soft", { r: 232, g: 107, b: 63, a: 1 });
    return {
      bg: `rgb(${bg.r},${bg.g},${bg.b})`,
      lineBase: { r: 255, g: 255, b: 255, a: 0.1 },
      lineActive: { r: accent.r, g: accent.g, b: accent.b, a: 0.9 },
      nodeBase: { r: 255, g: 255, b: 255, a: 0.18 },
      nodeActive: { r: accent.r, g: accent.g, b: accent.b, a: 1 },
      glow: `${accent.r},${accent.g},${accent.b}`,
      ripple: `${accentSoft.r},${accentSoft.g},${accentSoft.b}`,
      dotColor: "rgba(255,255,255,0.045)",
    };
  }, []);

  // Set initial clip-path (tiny hole, hidden under the orb)
  useEffect(() => {
    if (gateRef.current) {
      gateRef.current.style.clipPath = gatePath(54);
    }
  }, []);

  // Spring — grows the clip-path hole and the button size
  useEffect(() => {
    const s = springRef.current;
    const STIFFNESS = 210, DAMPING = 21, MASS = 1.15, REST = 54;

    const tick = () => {
      const target = s.open
        ? Math.min(window.innerWidth, window.innerHeight) * 0.32
        : REST;
      const acc = (-STIFFNESS * (s.pos - target) - DAMPING * s.vel) / MASS;
      s.vel += acc / 60;
      s.pos += s.vel / 60;
      const r = s.pos;

      // Punch the hole in the gate
      if (gateRef.current) {
        gateRef.current.style.clipPath = gatePath(r);
      }
      // Grow the orb button to match
      if (btnRef.current) {
        btnRef.current.style.width  = `${r * 2}px`;
        btnRef.current.style.height = `${r * 2}px`;
      }

      const settled = Math.abs(r - target) < 0.05 && Math.abs(s.vel) < 0.05;
      s.rafId = settled ? null : requestAnimationFrame(tick);
    };

    springRef.current.kickoff = () => {
      if (s.rafId) cancelAnimationFrame(s.rafId);
      s.rafId = requestAnimationFrame(tick);
    };

    return () => { if (s.rafId) cancelAnimationFrame(s.rafId); };
  }, []);

  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Resize: keep hole centred
  useEffect(() => {
    const onResize = () => {
      if (gateRef.current) {
        gateRef.current.style.clipPath = gatePath(springRef.current.pos);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onEnter = () => {
    setHover(true);
    springRef.current.open = true;
    springRef.current.kickoff?.();
  };

  const onLeave = () => {
    if (springRef.current.exploding) return;
    setHover(false);
    springRef.current.open = false;
    springRef.current.kickoff?.();
  };

  const onClick = () => {
    const s = springRef.current;
    s.exploding = true;
    setClicking(true);
    const W = window.innerWidth, H = window.innerHeight;
    s.target = Math.sqrt(W * W + H * H) / 2 + 8;
    if (s.rafId) cancelAnimationFrame(s.rafId);

    // Redirect to home FIRST, while the gate + orb still fully cover the screen.
    // LET'S ROLL always lands on the home page, whatever route the gate happened
    // to load over. The route swap (the deep page's exit + home's enter) happens
    // hidden behind the gate, so the previous page never flashes during reveal.
    navigate("/");

    const STIFFNESS = 140, DAMPING = 18, MASS = 1;
    const explode = () => {
      const tick = () => {
        const acc = (-STIFFNESS * (s.pos - s.target) - DAMPING * s.vel) / MASS;
        s.vel += acc / 60;
        s.pos += s.vel / 60;
        if (gateRef.current) gateRef.current.style.clipPath = gatePath(s.pos);
        if (btnRef.current) {
          btnRef.current.style.width  = `${s.pos * 2}px`;
          btnRef.current.style.height = `${s.pos * 2}px`;
        }
        const settled = Math.abs(s.pos - s.target) < 1 && Math.abs(s.vel) < 1;
        if (!settled) s.rafId = requestAnimationFrame(tick);
      };
      s.rafId = requestAnimationFrame(tick);
    };

    // Hold the cover for one beat so the deep page has fully exited (its
    // AnimatePresence exit is 0.35s) and home has begun mounting underneath.
    // Then blow the hole open onto home, and lift the gate once it's wide.
    setTimeout(explode, 360);
    setTimeout(() => enter(true), 840);
  };

  return (
    <>
      <motion.div
        ref={gateRef}
        className="gate"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0 } }}
        aria-hidden="true"
      >
        <KineticGrid className="gate__grid" reduce={reduce} {...gridTheme} />
      </motion.div>

      <motion.img
        src={logo}
        className="gate__logo"
        alt="Lokmane"
        aria-hidden="true"
        data-clicking={clicking}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      />

      <motion.button
        ref={btnRef}
        type="button"
        className="gate__btn"
        data-open={hover}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
        onClick={onClick}
        aria-label="Enter the site"
        data-cursor
        exit={{ opacity: 0, transition: { duration: 0 } }}
      >
        <span className="gate__label gate__label--go" data-open={hover} aria-hidden="true">
          GO
        </span>
        <span className="gate__label gate__label--roll" data-open={hover} data-clicking={clicking} aria-hidden="true">
          LET&apos;S<br />ROLL
        </span>
      </motion.button>
    </>
  );
}
