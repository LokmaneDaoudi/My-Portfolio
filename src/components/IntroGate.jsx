import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import { useEntry } from "../context/EntryContext";
import logo from "../assets/logo.svg";
import "./IntroGate.css";

const VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uCell;
  uniform float uDpr;
  uniform sampler2D uText;
  uniform float uTextAspect;    // strip width / height
  uniform float uTextHeightPx;  // on-screen band height, device px

  void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 res  = uResolution;
    vec2 mousePx = uMouse * res;

    vec2 d    = frag - mousePx;
    float radius  = min(res.x, res.y) * 0.34;
    float falloff = smoothstep(radius, 0.0, length(d));
    vec2 sampleP  = mousePx + d * (1.0 - falloff * 0.42);

    vec2 g    = sampleP / (uCell * uDpr);
    vec2 grid = abs(fract(g - 0.5) - 0.5) / fwidth(g);
    float line = min(grid.x, grid.y);
    float l    = 1.0 - min(line, 1.0);
    float ink  = l * (0.22 + 0.26 * falloff);

    vec3 col = mix(vec3(0.965), vec3(0.04), ink);

    // Marquee text — sampled with the SAME lensed coordinate, so it bends
    // wherever the cursor warps the grid. Centred horizontal band, drifting.
    float bandH = uTextHeightPx;
    float v = (sampleP.y - res.y * 0.5) / bandH + 0.5;
    if (v > 0.0 && v < 1.0) {
      float u = (sampleP.x + uTime * uDpr * 30.0) / (bandH * uTextAspect);
      float textA = texture2D(uText, vec2(fract(u), v)).a;
      float op = 0.06 * (1.0 + 0.9 * falloff);
      col = mix(col, vec3(0.04), clamp(textA * op, 0.0, 1.0));
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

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
  const mountRef  = useRef(null);
  const gateRef   = useRef(null);  // gate motion.div — clip-path goes here
  const btnRef    = useRef(null);
  const springRef = useRef({ pos: 54, vel: 0, rafId: null, open: false });
  const [supported] = useState(() => webglSupported());
  const [reduce]    = useState(
    () => typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [hover, setHover] = useState(false);
  const [clicking, setClicking] = useState(false);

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

  // WebGL distorting grid
  useEffect(() => {
    if (!supported || reduce) return;
    const mount = mountRef.current;
    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, 2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);
    const canvas = renderer.domElement;

    // Seamless one-unit text strip, drawn at device resolution. The shader
    // tiles it horizontally (fract) and bends it with the cursor lens.
    const textCanvas = document.createElement("canvas");
    const tctx = textCanvas.getContext("2d");
    const textTex = new THREE.CanvasTexture(textCanvas);
    textTex.minFilter = THREE.LinearFilter;
    textTex.magFilter = THREE.LinearFilter;
    textTex.generateMipmaps = false;

    const UNIT = "EXPERIENCE IS EVERYTHING \u2738 ";
    const drawText = () => {
      const displayFont = Math.min(Math.max(0.21 * window.innerWidth, 112), 384);
      const fontPx = displayFont * dpr;
      tctx.font = `${fontPx}px "League Gothic", sans-serif`;
      if ("letterSpacing" in tctx) tctx.letterSpacing = `${fontPx * 0.005}px`;
      const w = Math.max(1, Math.ceil(tctx.measureText(UNIT).width));
      const h = Math.ceil(fontPx * 1.3);
      textCanvas.width = w;
      textCanvas.height = h;
      // dimensions reset the context state — restore it
      tctx.font = `${fontPx}px "League Gothic", sans-serif`;
      if ("letterSpacing" in tctx) tctx.letterSpacing = `${fontPx * 0.005}px`;
      tctx.textBaseline = "middle";
      tctx.fillStyle = "#fff";
      tctx.fillText(UNIT, 0, h / 2);
      textTex.needsUpdate = true;
      return { w, h };
    };
    let dims = drawText();
    // League Gothic may not be ready on first paint — redraw once it loads.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        dims = drawText();
        material.uniforms.uTextAspect.value = dims.w / dims.h;
        material.uniforms.uTextHeightPx.value = dims.h;
      });
    }

    const scene    = new THREE.Scene();
    const camera   = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uResolution:   { value: new THREE.Vector2(width * dpr, height * dpr) },
        uMouse:        { value: new THREE.Vector2(0.5, 0.5) },
        uTime:         { value: 0 },
        uCell:         { value: 46 },
        uDpr:          { value: dpr },
        uText:         { value: textTex },
        uTextAspect:   { value: dims.w / dims.h },
        uTextHeightPx: { value: dims.h },
      },
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
    });
    material.extensions.derivatives = true;
    scene.add(new THREE.Mesh(geometry, material));

    const glTarget = new THREE.Vector2(0.5, 0.5);
    window.addEventListener("pointermove", (e) => {
      glTarget.x = e.clientX / window.innerWidth;
      glTarget.y = 1 - e.clientY / window.innerHeight;
    });

    const clock = new THREE.Clock();
    let raf;
    const tick = () => {
      const u = material.uniforms;
      u.uMouse.value.x += (glTarget.x - u.uMouse.value.x) * 0.08;
      u.uMouse.value.y += (glTarget.y - u.uMouse.value.y) * 0.08;
      u.uTime.value = clock.getElapsedTime();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      material.uniforms.uResolution.value.set(width * dpr, height * dpr);
      dims = drawText();
      material.uniforms.uTextAspect.value = dims.w / dims.h;
      material.uniforms.uTextHeightPx.value = dims.h;
    });
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      textTex.dispose();
      renderer.dispose();
      canvas.parentNode?.removeChild(canvas);
    };
  }, [supported, reduce]);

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

    // Enter the site early — hole is visually covering screen by then
    setTimeout(() => enter(true), 480);

    const STIFFNESS = 140, DAMPING = 18, MASS = 1;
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

  return (
    <>
      <motion.div
        ref={gateRef}
        className="gate"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0 } }}
        aria-hidden="true"
      >
        {supported && !reduce ? (
          <div className="gate__gl" ref={mountRef} />
        ) : (
          <div className="gate__gl gate__gl--static" />
        )}

        {(!supported || reduce) && (
          <div className="gate__bg-text" aria-hidden="true">
            <div className="gate__marquee">
              <span>Experience&nbsp;is&nbsp;everything&nbsp;&#10038;&nbsp;Experience&nbsp;is&nbsp;everything&nbsp;&#10038;&nbsp;</span>
              <span>Experience&nbsp;is&nbsp;everything&nbsp;&#10038;&nbsp;Experience&nbsp;is&nbsp;everything&nbsp;&#10038;&nbsp;</span>
            </div>
          </div>
        )}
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
