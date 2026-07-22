import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { projects } from "../data/projects";
import SpiralGallery from "./SpiralGallery";
import { play as playSfx } from "../lib/sfx";
import { useEntry } from "../context/EntryContext";
import { makeCardCanvas } from "../lib/cardArt";
import "./SpiralGL.css";

// ---------------------------------------------------------------------------
// Faithful recreation of the cylinder-helix gallery: project planes are laid
// out around a vertical cylinder (radius `BASE_RADIUS`, `ANGLE_GAP` rad apart,
// `VERTICAL_GAP` stacked), the array is doubled so scrolling wraps seamlessly,
// and a hand-rolled wheel-inertia controller drives `scrollOffset` with a
// permanent slow idle drift. The look lives almost entirely in the shaders:
//   • vertex  — a forward `sin(uv.x*PI)` cylinder bend, a `pow(worldY,2)`
//     view-space sideways curve (the "spiral" arc), and a scroll-velocity skew.
//   • fragment — object-fit "cover" UVs, hover zoom, a blurred back face, and
//     an SDF rounded-rect reveal mask driven by `uRevealProgress` (this is the
//     open/close transition: cards grow in on enter, collapse on navigate).
// ---------------------------------------------------------------------------

const BASE_RADIUS = 2;
const ANGLE_GAP = 0.85;
const VERTICAL_GAP = 0.5;
const PLANE_W = 1.7;
const PLANE_H = 1;

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  #define PI 3.14159265359
  uniform float uScrollSpeed;

  void main() {
    vec3 worldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
    vec3 newPosition = position;
    newPosition.z = sin(uv.x * PI) * 0.2;

    vec4 modelPosition = modelMatrix * vec4(newPosition, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    viewPosition.x += pow(worldPosition.y, 2.0) * 0.1;
    viewPosition.x += sin(uv.y * PI) * uScrollSpeed * 2.0;

    gl_Position = projectionMatrix * viewPosition;
    vUv = uv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uColorStrength;
  uniform float uZoom;
  uniform vec2 uPlaneSizes;
  uniform vec2 uImageSizes;
  uniform float uRevealProgress;

  varying vec2 vUv;

  float roundedRectSDF(vec2 uv, vec2 size, float radius) {
    vec2 d = abs(uv - 0.5) - size * 0.5 + radius;
    return length(max(d, 0.0)) - radius;
  }

  void main() {
    // object-fit: cover — letterbox the texture into the plane's aspect.
    vec2 ratio = vec2(
      min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
      min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
    );
    vec2 uv = vec2(
      vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    vec2 zoomedUv = (uv - 0.5) / uZoom + 0.5;

    vec4 color;
    if (gl_FrontFacing) {
      color = texture2D(uTexture, zoomedUv);
      color = mix(color, vec4(0.0, 0.0, 0.0, 1.0), uColorStrength);
    } else {
      // 3x3 gaussian blur for the back of the card.
      float offset = 40.0 / 1024.0;
      vec4 c = vec4(0.0);
      c += texture2D(uTexture, uv + vec2(-offset, -offset)) * 1.0;
      c += texture2D(uTexture, uv + vec2( 0.0,    -offset)) * 2.0;
      c += texture2D(uTexture, uv + vec2( offset, -offset)) * 1.0;
      c += texture2D(uTexture, uv + vec2(-offset,  0.0))    * 2.0;
      c += texture2D(uTexture, uv)                          * 4.0;
      c += texture2D(uTexture, uv + vec2( offset,  0.0))    * 2.0;
      c += texture2D(uTexture, uv + vec2(-offset,  offset)) * 1.0;
      c += texture2D(uTexture, uv + vec2( 0.0,     offset)) * 2.0;
      c += texture2D(uTexture, uv + vec2( offset,  offset)) * 1.0;
      c /= 16.0;
      color = c;
    }

    // SDF rounded-rect reveal: the mask grows from the centre as progress -> 1.
    float reveal = clamp(uRevealProgress, 0.0, 1.0);
    vec2 revealSize = vec2(reveal);
    float radius = 0.05 * reveal;
    float sdf = roundedRectSDF(vUv, revealSize, radius);
    float edge = 0.002;
    float alpha = 1.0 - smoothstep(0.0, edge, sdf);
    alpha *= smoothstep(0.1, 1.0, uRevealProgress);

    gl_FragColor = vec4(color.rgb, alpha);
  }
`;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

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

export default function SpiralGL() {
  const mountRef = useRef(null);
  const labelRef = useRef(null);
  const navigate = useNavigate();
  const { entered } = useEntry();
  const revealRef = useRef(null);
  const [supported] = useState(() => webglSupported());
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    if (!supported) return;
    const mount = mountRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = mount.clientWidth;
    let height = mount.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    const canvas = renderer.domElement;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      width < 900 ? 45 : 35,
      width / height,
      0.1,
      100
    );
    camera.position.set(0, 0, 8);

    // --- resources --------------------------------------------------------
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared geometry: a 1x1 plane subdivided enough (8x8) for the bend.
    const geometry = new THREE.PlaneGeometry(1, 1, 8, 8);

    // One texture per project. If a project has a designed `card` image we load
    // it; otherwise (and if that file is missing) we fall back to a vibrant
    // generated still. Cached so the same project always looks identical across
    // both halves of the tiled array.
    const texCache = new Map();
    const applyTexOpts = (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    };
    const generatedEntry = (seed) => {
      const canvas = makeCardCanvas(seed);
      const tex = new THREE.CanvasTexture(canvas);
      applyTexOpts(tex);
      return {
        tex,
        url: canvas.toDataURL("image/jpeg", 0.72),
        w: canvas.width,
        h: canvas.height,
      };
    };
    const updateMeshesFor = (project, entry) => {
      planes.forEach((m) => {
        if (m.userData.project !== project) return;
        m.material.uniforms.uTexture.value = entry.tex;
        m.material.uniforms.uImageSizes.value.set(entry.w, entry.h);
        m.userData.cardImage = entry.url;
      });
    };
    const getTexture = (project, seed) => {
      const key = project.card || `gen-${seed}`;
      if (texCache.has(key)) return texCache.get(key);

      let entry;
      if (project.card) {
        const tex = loader.load(
          project.card,
          (t) => {
            entry.w = t.image?.naturalWidth || entry.w;
            entry.h = t.image?.naturalHeight || entry.h;
            updateMeshesFor(project, entry);
          },
          undefined,
          () => {
            // file missing / failed — fall back to generated art in place.
            const g = generatedEntry(seed);
            Object.assign(entry, g);
            updateMeshesFor(project, entry);
          }
        );
        applyTexOpts(tex);
        entry = { tex, url: project.card, w: 1600, h: 1000 };
      } else {
        entry = generatedEntry(seed);
      }
      texCache.set(key, entry);
      return entry;
    };

    // Tiled so the helix column is tall enough that its ends stay off-screen
    // (the "infinite" illusion) and the modulo wrap is seamless both ways.
    // Repeating a whole number of times keeps every project evenly spaced.
    const reps = Math.max(2, Math.ceil(24 / projects.length));
    const list = Array.from({ length: reps }, () => projects).flat();
    const count = list.length;
    const centerIndex = Math.floor(count / 2);

    const planes = list.map((project, index) => {
      const seed = index % projects.length;
      const { tex, url, w, h } = getTexture(project, seed);

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTexture: { value: tex },
          uColorStrength: { value: 0 },
          uZoom: { value: 1 },
          uPlaneSizes: { value: new THREE.Vector2(PLANE_W, PLANE_H) },
          uImageSizes: { value: new THREE.Vector2(w, h) },
          uRevealProgress: { value: 0 },
          uScrollSpeed: { value: 0 },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, mat);
      mesh.scale.set(PLANE_W, PLANE_H, 1);
      mesh.userData = {
        index,
        project,
        cardImage: url,
        isHovered: false,
        hoverProgress: 0,
        hoverTarget: 0,
        // Everything starts hidden and reveals in (staggered) once mounted.
        isHidden: true,
        hiddenProgress: 1,
        hiddenTarget: 1,
      };
      scene.add(mesh);
      return mesh;
    });

    // --- controls: wheel inertia with a permanent slow idle drift ---------
    const controls = {
      easing: 0.1,
      minWheelSpeed: 0.002,
      wheelDirection: 1,
      wheelDeltaY: 0,
      targetWheelDeltaY: 0,
      scrollOffset: 0,
      mouse: new THREE.Vector2(0, 0),
      hasPointer: false,
    };

    const onWheel = (e) => {
      controls.targetWheelDeltaY += e.deltaY * 0.00015;
      controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
      controls.wheelDirection = e.deltaY > 0 ? 1 : -1;
    };
    const onMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      controls.mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      controls.mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      controls.hasPointer = true;
    };
    const onMouseLeave = () => {
      controls.hasPointer = false;
      controls.mouse.set(-2, -2);
    };

    // touch: horizontal drag scrubs the helix; a tap navigates.
    let touchStartX = 0,
      touchStartY = 0,
      lastTouchX = 0,
      touchVelocityX = 0,
      isDragging = false;
    const DRAG_THRESHOLD = 8;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      if (!t) return;
      touchStartX = lastTouchX = t.clientX;
      touchStartY = t.clientY;
      touchVelocityX = 0;
      isDragging = false;
    };
    const onTouchMove = (e) => {
      const t = e.touches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      if (!isDragging && Math.abs(dx) > DRAG_THRESHOLD) isDragging = true;
      if (isDragging) {
        touchVelocityX = t.clientX - lastTouchX;
        controls.targetWheelDeltaY -= (t.clientX - lastTouchX) * 0.0008;
        controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
      }
      lastTouchX = t.clientX;
      // raycast off the last touch point so a tap can resolve a card.
      const r = canvas.getBoundingClientRect();
      controls.mouse.x = ((t.clientX - r.left) / r.width) * 2 - 1;
      controls.mouse.y = -((t.clientY - r.top) / r.height) * 2 + 1;
    };
    const onTouchEnd = () => {
      if (isDragging) {
        controls.targetWheelDeltaY -= touchVelocityX * 0.002;
        controls.targetWheelDeltaY = clamp(controls.targetWheelDeltaY, -2, 2);
      } else if (hoverIdx >= 0) {
        openProject(hoverIdx);
      }
      isDragging = false;
      touchVelocityX = 0;
    };

    canvas.addEventListener("wheel", onWheel, { passive: true });
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);
    canvas.addEventListener("click", () => {
      if (hoverIdx >= 0) openProject(hoverIdx);
    });

    // --- hover + open -----------------------------------------------------
    const raycaster = new THREE.Raycaster();
    let hoverIdx = -1;
    let isActive = true;
    const v3 = new THREE.Vector3();

    const setMeshHovered = (mesh, on) => {
      mesh.userData.isHovered = on;
      mesh.userData.hoverTarget = on ? 1 : 0;
    };

    const checkHovered = () => {
      if (!isActive || !controls.hasPointer) {
        if (hoverIdx >= 0) {
          setMeshHovered(planes[hoverIdx], false);
          hoverIdx = -1;
          canvas.style.cursor = "";
          setHovered(null);
        }
        return;
      }
      raycaster.setFromCamera(controls.mouse, camera);
      const hits = raycaster.intersectObjects(planes, false);
      let found = -1;
      for (const hit of hits) {
        const mesh = hit.object;
        if (mesh.userData.hiddenProgress >= 0.01) continue;
        // front-facing only — ignore the blurred back side.
        const n = hit.face.normal.clone().transformDirection(mesh.matrixWorld);
        if (n.dot(raycaster.ray.direction) < 0) {
          found = mesh.userData.index;
          break;
        }
      }
      if (found === hoverIdx) return;
      if (hoverIdx >= 0) setMeshHovered(planes[hoverIdx], false);
      hoverIdx = found;
      if (hoverIdx >= 0) {
        const mesh = planes[hoverIdx];
        setMeshHovered(mesh, true);
        canvas.style.cursor = "pointer";
        playSfx("hover");
        setHovered({
          title: mesh.userData.project.title,
          thumb: mesh.userData.cardImage,
        });
      } else {
        canvas.style.cursor = "";
        setHovered(null);
      }
    };

    const hideProjects = () => {
      planes.forEach((mesh, i) => {
        setTimeout(() => {
          mesh.userData.isHidden = true;
          mesh.userData.hiddenTarget = 1;
        }, (i % 4) * 30);
      });
    };
    const revealProjects = () => {
      planes.forEach((mesh, i) => {
        setTimeout(() => {
          mesh.userData.isHidden = false;
          mesh.userData.hiddenTarget = 0;
        }, (i % 4) * 50);
      });
    };

    let opening = false;
    const openProject = (idx) => {
      if (opening || idx < 0) return;
      const mesh = planes[idx];
      if (mesh.userData.hiddenProgress >= 0.01) return;
      opening = true;
      isActive = false;
      canvas.style.cursor = "default";
      playSfx("click");
      setHovered(null);
      hideProjects();
      // let the collapse play before the route swaps out the canvas.
      setTimeout(() => navigate(`/work/${mesh.userData.project.slug}`), 620);
    };

    // reveal is triggered by the intro gate (see the effect below); when the
    // visitor returns from a project page the gate is already gone, so the
    // watcher fires the reveal on mount instead.
    revealRef.current = revealProjects;

    // --- render loop ------------------------------------------------------
    const clock = new THREE.Clock();
    let raf;
    const tick = () => {
      const delta = Math.min(clock.getDelta() * 1000, 50); // ms, clamped

      // controls update + idle drift
      controls.wheelDeltaY +=
        (controls.targetWheelDeltaY - controls.wheelDeltaY) * controls.easing;
      controls.scrollOffset += controls.wheelDeltaY;
      if (!reduce && Math.abs(controls.targetWheelDeltaY) < controls.minWheelSpeed) {
        controls.targetWheelDeltaY = controls.wheelDirection * controls.minWheelSpeed;
      }
      controls.targetWheelDeltaY *= 0.9;

      checkHovered();

      for (const mesh of planes) {
        const u = mesh.userData;
        // frame-rate-independent exponential smoothing
        const hRate = u.isHovered ? 0.09 : 0.07;
        const hM = 1 - Math.pow(1 - hRate, delta * 0.2);
        u.hoverProgress = lerp(u.hoverProgress, u.hoverTarget, hM);
        const dM = 1 - Math.pow(1 - 0.05, delta * 0.15);
        u.hiddenProgress = lerp(u.hiddenProgress, u.hiddenTarget, dM);

        const g = u.isHidden ? 1.5 : -1.5;
        let n = u.index - controls.scrollOffset;
        n = ((n % count) + count) % count;
        const b = n - centerIndex;
        const yy = b * VERTICAL_GAP - 0.8 - u.hiddenProgress * g;
        const radius = BASE_RADIUS * (1 - u.hiddenProgress / 2);
        const angle = b * ANGLE_GAP;
        mesh.position.set(Math.cos(angle) * radius, yy, Math.sin(angle) * radius);
        mesh.rotation.y = -angle + Math.PI / 2;

        const uni = mesh.material.uniforms;
        uni.uColorStrength.value = 0.55 * u.hoverProgress;
        uni.uZoom.value = 1 + 0.05 * u.hoverProgress;
        uni.uRevealProgress.value =
          (1 - u.hoverProgress * 0.05) * (1 - u.hiddenProgress);
        uni.uScrollSpeed.value = reduce ? 0 : controls.wheelDeltaY;
      }

      // position the DOM hover label under the projected card centre,
      // matching the vertex shader's view-space sideways shift.
      if (hoverIdx >= 0 && labelRef.current) {
        const mesh = planes[hoverIdx];
        v3.copy(mesh.position).applyMatrix4(camera.matrixWorldInverse);
        v3.x += Math.pow(mesh.position.y, 2) * 0.1;
        v3.y -= (PLANE_H * 0.5) * (1 - mesh.userData.hiddenProgress);
        v3.applyMatrix4(camera.projectionMatrix);
        labelRef.current.style.transform = `translate(-50%, 14px) translate(${
          (v3.x * 0.5 + 0.5) * width
        }px, ${(-v3.y * 0.5 + 0.5) * height}px)`;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const ro = new ResizeObserver(() => {
      width = mount.clientWidth;
      height = mount.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.fov = width < 900 ? 45 : 35;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
      planes.forEach((mesh) => {
        mesh.material.uniforms.uTexture.value?.dispose();
        mesh.material.dispose();
      });
      geometry.dispose();
      renderer.dispose();
      canvas.parentNode?.removeChild(canvas);
    };
  }, [supported, navigate]);

  // Trigger the staggered card reveal once the visitor has entered. Runs on
  // mount too, so returning from a project page (gate already dismissed)
  // re-reveals the spiral.
  useEffect(() => {
    if (!supported || !entered) return;
    const t = setTimeout(() => revealRef.current?.(), 180);
    return () => clearTimeout(t);
  }, [supported, entered]);

  if (!supported) return <SpiralGallery />;

  return (
    <div className="spiralgl" ref={mountRef} data-cursor data-cursor-label="view">
      <div
        className="spiralgl__label"
        ref={labelRef}
        aria-hidden="true"
        style={{ opacity: hovered ? 1 : 0 }}
      >
        {hovered && (
          <>
            <img src={hovered.thumb} alt="" />
            <span>{hovered.title}</span>
          </>
        )}
      </div>
    </div>
  );
}
