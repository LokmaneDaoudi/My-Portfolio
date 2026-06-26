// Synthesized one-shot UI sounds for a dark, premium portfolio. Everything is
// generated live with the Web Audio API — there are no audio files to ship,
// nothing to 404, and nothing copied from anywhere.
//
// This is a richer, more layered evolution of a crystalline-glass palette.
// Instead of a single FM bell, every hit is assembled from reusable voices:
//   - an ADDITIVE inharmonic glass body (curated bell partial ratios, each with
//     its own decay envelope) sharing a strike-filter sweep and a small vibrato
//     LFO so the tone gently breathes within the hit;
//   - a detuned SHIMMER chorus that beats and drifts;
//   - filtered-NOISE transients with their own downward filter envelope;
//   - a moving bandpass AIR-sweep for opening / settling gestures.
// Per-hit randomization jitters frequency, detune, vibrato, stereo pan + drift,
// timing and noise read position, so repeats are never identical. Volumes are
// low and durations short — this is UI feedback, not music. Every public call
// is wrapped so a failed audio op can never throw to the UI that triggered it.

let ctx = null;
let master = null;
let wet = null; // ConvolverNode acting as the reverb send bus
let wetReturn = null;
let noiseBuffer = null;
let enabled = false;

// --- small utilities --------------------------------------------------------

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const rand = (min, max) => min + Math.random() * (max - min);
// signed jitter, magnitude n
const jit = (n) => (Math.random() * 2 - 1) * n;

// --- buffer generators ------------------------------------------------------

// A short, bright algorithmic impulse response: exponentially decaying noise
// with a faint per-sample sparkle and stereo decorrelation, so the tail
// glimmers and stays wide rather than washing the UI out.
function makeImpulse(c, dur, decay) {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    const step = ch ? 0.113 : 0.131; // decorrelate the two channels
    for (let i = 0; i < len; i++) {
      const x = i / len;
      const env = Math.pow(1 - x, decay);
      const sparkle = 1 + 0.28 * Math.sin(i * step);
      d[i] = (Math.random() * 2 - 1) * env * sparkle;
    }
  }
  return buf;
}

// One second of white noise, reused for every transient / air voice.
function makeNoise(c, dur) {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

// --- context + graph --------------------------------------------------------

function ensureCtx() {
  if (ctx) return ctx;
  try {
    if (typeof window === "undefined") return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;

    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);

    // Reverb send bus: voices feed `wet` (the convolver) via per-voice send
    // gains. The return is band-shaped — a highpass to keep the tail airy and
    // a gentle lowpass to tame harshness — then summed back into the master.
    wet = ctx.createConvolver();
    wet.buffer = makeImpulse(ctx, 0.5, 2.8);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 720;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 12000;
    wetReturn = ctx.createGain();
    wetReturn.gain.value = 0.85;
    wet.connect(hp);
    hp.connect(lp);
    lp.connect(wetReturn);
    wetReturn.connect(master);

    noiseBuffer = makeNoise(ctx, 1.0);
  } catch {
    ctx = null;
  }
  return ctx;
}

export function setEnabled(on) {
  try {
    enabled = !!on;
    if (on) {
      const c = ensureCtx();
      if (c && c.state === "suspended") c.resume();
    }
  } catch {
    /* never let audio setup throw to the caller */
  }
}

// UI sounds arm themselves on the first user gesture. Browsers block audio
// until a gesture occurs, so without this the sounds could stay silent forever.
let armed = false;
function armFromGesture() {
  if (armed) return;
  armed = true;
  setEnabled(true);
  if (typeof window !== "undefined") {
    window.removeEventListener("pointerdown", armFromGesture);
    window.removeEventListener("keydown", armFromGesture);
    window.removeEventListener("touchstart", armFromGesture);
  }
}
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", armFromGesture);
  window.addEventListener("keydown", armFromGesture);
  window.addEventListener("touchstart", armFromGesture);
}

// --- voice plumbing ---------------------------------------------------------

// Percussive amp envelope into an optional drifting stereo panner, routed dry
// to the master with a tap to the reverb send. The pan drift gives a little
// motion within each hit. Returns the node the source should connect into.
function routeOut(source, t, o) {
  const dur = o.dur;
  const amp = Math.max(o.amp, 0.0002);
  const attack = o.attack == null ? 0.003 : o.attack;
  const send = o.send == null ? 0.2 : o.send;
  const pan = o.pan || 0;
  const panMove = o.panMove || 0;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(amp, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  source.connect(g);

  let tail = g;
  if (ctx.createStereoPanner && (pan || panMove)) {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(clamp(pan - panMove, -1, 1), t);
    p.pan.linearRampToValueAtTime(clamp(pan + panMove, -1, 1), t + dur);
    g.connect(p);
    tail = p;
  }

  tail.connect(master);
  if (send > 0 && wet) {
    const s = ctx.createGain();
    s.gain.value = send;
    tail.connect(s);
    s.connect(wet);
  }
  return g;
}

// Curated inharmonic bell partial ratios (loosely after struck-glass / bell
// spectra): [ratio, relative amp, decay fraction of dur].
const GLASS_PARTIALS = [
  [1.0, 1.0, 1.0],
  [2.0, 0.42, 0.78],
  [2.76, 0.5, 0.7],
  [3.87, 0.3, 0.55],
  [5.18, 0.18, 0.42],
  [6.94, 0.1, 0.32],
];

// Additive inharmonic glass body. Each partial is its own sine with an
// individual decay, all summed through a shared strike filter (a lowpass that
// snaps open then settles, giving the struck edge). A shared vibrato LFO
// nudges every partial's detune for subtle in-hit motion. `glide` slowly bends
// the whole body up (>1) or down (<1) for opening / settling gestures.
function glassBody(o) {
  const t = o.t;
  const base = o.freq;
  const dur = o.dur;
  const amp = o.amp == null ? 0.04 : o.amp;
  const send = o.send == null ? 0.22 : o.send;
  const partials = o.partials || GLASS_PARTIALS;
  const glide = o.glide || 1;
  const pitchUp = o.pitchUp == null ? 7 : o.pitchUp; // cents of attack glide

  // shared vibrato LFO -> all partial detunes (a few cents, a few Hz)
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = rand(4.5, 7.5);
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = o.vibrato == null ? 3.2 : o.vibrato;
  lfo.connect(lfoGain);
  lfo.start(t);
  lfo.stop(t + dur + 0.1);

  // shared strike filter: bright open, then settle toward the body
  const sf = ctx.createBiquadFilter();
  sf.type = "lowpass";
  sf.Q.value = o.q == null ? 0.9 : o.q;
  sf.frequency.setValueAtTime(Math.min(base * 14, 17000), t);
  sf.frequency.exponentialRampToValueAtTime(Math.max(base * 2.4, 400), t + dur * 0.8);

  routeOut(sf, t, {
    dur,
    amp,
    attack: o.attack == null ? 0.002 : o.attack,
    send,
    pan: o.pan || 0,
    panMove: o.panMove || 0,
  });

  for (let i = 0; i < partials.length; i++) {
    const [mult, pAmp, pDecay] = partials[i];
    const osc = ctx.createOscillator();
    osc.type = "sine";
    const f = base * mult * (1 + jit(0.004)); // slight inharmonic detune per hit
    osc.frequency.setValueAtTime(f, t);
    if (glide !== 1) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(f * glide, 1), t + dur);
    }
    // tiny attack pitch settle (cents) + shared vibrato on top
    osc.detune.setValueAtTime(pitchUp, t);
    osc.detune.linearRampToValueAtTime(0, t + Math.min(0.06, dur));
    lfoGain.connect(osc.detune);

    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.0001, t);
    pg.gain.exponentialRampToValueAtTime(Math.max(pAmp, 0.0002), t + 0.002);
    pg.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur * pDecay, 0.02));
    osc.connect(pg);
    pg.connect(sf);

    osc.start(t);
    osc.stop(t + dur + 0.1);
  }
}

// Detuned shimmer chorus: two/three high voices spread around `freq` with a
// slow frequency drift so they beat against each other — a tiny, airy gloss.
function shimmer(o) {
  const t = o.t;
  const freq = o.freq;
  const dur = o.dur;
  const amp = o.amp == null ? 0.01 : o.amp;
  const send = o.send == null ? 0.24 : o.send;
  const detune = o.detune == null ? 9 : o.detune;

  const mix = ctx.createGain();
  mix.gain.value = 1;
  routeOut(mix, t, { dur, amp, attack: 0.004, send, pan: o.pan || 0, panMove: jit(0.25) });

  const spread = [-detune, detune, jit(detune)];
  const types = ["sine", "triangle", "sine"];
  for (let i = 0; i < 3; i++) {
    const osc = ctx.createOscillator();
    osc.type = types[i];
    const f = freq * (1 + jit(0.003));
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.linearRampToValueAtTime(f * (1 + jit(0.01)), t + dur); // beating drift
    osc.detune.value = spread[i];
    const g = ctx.createGain();
    g.gain.value = i === 2 ? 0.4 : 0.7;
    osc.connect(g);
    g.connect(mix);
    osc.start(t);
    osc.stop(t + dur + 0.06);
  }
}

// Filtered-noise transient with its own downward filter envelope — the
// percussive tap of a click or the crisp edge of a tick.
function noiseHit(o) {
  const t = o.t;
  const dur = o.dur || 0.03;
  const amp = o.amp == null ? 0.03 : o.amp;
  const type = o.type || "highpass";
  const freq = o.freq || 3500;
  const q = o.q == null ? 0.8 : o.q;
  const send = o.send == null ? 0 : o.send;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.playbackRate.value = rand(0.85, 1.15);

  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(freq * 0.55, 200), t + dur);

  src.connect(f);
  routeOut(f, t, { dur, amp, attack: 0.0006, send, pan: jit(0.15) });
  src.start(t, Math.random() * 0.4);
  src.stop(t + dur + 0.05);
}

// Moving bandpass air: a high shimmer band that sweeps up (opening) or down
// (settling), with its Q drifting for extra motion. Swells, then fades.
function airSweep(o) {
  const t = o.t;
  const dur = o.dur || 0.3;
  const amp = o.amp == null ? 0.011 : o.amp;
  const send = o.send == null ? 0.3 : o.send;
  const fromFreq = o.fromFreq || 4000;
  const toFreq = o.toFreq || 9000;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.setValueAtTime(5, t);
  bp.Q.linearRampToValueAtTime(9, t + dur);
  bp.frequency.setValueAtTime(fromFreq, t);
  bp.frequency.exponentialRampToValueAtTime(Math.max(toFreq, 100), t + dur);

  src.connect(bp);
  routeOut(bp, t, { dur, amp, attack: dur * 0.35, send, pan: jit(0.2), panMove: jit(0.3) });
  src.start(t, Math.random() * 0.4);
  src.stop(t + dur + 0.06);
}

// --- public play ------------------------------------------------------------

export function play(name) {
  if (!enabled) return;
  try {
    const c = ensureCtx();
    if (!c || !master) return;
    if (c.state === "suspended") c.resume();
    const t = c.currentTime;

    switch (name) {
      case "hover": {
        // Barely-there: one tiny high glass body (just a couple of partials)
        // plus a breath of shimmer. Fires constantly, so kept very quiet.
        glassBody({
          freq: 2380 + jit(70),
          dur: 0.07,
          amp: 0.014,
          send: 0.14,
          attack: 0.002,
          vibrato: 2,
          partials: [
            [1.0, 1.0, 1.0],
            [2.76, 0.32, 0.6],
          ],
          pan: jit(0.3),
        });
        shimmer({ freq: 6400 + jit(200), dur: 0.06, amp: 0.0035, send: 0.12, detune: 6 });
        break;
      }

      case "tick": {
        // Crisp glass tap: a highpassed noise edge capped by a very short, very
        // high glass ping. Nearly dry so it stays snappy.
        noiseHit({ t, dur: 0.016, amp: 0.022, type: "highpass", freq: 5000 + jit(300), q: 0.7, send: 0.03 });
        glassBody({
          freq: 3120 + jit(90),
          dur: 0.03,
          amp: 0.013,
          send: 0.06,
          attack: 0.001,
          vibrato: 1.5,
          pitchUp: 4,
          partials: [
            [1.0, 1.0, 1.0],
            [2.41, 0.3, 0.5],
          ],
          pan: jit(0.25),
        });
        break;
      }

      case "click":
      case "longclick": {
        // Satisfying struck-glass confirmation with body: a sharp filtered-noise
        // tap, a rich low-mid inharmonic body, and a high shimmer blooming into
        // the reverb. Slight pan + per-hit jitter keep it alive.
        const pan = jit(0.18);
        noiseHit({ t, dur: 0.014, amp: 0.05, type: "highpass", freq: 2300 + jit(200), q: 0.6, send: 0.05 });
        glassBody({
          freq: 523.25 * (1 + jit(0.006)), // ~C5
          dur: 0.2,
          amp: 0.05,
          send: 0.22,
          attack: 0.0015,
          vibrato: 3,
          q: 1.1,
          pan,
          panMove: jit(0.12),
        });
        glassBody({
          freq: 1046.5 * (1 + jit(0.006)), // octave bloom, shorter
          dur: 0.12,
          amp: 0.02,
          send: 0.28,
          attack: 0.0015,
          vibrato: 2,
          partials: [
            [1.0, 1.0, 1.0],
            [2.76, 0.4, 0.6],
            [3.87, 0.22, 0.45],
          ],
          pan,
        });
        shimmer({ freq: 1760 + jit(40), dur: 0.09, amp: 0.012, send: 0.26, detune: 7, pan });
        break;
      }

      case "spiral": {
        // Switching TO the spiral view — an upward, opening gesture: an
        // ascending crystalline triad that bends gently up, over a rising
        // air-sweep with a longer glimmering tail.
        const up = [880, 1108.73, 1318.51, 1760]; // A5 C#6 E6 A6
        for (let i = 0; i < up.length; i++) {
          glassBody({
            freq: up[i] * (1 + jit(0.004)),
            dur: 0.26 + i * 0.05,
            amp: 0.032 - i * 0.004,
            send: 0.26 + i * 0.05,
            attack: 0.002,
            glide: 1.015,
            vibrato: 2.6,
            pitchUp: 8,
            t: t + i * 0.05 + jit(0.004),
            pan: clamp(-0.35 + i * 0.24, -1, 1),
            partials: [
              [1.0, 1.0, 1.0],
              [2.76, 0.45, 0.7],
              [3.87, 0.26, 0.5],
              [5.18, 0.14, 0.38],
            ],
          });
        }
        airSweep({ t, dur: 0.36, fromFreq: 3200, toFreq: 9600, amp: 0.011, send: 0.34 });
        shimmer({ freq: 2640 + jit(60), dur: 0.3, amp: 0.006, send: 0.3, detune: 11 });
        break;
      }

      case "list": {
        // Switching TO the list view — a downward, settling gesture: a
        // descending triad that lands and rings out a touch on the last note,
        // over a falling air-sweep.
        const down = [1318.51, 987.77, 659.25]; // E6 B5 E5
        for (let i = 0; i < down.length; i++) {
          const last = i === down.length - 1;
          glassBody({
            freq: down[i] * (1 + jit(0.004)),
            dur: last ? 0.4 : 0.2,
            amp: last ? 0.034 : 0.03,
            send: last ? 0.3 : 0.2,
            attack: 0.002,
            glide: last ? 0.985 : 1,
            vibrato: last ? 3.2 : 2.4,
            pitchUp: 6,
            t: t + i * 0.055 + jit(0.004),
            pan: clamp(0.3 - i * 0.24, -1, 1),
            partials: last
              ? GLASS_PARTIALS
              : [
                  [1.0, 1.0, 1.0],
                  [2.41, 0.4, 0.65],
                  [3.87, 0.22, 0.45],
                ],
          });
        }
        airSweep({ t, dur: 0.32, fromFreq: 8800, toFreq: 3300, amp: 0.009, send: 0.24 });
        break;
      }

      default:
        break;
    }
  } catch {
    /* never let a sound break the UI */
  }
}
