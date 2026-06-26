# Project Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the project detail page with an immersive reference-style experience — a giant faint title, big centered images in a vertical scroll column, slowly drifting photoreal 3D refractive glass shards, and a floating switching bar that moves between projects with a glass shatter + crossfade.

**Architecture:** A rewritten `ProjectDetail.jsx` composes four pieces on a light paper page: a giant faint background title, a vertical image column, a `GlassShards` WebGL overlay (Three.js `MeshPhysicalMaterial` with transmission, lit by a PMREM `RoomEnvironment`, refracting a blurred backdrop plane of the current hero image), and a `SwitchBar` floating control. Switching projects is driven by local state keyed on the active slug; framer-motion crossfades the title + images and an imperative `shatter()` call on the glass canvas plays the break/re-form.

**Tech Stack:** React 18, react-router-dom v6, framer-motion 11, three 0.184, Vite 5.

> **STATUS (2026-06-25): Glass descoped.** After implementation the user removed the 3D glass shards (Task 3) — too large a sub-project on its own. `GlassShards.jsx`/`.css` were deleted and `ProjectDetail` no longer references them or `shatter()`. Shipped: Task 1 (prevProject), Task 2 (SwitchBar), Task 4 (layout + crossfade switching). Switching is a plain crossfade with no shatter. Task 3 and the glass parts of Tasks 4–5 are obsolete.

---

## Conventions for this plan (read first)

This project has **no test runner** (only `puppeteer` is installed, with no test scripts) and **is not a git repository**. The codebase verifies visual/WebGL work by running the dev server and inspecting the live page. This plan therefore adapts the standard TDD/commit rhythm as follows:

- **"Verify" steps** replace unit tests: run the dev server (`npm run dev`, serves at http://localhost:5173) and check the page in a browser. Where a Claude_Preview/Chrome MCP is available, use `preview_eval` to assert DOM/canvas state (this is the reliable method — full-page screenshots can time out on WebGL pages). Otherwise inspect manually.
- **"Checkpoint" steps** replace `git commit`: stop, confirm the page still renders and the specific behavior works, then continue. (If the user later initializes git, these become real commits.)
- Keep the dev server running across tasks; Vite HMR will hot-reload edits. After deleting/renaming files, a stale-HMR error in the console is expected — confirm health via the DOM, not buffered logs.
- Match existing patterns from `src/components/SpiralGL.jsx`: a `webglSupported()` capability check, a `prefers-reduced-motion` guard via `matchMedia`, full resource cleanup in the `useEffect` return, and a graceful non-WebGL fallback.

**Route under test:** `/work/nightshift` (and any `/work/:slug`). The dev server home page is heavy WebGL — navigate straight to a project route when verifying.

---

## File Structure

**Create:**
- `src/components/GlassShards.jsx` — self-contained WebGL canvas: renderer, scene, PMREM `RoomEnvironment`, a blurred backdrop plane textured with the current hero image, 6–10 refractive shard meshes, drift loop, imperative `shatter()` via ref, capability/reduced-motion guard, full cleanup.
- `src/components/GlassShards.css` — absolute-fill positioning for the canvas overlay.
- `src/components/SwitchBar.jsx` — floating bar: prev/next arrows with hover peek tooltip + center category pill linking home.
- `src/components/SwitchBar.css` — frosted bar styling (default + hover states from the approved `bar.html` mock).

**Modify:**
- `src/data/projects.js` — add a `prevProject(slug)` helper next to `nextProject`.
- `src/pages/ProjectDetail.jsx` — full rewrite to compose the new layout + transitions.
- `src/pages/ProjectDetail.css` — full rewrite for the giant faint title + centered image column + remove old intro/credits/next styles.

**Do not touch:** home, contact, works listing, `Header.jsx`, `LogoMark.*`, `MenuOverlay`, `SpiralGL.*`, routing config, or the project data schema.

---

## Task 1: Add `prevProject` helper

**Files:**
- Modify: `src/data/projects.js` (append next to `nextProject`, around line 243-246)

- [ ] **Step 1: Add the helper**

In `src/data/projects.js`, directly below the existing `nextProject` export, add:

```js
export const prevProject = (slug) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i - 1 + projects.length) % projects.length];
};
```

- [ ] **Step 2: Verify in the browser console**

With `npm run dev` running, open http://localhost:5173/work/nightshift, open the devtools console, and confirm no import/build errors. (The helper is exercised by Task 4; this step only confirms the module still compiles.)

Expected: page loads, no red console errors referencing `projects.js`.

- [ ] **Step 3: Checkpoint**

Confirm `getProject`, `nextProject`, and the new `prevProject` are all exported and the app still runs. Continue.

---

## Task 2: SwitchBar component (no glass yet)

Build the floating bar in isolation, wired with real prev/next data, before adding any WebGL. This makes the navigation behavior verifiable on its own.

**Files:**
- Create: `src/components/SwitchBar.jsx`
- Create: `src/components/SwitchBar.css`

- [ ] **Step 1: Write `SwitchBar.jsx`**

```jsx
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
```

- [ ] **Step 2: Write `SwitchBar.css`**

Values mirror the approved `bar.html` mock (frosted taupe, 56px round arrows, 46px pill).

```css
.switchbar {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 40;
}

.switchbar__arrow {
  position: relative;
  width: 56px;
  height: 56px;
  border: 0;
  border-radius: 50%;
  background: rgba(118, 116, 104, 0.9);
  color: #fff;
  font-size: 20px;
  display: grid;
  place-items: center;
  cursor: pointer;
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 26px -10px rgba(60, 60, 40, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
  transition: transform 0.25s var(--e-quart, ease);
}
.switchbar__arrow:hover {
  transform: scale(1.1);
}

.switchbar__pill {
  display: flex;
  align-items: center;
  gap: 13px;
  background: rgba(118, 116, 104, 0.9);
  color: #fff;
  border-radius: 46px;
  padding: 8px 26px 8px 8px;
  text-decoration: none;
  backdrop-filter: blur(8px);
  box-shadow: 0 10px 26px -10px rgba(60, 60, 40, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.switchbar__pill img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.25);
}
.switchbar__meta {
  display: flex;
  flex-direction: column;
}
.switchbar__cap {
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.75;
  font-family: var(--font-mono, monospace);
}
.switchbar__cat {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.switchbar__tip {
  position: absolute;
  top: -42px;
  background: #26241e;
  color: #fff;
  font-size: 12px;
  padding: 7px 12px;
  border-radius: 8px;
  white-space: nowrap;
  pointer-events: none;
}
.switchbar__tip--right { right: -6px; }
.switchbar__tip--left { left: -6px; }
.switchbar__tip-cap {
  display: block;
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.6;
  font-family: var(--font-mono, monospace);
}

@media (max-width: 760px) {
  .switchbar { bottom: 18px; gap: 8px; }
  .switchbar__arrow { width: 48px; height: 48px; }
}
```

- [ ] **Step 3: Temporarily render it for verification**

This step is throwaway scaffolding to see the bar before Task 4 wires it for real. At the top of the current `ProjectDetail.jsx` return (inside the existing `<PageWrapper>`), import and drop in the bar with static handlers:

```jsx
import SwitchBar from "../components/SwitchBar";
import { getProject, nextProject, prevProject } from "../data/projects";
// ...inside the component, after `const next = nextProject(slug);`:
const prev = prevProject(slug);
// ...and just before </PageWrapper>:
<SwitchBar
  current={project}
  prev={prev}
  next={next}
  onPrev={() => {}}
  onNext={() => {}}
/>
```

- [ ] **Step 4: Verify the bar renders and peeks**

Open http://localhost:5173/work/nightshift. Confirm:
- A frosted bar sits bottom-center: `← | [Nightshift thumb] Category / Music Video | →`.
- Hovering `→` scales it and shows a dark tooltip `Next · Commercial / Halcyon`.
- Hovering `←` shows `Prev · Installation / Afterglow` (the last project, since Nightshift is first and it loops).
- Clicking the center pill navigates to `/` (home).

If a preview MCP is available, assert presence:
`document.querySelectorAll('.switchbar__arrow').length === 2 && !!document.querySelector('.switchbar__pill')`
Expected: `true`.

- [ ] **Step 5: Checkpoint**

Bar looks and behaves right. Leave the temporary wiring in place — Task 4 replaces it with real switching. Continue.

---

## Task 3: GlassShards WebGL component

Build the refractive glass canvas in isolation. It refracts a blurred backdrop plane textured with the current hero image, so the shards "catch the image colors." Exposes an imperative `shatter()` through a ref.

**Files:**
- Create: `src/components/GlassShards.jsx`
- Create: `src/components/GlassShards.css`

- [ ] **Step 1: Write `GlassShards.css`**

```css
.glass-shards {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
}
.glass-shards canvas {
  display: block;
  width: 100%;
  height: 100%;
}
```

- [ ] **Step 2: Write `GlassShards.jsx`**

The component renders nothing when WebGL is unsupported or `prefers-reduced-motion` is set (fallback = no shards, per the spec). It builds 8 angular shard meshes from random convex-ish extruded triangles, assigns a transmissive physical material, lights the scene with a PMREM `RoomEnvironment`, and places a blurred backdrop plane textured with `heroSrc` behind the shards so transmission samples the image colors. `forwardRef` exposes `shatter()`.

```jsx
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import "./GlassShards.css";

const SHARD_COUNT = 8;

function webglSupported() {
  try {
    const c = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext("webgl2") || c.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

// A small flat angular shard built from an extruded irregular triangle.
function makeShardGeometry(seed) {
  const r = (n) => {
    // deterministic-ish pseudo-random from seed
    const x = Math.sin(seed * 99.7 + n * 13.3) * 43758.5453;
    return x - Math.floor(x);
  };
  const shape = new THREE.Shape();
  const pts = [
    [-0.5 - r(1) * 0.3, -0.4 - r(2) * 0.3],
    [0.5 + r(3) * 0.4, -0.2 - r(4) * 0.2],
    [0.2 + r(5) * 0.3, 0.6 + r(6) * 0.3],
  ];
  shape.moveTo(pts[0][0], pts[0][1]);
  shape.lineTo(pts[1][0], pts[1][1]);
  shape.lineTo(pts[2][0], pts[2][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12 + r(7) * 0.1,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

const GlassShards = forwardRef(function GlassShards({ heroSrc }, ref) {
  const mountRef = useRef(null);
  const apiRef = useRef({ shatter: () => {} });
  const [enabled] = useState(
    () =>
      webglSupported() &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useImperativeHandle(ref, () => ({
    shatter: () => apiRef.current.shatter(),
  }));

  useEffect(() => {
    if (!enabled) return;
    const mount = mountRef.current;
    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 6);

    // Environment for realistic reflections/refractions.
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    // Blurred backdrop plane textured with the hero image — the thing the
    // shards refract, so they pick up the project's colours.
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const backdropMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0, // invisible itself; only present for transmission to sample
    });
    let backdropTex = null;
    if (heroSrc) {
      backdropTex = loader.load(heroSrc, () => {
        backdropTex.colorSpace = THREE.SRGBColorSpace;
        backdropMat.map = backdropTex;
        backdropMat.opacity = 0.0001; // keep effectively invisible to DOM image
        backdropMat.needsUpdate = true;
      });
    }
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 9),
      backdropMat
    );
    backdrop.position.z = -3;
    scene.add(backdrop);

    const glassMat = new THREE.MeshPhysicalMaterial({
      transmission: 1,
      thickness: 1.2,
      ior: 1.5,
      roughness: 0.05,
      metalness: 0,
      dispersion: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      attenuationColor: new THREE.Color(0xeef2ff),
      attenuationDistance: 4,
      transparent: true,
      side: THREE.DoubleSide,
    });

    const shards = [];
    for (let i = 0; i < SHARD_COUNT; i++) {
      const geo = makeShardGeometry(i + 1);
      const mesh = new THREE.Mesh(geo, glassMat);
      const a = (i / SHARD_COUNT) * Math.PI * 2;
      const home = new THREE.Vector3(
        Math.cos(a) * (1.6 + (i % 3) * 0.5),
        Math.sin(a * 1.3) * 1.4,
        (i % 4) * 0.3 - 0.4
      );
      mesh.position.copy(home);
      mesh.scale.setScalar(0.7 + (i % 3) * 0.25);
      mesh.userData = {
        home: home.clone(),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 0.0008,
          (Math.random() - 0.5) * 0.0008,
          (Math.random() - 0.5) * 0.0008
        ),
        phase: Math.random() * Math.PI * 2,
        burst: new THREE.Vector3(),
        shatter: 0, // 0 = formed, 1 = fully scattered
      };
      scene.add(mesh);
      shards.push(mesh);
    }

    // shatter(): scatter shards outward, then ease them back home.
    apiRef.current.shatter = () => {
      shards.forEach((m) => {
        m.userData.shatter = 1;
        m.userData.burst.set(
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 6,
          (Math.random() - 0.5) * 4
        );
      });
    };

    const clock = new THREE.Clock();
    let raf;
    const tick = () => {
      const t = clock.getElapsedTime();
      shards.forEach((m) => {
        const u = m.userData;
        // continuous slow drift
        m.rotation.x += u.spin.x * 16;
        m.rotation.y += u.spin.y * 16;
        m.rotation.z += u.spin.z * 16;
        // ease shatter back toward 0
        u.shatter += (0 - u.shatter) * 0.04;
        const drift = new THREE.Vector3(
          Math.sin(t * 0.4 + u.phase) * 0.12,
          Math.cos(t * 0.33 + u.phase) * 0.12,
          0
        );
        m.position.copy(u.home).add(drift).addScaledVector(u.burst, u.shatter);
      });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      shards.forEach((m) => m.geometry.dispose());
      glassMat.dispose();
      backdrop.geometry.dispose();
      backdropMat.dispose();
      backdropTex?.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.parentNode?.removeChild(renderer.domElement);
    };
  }, [enabled, heroSrc]);

  if (!enabled) return null;
  return <div className="glass-shards" ref={mountRef} aria-hidden="true" />;
});

export default GlassShards;
```

- [ ] **Step 3: Temporarily mount for verification**

In the current `ProjectDetail.jsx`, import and render the glass over the media, with a ref, plus a throwaway test button:

```jsx
import { useRef } from "react";
import GlassShards from "../components/GlassShards";
// inside component:
const glassRef = useRef(null);
// inside the return, near the top of the article:
<GlassShards ref={glassRef} heroSrc={project.hero} />
<button style={{position:"fixed",top:80,left:20,zIndex:99}} onClick={() => glassRef.current?.shatter()}>shatter</button>
```

- [ ] **Step 4: Verify glass renders, drifts, and shatters**

Open http://localhost:5173/work/nightshift. Confirm:
- Translucent angular glass shards float over the page and drift slowly.
- The shards show refraction/dispersion (color fringing at edges), not flat plastic.
- Clicking the temporary "shatter" button bursts the shards outward, then they ease back into place.
- No WebGL errors in the console.

If a preview MCP is available, assert the canvas exists:
`!!document.querySelector('.glass-shards canvas')`
Expected: `true`.

To verify the reduced-motion fallback: in devtools, emulate `prefers-reduced-motion: reduce`, reload, and confirm `document.querySelector('.glass-shards')` is `null` (component returns nothing) and the page is clean and static.

- [ ] **Step 5: Tune fidelity (visual pass)**

The user's bar for realism is high ("extremely realistic"). Adjust `roughness` (try 0.02–0.1), `thickness` (1.0–2.0), `dispersion` (0.2–0.6), `ior` (1.45–1.52), shard `depth`/`bevelSize`, and `SHARD_COUNT` (keep 6–10) until the glass reads as real refractive glass catching the image colors. Re-check FPS stays smooth; transmission is expensive, so do not exceed 10 shards.

- [ ] **Step 6: Checkpoint**

Glass is realistic, drifts, shatters on demand, and disables under reduced-motion. Remove the throwaway "shatter" button (the ref stays — Task 4 calls `shatter()` on real switches). Continue.

---

## Task 4: Rewrite ProjectDetail — layout, compose, transitions

Replace the page body with the final layout: giant faint title, vertical image column, glass overlay, switching bar. Switching is local-state (no route change) so the glass canvas persists across switches and can shatter; the URL still updates via `navigate` with `replace` for shareability.

**Files:**
- Modify (full rewrite): `src/pages/ProjectDetail.jsx`
- Modify (full rewrite): `src/pages/ProjectDetail.css`

- [ ] **Step 1: Rewrite `ProjectDetail.jsx`**

```jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import GlassShards from "../components/GlassShards";
import SwitchBar from "../components/SwitchBar";
import {
  getProject,
  nextProject,
  prevProject,
  projects,
} from "../data/projects";
import NotFound from "./NotFound";
import "./ProjectDetail.css";

const EASE = [0.16, 1, 0.3, 1];

export default function ProjectDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const glassRef = useRef(null);

  // Active project is local state so switching doesn't unmount the glass.
  const [activeSlug, setActiveSlug] = useState(slug);
  useEffect(() => setActiveSlug(slug), [slug]);

  const project = getProject(activeSlug);
  if (!project) return <NotFound />;

  const next = nextProject(activeSlug);
  const prev = prevProject(activeSlug);
  const media = [{ src: project.hero, alt: project.alt }, ...project.gallery];

  const switchTo = (target) => {
    glassRef.current?.shatter();
    setActiveSlug(target.slug);
    // keep the URL in sync without a full route remount
    navigate(`/work/${target.slug}`, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <PageWrapper className="surface projectx">
      <GlassShards ref={glassRef} heroSrc={project.hero} />

      <AnimatePresence mode="wait">
        <motion.div
          key={project.slug}
          className="projectx__inner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <h1 className="projectx__bigtitle" aria-hidden="true">
            {project.title}
          </h1>

          <div className="projectx__column">
            {media.map((m, i) => (
              <motion.figure
                key={m.src + i}
                className={`projectx__frame ${i === 0 ? "is-hero" : ""}`}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.05 * i }}
              >
                <img
                  src={m.src}
                  alt={m.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </motion.figure>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <SwitchBar
        current={project}
        prev={prev}
        next={next}
        onPrev={() => switchTo(prev)}
        onNext={() => switchTo(next)}
      />
    </PageWrapper>
  );
}
```

Note: `projects` is imported only if needed for future use; if your linter flags it as unused, drop it from the import. Keep the import list to what is actually referenced (`getProject`, `nextProject`, `prevProject`).

- [ ] **Step 2: Rewrite `ProjectDetail.css`**

```css
.projectx {
  position: relative;
  min-height: 100vh;
  padding: 0;
  overflow-x: hidden;
}

.projectx__inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(20px, 3vw, 32px);
  padding: clamp(120px, 18vh, 200px) var(--gutter) clamp(120px, 16vh, 200px);
}

/* giant faint title sitting behind the imagery */
.projectx__bigtitle {
  position: absolute;
  top: clamp(40px, 7vh, 80px);
  left: 0;
  right: 0;
  text-align: center;
  font-size: clamp(3.5rem, 13vw, 11rem);
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.03em;
  color: var(--ink);
  opacity: 0.12;
  user-select: none;
  pointer-events: none;
  z-index: 1;
}

.projectx__column {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(26px, 4vw, 54px);
  width: 100%;
}

.projectx__frame {
  margin: 0;
  width: min(430px, 80%);
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.3);
}
.projectx__frame.is-hero {
  width: min(560px, 88%);
}
.projectx__frame img {
  display: block;
  width: 100%;
  height: auto;
}

@media (max-width: 760px) {
  .projectx__frame,
  .projectx__frame.is-hero {
    width: 92%;
  }
}
```

- [ ] **Step 3: Verify the full page**

Open http://localhost:5173/work/nightshift. Confirm:
- Giant faint "Nightshift" title behind the images.
- Big centered images stacked vertically on paper, with soft shadows.
- No summary text, no credits list, no old "next project" block.
- Glass shards drift over the imagery.
- The switching bar is bottom-center.

If a preview MCP is available, assert the old elements are gone and new ones present:
`!document.querySelector('.project__credits') && !!document.querySelector('.projectx__bigtitle') && !!document.querySelector('.switchbar')`
Expected: `true`.

- [ ] **Step 4: Verify switching + shatter**

Click `→` in the bar. Confirm:
- The glass shatters and re-forms.
- The title + images crossfade to "Halcyon".
- The bar's center pill updates to Halcyon's category/thumbnail; the URL becomes `/work/halcyon`.
- Clicking `←` from Nightshift loops to the last project (Afterglow).
- Clicking the center pill navigates to `/` (home).

If a preview MCP is available, after clicking next assert:
`document.querySelector('.switchbar__cat').textContent` changes from `Music Video` to `Commercial`, and `location.pathname === '/work/halcyon'`.

- [ ] **Step 5: Verify untouched pages still work**

Navigate to `/` (home), `/contact`, and the works listing. Confirm they look and behave exactly as before (no regressions from the CSS rewrite — the old `.project*` classes are gone but nothing else used them).

- [ ] **Step 6: Checkpoint**

Full experience works: layout, glass, shatter-on-switch, looping nav, pill→home, no regressions. Continue.

---

## Task 5: Final polish & reduced-motion / fallback pass

**Files:**
- Possibly minor tweaks: `src/components/GlassShards.jsx`, `src/pages/ProjectDetail.css`, `src/components/SwitchBar.css`

- [ ] **Step 1: Reduced-motion full check**

Emulate `prefers-reduced-motion: reduce`, reload `/work/nightshift`. Confirm:
- No glass canvas (`.glass-shards` is absent).
- Page is clean and fully readable: faint title, centered images, working switch bar.
- Switching still works (just without the shatter animation, since the glass is absent) and the crossfade should be near-instant or disabled. If the framer-motion crossfade feels excessive under reduced motion, gate the `initial/animate` props on a `prefers-reduced-motion` check and render images statically.

- [ ] **Step 2: Mobile/responsive check**

Resize to ~390px wide. Confirm images go near-full-width, the bar shrinks (48px arrows, tighter gap) and stays centered and tappable, and the giant title scales down without overflowing horizontally.

- [ ] **Step 3: Performance check**

With the glass enabled on a normal viewport, confirm smooth drift (no jank) and that navigating away from `/work/:slug` disposes the renderer (no WebGL context warnings accumulating after several back-and-forth navigations). The cleanup in `GlassShards` `useEffect` return handles this — verify by switching between home and a project several times and watching the console for "Too many active WebGL contexts" warnings (there should be none).

- [ ] **Step 4: Final checkpoint**

Everything verified across desktop, mobile, reduced-motion, and repeated navigation. The redesign is complete and isolated to the project detail page.

---

## Self-Review

**Spec coverage:**
- Light paper bg, giant faint title, big centered vertical images, no summary/credits → Task 4 (`ProjectDetail` rewrite + CSS). ✓
- 6–10 true refractive shards (`MeshPhysicalMaterial` transmission/ior/dispersion + PMREM `RoomEnvironment`), drifting, catching image colors → Task 3. ✓
- Shatter + crossfade on switch → Task 3 (`shatter()`) + Task 4 (`switchTo` + `AnimatePresence` crossfade). ✓
- Reduced-motion / weak-GPU fallback = no shards → Task 3 (`enabled` guard) + Task 5 verification. ✓
- Switching bar: looping prev/next arrows, hover peek, center pill → home → Task 2 + Task 4 wiring. ✓
- `prevProject` helper, no schema change → Task 1. ✓
- Scope limited to project detail page; no regressions → Task 4 Step 5. ✓
- New components `GlassShards.jsx`, `SwitchBar.jsx`, rewritten `ProjectDetail.jsx` → Tasks 2–4. ✓

**Placeholder scan:** No "TBD"/"handle edge cases"/"write tests for the above" left; all code blocks are complete. Visual tuning steps (Task 3 Step 5, Task 5) give concrete value ranges rather than vague directions. ✓

**Type/name consistency:** `GlassShards` exposes `shatter()` via `useImperativeHandle`; called as `glassRef.current?.shatter()` in both Task 3 (temp button) and Task 4 (`switchTo`). ✓ `SwitchBar` props `{ current, prev, next, onPrev, onNext }` are identical in Task 2 definition and Task 4 usage. ✓ `prevProject`/`nextProject`/`getProject` names match `projects.js`. ✓ CSS class prefixes: new page uses `.projectx*` (not the old `.project*`), so the old CSS rewrite can't collide with leftover markup. ✓
