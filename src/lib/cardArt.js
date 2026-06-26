// Vibrant, procedurally-generated card art shared by the WebGL spiral and the
// list preview so a given project looks identical in both views. Original
// artwork (gradients + motifs); swap in real imagery via project.thumb later.

const PALETTES = [
  ["#ff6a3d", "#f9d976", "#ff2e63"],
  ["#7b2ff7", "#f107a3", "#ffd6f5"],
  ["#00c6ff", "#0072ff", "#a6f7ff"],
  ["#11998e", "#38ef7d", "#d2ffe0"],
  ["#fc466b", "#3f5efb", "#c7d2ff"],
  ["#f7971e", "#ffd200", "#fff4c2"],
  ["#ee0979", "#ff6a00", "#ffd9b3"],
  ["#8e2de2", "#4a00e0", "#cdb8ff"],
  ["#12d8fa", "#1fa2ff", "#a6ffcb"],
  ["#f953c6", "#b91d73", "#ffd1ef"],
  ["#00d2ff", "#3a47d5", "#b6c0ff"],
  ["#fdc830", "#f37335", "#ffe8c9"],
];

export function makeCardCanvas(seed) {
  const W = 1024;
  const H = 640;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  const pal = PALETTES[seed % PALETTES.length];

  // base diagonal gradient
  const ang = (((seed * 53) % 360) * Math.PI) / 180;
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const grad = ctx.createLinearGradient(
    W / 2 - dx * W,
    H / 2 - dy * H,
    W / 2 + dx * W,
    H / 2 + dy * H
  );
  pal.forEach((c, k) => grad.addColorStop(k / (pal.length - 1), c));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // additive color blobs for depth
  ctx.globalCompositeOperation = "screen";
  for (let b = 0; b < 3; b++) {
    const px = W * (0.2 + 0.6 * (((seed * 31 + b * 97) % 100) / 100));
    const py = H * (0.2 + 0.6 * (((seed * 17 + b * 53) % 100) / 100));
    const r = W * (0.25 + 0.25 * (((seed + b * 7) % 5) / 5));
    const col = pal[(seed + b) % pal.length];
    const rg = ctx.createRadialGradient(px, py, 0, px, py, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  }

  // a graphic motif so cards feel distinct (rotates per card)
  ctx.globalCompositeOperation = "source-over";
  const motif = seed % 4;
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  if (motif === 1) {
    ctx.lineWidth = 26;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 80 + i * 90, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (motif === 2) {
    ctx.lineWidth = 60;
    for (let i = -2; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 160, 0);
      ctx.lineTo(i * 160 + 300, H);
      ctx.stroke();
    }
  } else if (motif === 3) {
    ctx.beginPath();
    ctx.arc(W * 0.72, H * 0.34, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // subtle grain
  ctx.globalAlpha = 0.04;
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 ? "#fff" : "#000";
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }
  ctx.globalAlpha = 1;

  // gentle vignette
  const vg = ctx.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.2,
    W / 2,
    H / 2,
    W * 0.7
  );
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  return cv;
}

const urlCache = new Map();
export function cardDataUrl(seed) {
  if (urlCache.has(seed)) return urlCache.get(seed);
  const url = makeCardCanvas(seed).toDataURL("image/jpeg", 0.72);
  urlCache.set(seed, url);
  return url;
}
