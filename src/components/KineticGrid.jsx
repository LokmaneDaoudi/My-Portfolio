import { useEffect, useRef, useCallback } from "react";

/**
 * Kinetic grid background — a canvas grid that warps toward the pointer and
 * ripples on click, with glowing intersection nodes.
 *
 * Ported from a TSX/Tailwind/shadcn component to this project's JSX + vanilla
 * stack. The original hard-coded a dark theme with an electric-blue reactive
 * color; here every color is a prop so the gate can tint it from the site's
 * design tokens (see IntroGate). Renders only a <canvas>; layout and stacking
 * are owned by the parent so the gate's clip-path reveal still works.
 *
 * Performance: the static backdrop (solid fill + dot texture) is rendered once
 * to an offscreen canvas and blitted each frame; idle grid lines and nodes are
 * batched into a single path each (one stroke / one fill) with only the few
 * cursor-active segments drawn individually; and the whole frame is skipped
 * when the pointer is settled and no ripples are alive, so an idle gate costs
 * almost nothing.
 */

// ─── Constants ──────────────────────────────────────────────────────────────
const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const DOT_SPACING = 28;
const LERP_SPEED = 0.08;
const NODE_BASE_RADIUS = 1.8;
const NODE_ACTIVE_RADIUS = 3.2;
const ACTIVE_EPS = 0.02; // below this proximity a line/node uses the batched base style

// ─── Helpers ────────────────────────────────────────────────────────────────
const lerpN = (a, b, t) => a + (b - a) * t;

function lerpColor(base, active, t) {
  const r = Math.round(lerpN(base.r, active.r, t));
  const g = Math.round(lerpN(base.g, active.g, t));
  const b = Math.round(lerpN(base.b, active.b, t));
  const a = lerpN(base.a, active.a, t);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

const rgbaStr = (c) => `rgba(${c.r},${c.g},${c.b},${c.a})`;

export default function KineticGrid({
  className = "",
  bg = "#161618",
  lineBase = { r: 255, g: 255, b: 255, a: 0.13 },
  lineActive = { r: 74, g: 158, b: 255, a: 0.9 },
  nodeBase = { r: 255, g: 255, b: 255, a: 0.2 },
  nodeActive = { r: 74, g: 158, b: 255, a: 1 },
  glow = "74,158,255",
  ripple = "100,180,255",
  dotColor = "rgba(255,255,255,0.05)",
  reduce = false,
}) {
  const canvasRef = useRef(null);
  const backdropRef = useRef(null); // offscreen: solid bg + static dots
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const targetMouseRef = useRef({ x: -9999, y: -9999 });
  const ripplesRef = useRef([]);
  const rafRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const dprRef = useRef(1);
  const lastDrawnRef = useRef({ x: -99999, y: -99999 });
  const dirtyRef = useRef(true); // force at least one draw

  // ── Warp: displace a grid point by cursor proximity + active ripples ──
  const getWarpedPoint = useCallback(
    (gx, gy, col, row, mouse, ripples, cols, rows) => {
      // Edge pin — smoothly locks boundary rows/cols in place.
      const edgeMargin = 1.5;
      const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1);
      const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1);
      const pinFactor = colPin * colPin * rowPin * rowPin;

      const dx = gx - mouse.x;
      const dy = gy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pinFactor;

      // Ripple displacement.
      let rx = 0;
      let ry = 0;
      for (const r of ripples) {
        const rdx = gx - r.x;
        const rdy = gy - r.y;
        const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        const waveWidth = 55;
        const diff = rdist - r.radius;
        if (Math.abs(diff) < waveWidth) {
          const strength =
            (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * pinFactor;
          const angle = Math.atan2(rdy, rdx);
          const sign = diff < 0 ? -1 : 1;
          rx += Math.cos(angle) * strength * sign * -1;
          ry += Math.sin(angle) * strength * sign * -1;
        }
      }

      // Cursor warp with bell falloff.
      if (dist < INFLUENCE_RADIUS && dist > 0 && pinFactor > 0) {
        const t = dist / INFLUENCE_RADIUS;
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60);
        const warpAmt = eased * MAX_WARP * pinFactor;
        const angle = Math.atan2(dy, dx);
        return {
          pt: {
            x: gx - Math.cos(angle) * warpAmt + rx,
            y: gy - Math.sin(angle) * warpAmt + ry,
          },
          proximity,
        };
      }

      return { pt: { x: gx + rx, y: gy + ry }, proximity };
    },
    [],
  );

  // ── Draw one frame ──
  const draw = useCallback(
    (now) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = dprRef.current;
      const { w: W, h: H } = sizeRef.current;
      const mouse = mouseRef.current;
      const ripples = ripplesRef.current;

      // Draw in CSS pixels; the DPR transform keeps everything crisp on retina.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Backdrop (opaque bg + static dots) is pre-rendered; blitting it also
      // clears the previous frame, so no clearRect is needed.
      const backdrop = backdropRef.current;
      if (backdrop) {
        ctx.drawImage(backdrop, 0, 0, W, H);
      } else {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
      }

      // Update ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * 400);
        r.opacity = Math.max(0, 1 - age * 1.2);
        if (r.opacity <= 0) ripples.splice(i, 1);
      }

      // Build warped grid.
      const cols = Math.max(2, Math.ceil(W / CELL_SIZE)) + 1;
      const rows = Math.max(2, Math.ceil(H / CELL_SIZE)) + 1;
      const cellW = W / (cols - 1);
      const cellH = H / (rows - 1);

      const pts = [];
      const prox = [];
      for (let row = 0; row < rows; row++) {
        pts[row] = [];
        prox[row] = [];
        for (let col = 0; col < cols; col++) {
          const { pt, proximity } = getWarpedPoint(
            col * cellW,
            row * cellH,
            col,
            row,
            mouse,
            ripples,
            cols,
            rows,
          );
          pts[row][col] = pt;
          prox[row][col] = proximity;
        }
      }

      // ── Grid lines: batch the idle majority into one path (one stroke),
      //    draw only the cursor-active few individually. ──
      const basePath = new Path2D();
      const activeSegs = [];
      const considerSeg = (p1, p2, pr1, pr2) => {
        const avg = (pr1 + pr2) / 2;
        if (avg < ACTIVE_EPS) {
          basePath.moveTo(p1.x, p1.y);
          basePath.lineTo(p2.x, p2.y);
        } else {
          const t = avg * avg * (3 - 2 * avg); // smoothstep
          activeSegs.push({ p1, p2, t });
        }
      };

      ctx.lineCap = "butt";
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols - 1; col++)
          considerSeg(pts[row][col], pts[row][col + 1], prox[row][col], prox[row][col + 1]);
      for (let col = 0; col < cols; col++)
        for (let row = 0; row < rows - 1; row++)
          considerSeg(pts[row][col], pts[row + 1][col], prox[row][col], prox[row + 1][col]);

      ctx.strokeStyle = rgbaStr(lineBase);
      ctx.lineWidth = 0.8;
      ctx.stroke(basePath);

      for (const s of activeSegs) {
        ctx.beginPath();
        ctx.moveTo(s.p1.x, s.p1.y);
        ctx.lineTo(s.p2.x, s.p2.y);
        ctx.strokeStyle = lerpColor(lineBase, lineActive, s.t);
        ctx.lineWidth = lerpN(0.8, 1.5, s.t);
        ctx.stroke();
      }

      // ── Intersection nodes: same batch-idle / draw-active split. ──
      const baseNodes = new Path2D();
      const activeNodes = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const pr = prox[row][col];
          const p = pts[row][col];
          if (pr < ACTIVE_EPS) {
            baseNodes.moveTo(p.x + NODE_BASE_RADIUS, p.y);
            baseNodes.arc(p.x, p.y, NODE_BASE_RADIUS, 0, Math.PI * 2);
          } else {
            const t = pr * pr * (3 - 2 * pr); // smoothstep
            activeNodes.push({ p, t, r: lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t) });
          }
        }
      }

      ctx.fillStyle = rgbaStr(nodeBase);
      ctx.fill(baseNodes);

      for (const n of activeNodes) {
        const { p, t, r } = n;
        if (t > 0.3) {
          const glowR = r + lerpN(0, 6, (t - 0.3) / 0.7);
          const grd = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
          grd.addColorStop(0, `rgba(${glow},${(t * 0.3).toFixed(3)})`);
          grd.addColorStop(1, `rgba(${glow},0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = lerpColor(nodeBase, nodeActive, t);
        ctx.fill();
      }

      // ── Ripple rings ──
      for (const r of ripples) {
        const safeRadius = Math.max(0, r.radius);
        ctx.beginPath();
        ctx.arc(r.x, r.y, safeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ripple},${(r.opacity * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    [getWarpedPoint, bg, lineBase, lineActive, nodeBase, nodeActive, glow, ripple],
  );

  // ── Animation loop: skip drawing when nothing changed. ──
  const animate = useCallback(
    (now) => {
      const m = mouseRef.current;
      const t = targetMouseRef.current;
      m.x = lerpN(m.x, t.x, LERP_SPEED);
      m.y = lerpN(m.y, t.y, LERP_SPEED);

      const ld = lastDrawnRef.current;
      const moved = Math.abs(m.x - ld.x) > 0.1 || Math.abs(m.y - ld.y) > 0.1;
      const busy = ripplesRef.current.length > 0;

      if (moved || busy || dirtyRef.current) {
        draw(now);
        ld.x = m.x;
        ld.y = m.y;
        dirtyRef.current = false;
      }

      rafRef.current = requestAnimationFrame(animate);
    },
    [draw],
  );

  // ── Setup ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const buildBackdrop = (w, h, dpr) => {
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.floor(w * dpr));
      off.height = Math.max(1, Math.floor(h * dpr));
      const octx = off.getContext("2d");
      octx.fillStyle = bg;
      octx.fillRect(0, 0, off.width, off.height);
      octx.fillStyle = dotColor;
      const sp = DOT_SPACING * dpr;
      const rDot = 0.7 * dpr;
      for (let x = sp / 2; x < off.width; x += sp) {
        for (let y = sp / 2; y < off.height; y += sp) {
          octx.beginPath();
          octx.arc(x, y, rDot, 0, Math.PI * 2);
          octx.fill();
        }
      }
      backdropRef.current = off;
    };

    const setSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      dprRef.current = dpr;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      sizeRef.current = { w, h };
      buildBackdrop(w, h, dpr);
      dirtyRef.current = true; // backdrop/size changed → force a redraw
    };

    setSize();
    window.addEventListener("resize", setSize);

    // Reduced motion: draw a single calm frame, no listeners, no loop.
    if (reduce) {
      draw(performance.now());
      return () => window.removeEventListener("resize", setSize);
    }

    const onMove = (e) => {
      targetMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e) => {
      ripplesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        opacity: 1,
        born: performance.now(),
      });
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("click", onClick);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", setSize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate, draw, reduce, bg, dotColor]);

  return <canvas ref={canvasRef} className={className} />;
}
