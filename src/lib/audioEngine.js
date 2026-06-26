// src/lib/audioEngine.js
// Generative ambient background layer for a dark, premium motion & sound design portfolio.
// Pure Web Audio synthesis — no samples, no external assets, no imports.
//
// Public API:
//   startAudio()      build + start the graph (idempotent; just unmutes if already running)
//   setMuted(muted)   smoothly fade the master to silence (true) or back to ambient level (false)
//   isStarted()       boolean
//
// Design intent — an evolving minor-key harmonic drone:
//   • A deep root pad of stacked, detuned saw + triangle voices.
//   • Voicing slowly morphs through a minor-key chord progression every ~20–40s
//     (smooth exponential frequency ramps for seamless voice-leading).
//   • Dual LFOs: one sweeps a resonant lowpass, one breathes the overall amplitude.
//   • Wide stereo via per-voice panners with slow auto-pan, plus per-voice detune drift.
//   • A long synthesized convolution reverb tail and a subtle feedback delay for space.
//   • Very sparse high FM-bell shimmers that ring out occasionally.
// Everything is wrapped so nothing ever throws to the caller, and the master stays low.

const AMBIENT_LEVEL = 0.05; // master gain when audible — tasteful, never foreground
const SILENCE = 0.00012;    // floor for exponential ramps (must never hit 0)
const FADE_IN = 7;          // seconds: gentle fade-up on first start
const FADE_MUTE = 1.6;      // seconds: mute / unmute crossfade

// Module-level singleton state.
const state = {
  ctx: null,
  started: false,
  muted: false,
  master: null,
  padLevel: null,
  reverbSend: null,
  delayInput: null,
  voices: [],
  lfos: [],
  timers: [],
  chordIndex: 0,
};

// Minor-key progression (Am – F – C – G – Dm – Em). Each chord is six MIDI notes,
// voiced low → high across roughly three octaves for a deep, wide pad.
const PROGRESSION = [
  [33, 45, 52, 57, 60, 64], // Am
  [29, 41, 48, 53, 57, 60], // F
  [36, 43, 48, 55, 60, 64], // C
  [31, 43, 50, 55, 59, 62], // G
  [38, 45, 50, 57, 62, 65], // Dm
  [40, 47, 52, 59, 64, 67], // Em
];

// A-minor pentatonic in the high register for the bell shimmers.
const PENTATONIC = [69, 72, 74, 76, 79, 81, 84, 88];

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------

function getCtx() {
  if (typeof window === "undefined") return null;
  if (state.ctx) return state.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    state.ctx = new AC();
  } catch (e) {
    state.ctx = null;
  }
  return state.ctx;
}

// Clamp a value to stay strictly above zero for exponential ramps.
function safe(v) {
  return v > SILENCE ? v : SILENCE;
}

// Smooth exponential ramp on an AudioParam, anchored at the current value.
function rampTo(param, value, seconds, when) {
  try {
    const ctx = state.ctx;
    if (!ctx) return;
    const t = typeof when === "number" ? when : ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(safe(param.value), t);
    param.exponentialRampToValueAtTime(safe(value), t + Math.max(0.01, seconds));
  } catch (e) {
    /* never throw */
  }
}

function mtof(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Connect an oscillator LFO through a gain into an AudioParam.
// Pass base = null to add a second modulator without resetting the param's offset.
function connectLFO(targetParam, base, freq, depth, type) {
  const ctx = state.ctx;
  const lfo = ctx.createOscillator();
  lfo.type = type || "sine";
  lfo.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = depth;
  lfo.connect(g);
  g.connect(targetParam);
  if (base !== null && base !== undefined) {
    try {
      targetParam.value = base;
    } catch (e) {
      /* read-only in some engines */
    }
  }
  try {
    lfo.start();
  } catch (e) {
    /* already started */
  }
  state.lfos.push(lfo);
  return { lfo, gain: g };
}

// Synthesize a stereo impulse response: exponentially decaying noise → lush tail.
function makeImpulse(seconds, decay) {
  const ctx = state.ctx;
  const rate = ctx.sampleRate;
  const len = Math.max(1, Math.floor(seconds * rate));
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, decay);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return buf;
}

// ----------------------------------------------------------------------------
// Graph construction
// ----------------------------------------------------------------------------

function buildVoice(i, n, padBus) {
  const ctx = state.ctx;
  const f0 = mtof(PROGRESSION[0][i]);

  const voiceGain = ctx.createGain();
  voiceGain.gain.value = 0.13;

  // Stereo placement: spread voices across the field with slow auto-pan.
  let out = voiceGain;
  let panner = null;
  if (ctx.createStereoPanner) {
    panner = ctx.createStereoPanner();
    const basePan = n > 1 ? (i / (n - 1)) * 1.4 - 0.7 : 0;
    connectLFO(panner.pan, basePan, 0.012 + Math.random() * 0.03, 0.18 * (i % 2 === 0 ? 1 : -1));
    voiceGain.connect(panner);
    out = panner;
  }
  out.connect(padBus);

  // One shared slow detune-drift LFO per voice (a few cents), feeding the saws.
  const driftGain = ctx.createGain();
  driftGain.gain.value = 5 + Math.random() * 4; // cents
  const driftLfo = ctx.createOscillator();
  driftLfo.type = "sine";
  driftLfo.frequency.value = 0.03 + Math.random() * 0.05;
  driftLfo.connect(driftGain);
  try {
    driftLfo.start();
  } catch (e) {
    /* noop */
  }
  state.lfos.push(driftLfo);

  // Two detuned saws for richness + a triangle for warm body.
  const specs = [
    { type: "sawtooth", gain: 0.4, det: 6 },
    { type: "sawtooth", gain: 0.3, det: -8 },
    { type: "triangle", gain: 0.42, det: 0 },
  ];
  const oscs = [];
  for (const s of specs) {
    const o = ctx.createOscillator();
    o.type = s.type;
    o.frequency.value = f0;
    o.detune.value = s.det;
    if (s.det !== 0) driftGain.connect(o.detune);
    const g = ctx.createGain();
    g.gain.value = s.gain;
    o.connect(g);
    g.connect(voiceGain);
    try {
      o.start();
    } catch (e) {
      /* noop */
    }
    oscs.push(o);
  }

  return { oscs, voiceGain, panner };
}

function buildGraph() {
  const ctx = state.ctx;

  // ---- Master chain: master → highpass (de-rumble) → soft compressor → out ----
  const master = ctx.createGain();
  master.gain.value = SILENCE;
  state.master = master;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 28;
  hp.Q.value = 0.7;

  const comp = ctx.createDynamicsCompressor();
  try {
    comp.threshold.value = -18;
    comp.knee.value = 24;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.4;
  } catch (e) {
    /* defaults are fine */
  }

  master.connect(hp);
  hp.connect(comp);
  comp.connect(ctx.destination);

  // ---- Reverb: synthesized convolution tail ----
  let convolver = null;
  try {
    convolver = ctx.createConvolver();
    convolver.buffer = makeImpulse(5.5, 3.2);
    const revReturn = ctx.createGain();
    revReturn.gain.value = 0.9;
    convolver.connect(revReturn);
    revReturn.connect(master);
  } catch (e) {
    convolver = null;
  }

  const reverbSend = ctx.createGain();
  reverbSend.gain.value = 0.34;
  if (convolver) reverbSend.connect(convolver);
  state.reverbSend = reverbSend;

  // ---- Subtle modulated feedback delay (mainly for the bells) ----
  let delayInput = null;
  try {
    const delay = ctx.createDelay(2.0);
    delay.delayTime.value = 0.55;
    const fb = ctx.createGain();
    fb.gain.value = 0.34;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.2;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = "lowpass";
    delayTone.frequency.value = 1800;
    delay.connect(delayTone);
    delayTone.connect(fb);
    fb.connect(delay); // feedback loop
    delayTone.connect(delayWet);
    delayWet.connect(master);
    connectLFO(delay.delayTime, 0.55, 0.018, 0.06); // slow chorus drift
    delayInput = ctx.createGain();
    delayInput.gain.value = 1.0;
    delayInput.connect(delay);
  } catch (e) {
    delayInput = null;
  }
  state.delayInput = delayInput;

  // ---- Pad bus → resonant lowpass (LFO sweep) → level (LFO tremolo) ----
  const padBus = ctx.createGain();
  padBus.gain.value = 1.0;

  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.Q.value = 5;
  // LFO 1 — slow resonant cutoff sweep, plus a faster shimmer layered on top.
  connectLFO(padFilter.frequency, 620, 0.05, 380);
  connectLFO(padFilter.frequency, null, 0.13, 120);

  const padLevel = ctx.createGain();
  // LFO 2 — slow amplitude breathing.
  connectLFO(padLevel.gain, 0.82, 0.07, 0.14);
  state.padLevel = padLevel;

  padBus.connect(padFilter);
  padFilter.connect(padLevel);

  const dry = ctx.createGain();
  dry.gain.value = 0.85;
  padLevel.connect(dry);
  dry.connect(master);
  padLevel.connect(reverbSend); // pad into reverb

  // ---- Build the pad voices ----
  const n = PROGRESSION[0].length;
  state.voices = [];
  for (let i = 0; i < n; i++) {
    state.voices.push(buildVoice(i, n, padBus));
  }
}

// ----------------------------------------------------------------------------
// Evolving behaviour: chord changes + bell shimmers
// ----------------------------------------------------------------------------

function applyChord(idx, ramp) {
  const ctx = state.ctx;
  if (!ctx) return;
  const chord = PROGRESSION[idx % PROGRESSION.length];
  const t = ctx.currentTime + 0.05;
  for (let i = 0; i < state.voices.length; i++) {
    const target = mtof(chord[i % chord.length]);
    const voice = state.voices[i];
    for (const o of voice.oscs) {
      rampTo(o.frequency, target, ramp, t);
    }
  }
}

function scheduleChords() {
  const dwell = 20000 + Math.random() * 20000; // 20–40s
  const id = setTimeout(() => {
    try {
      state.chordIndex = (state.chordIndex + 1) % PROGRESSION.length;
      applyChord(state.chordIndex, 9 + Math.random() * 4); // long, smooth voice-leading
    } catch (e) {
      /* noop */
    }
    scheduleChords();
  }, dwell);
  state.timers.push(id);
}

function scheduleBells() {
  const wait = 7000 + Math.random() * 13000; // 7–20s, sparse
  const id = setTimeout(() => {
    try {
      spawnBell();
    } catch (e) {
      /* noop */
    }
    scheduleBells();
  }, wait);
  state.timers.push(id);
}

// A single FM bell: sine carrier frequency-modulated by a sine, with an
// envelope on the FM depth (evolving timbre) and a long exponential ring-out.
function spawnBell() {
  const ctx = state.ctx;
  if (!ctx || !state.master) return;

  const t = ctx.currentTime + 0.02;
  const carrierFreq = mtof(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)]);
  const ratio = [1.41, 2.0, 2.76, 3.5][Math.floor(Math.random() * 4)];
  const decay = 4 + Math.random() * 5;

  const carrier = ctx.createOscillator();
  carrier.type = "sine";
  carrier.frequency.value = carrierFreq;

  const mod = ctx.createOscillator();
  mod.type = "sine";
  mod.frequency.value = carrierFreq * ratio;

  const modGain = ctx.createGain();
  const modDepth = carrierFreq * (1.2 + Math.random() * 1.8);
  modGain.gain.setValueAtTime(modDepth, t);
  modGain.gain.exponentialRampToValueAtTime(modDepth * 0.04 + 1, t + decay * 0.7);
  mod.connect(modGain);
  modGain.connect(carrier.frequency);

  const amp = ctx.createGain();
  const peak = 0.16 + Math.random() * 0.12;
  amp.gain.setValueAtTime(SILENCE, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(SILENCE, t + decay);
  carrier.connect(amp);

  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 6000;
  amp.connect(tone);

  let node = tone;
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.6 - 0.8;
    tone.connect(p);
    node = p;
  }

  // A little dry, lots of reverb + delay tail.
  const bellDry = ctx.createGain();
  bellDry.gain.value = 0.5;
  node.connect(bellDry);
  bellDry.connect(state.master);
  if (state.reverbSend) node.connect(state.reverbSend);
  if (state.delayInput) node.connect(state.delayInput);

  try {
    carrier.start(t);
    mod.start(t);
    const stopAt = t + decay + 0.3;
    carrier.stop(stopAt);
    mod.stop(stopAt);
  } catch (e) {
    /* noop */
  }

  // Tear down nodes once the bell has fully rung out.
  const cleanupId = setTimeout(() => {
    [carrier, mod, modGain, amp, tone, node, bellDry].forEach((nd) => {
      try {
        nd.disconnect();
      } catch (e) {
        /* noop */
      }
    });
  }, (decay + 1) * 1000);
  state.timers.push(cleanupId);
}

// ----------------------------------------------------------------------------
// Public API
// ----------------------------------------------------------------------------

export function startAudio() {
  try {
    const ctx = getCtx();
    if (!ctx) return;

    // Idempotent: if already running, just resume + unmute.
    if (state.started) {
      try {
        ctx.resume();
      } catch (e) {
        /* noop */
      }
      setMuted(false);
      return;
    }

    buildGraph();
    applyChord(0, 0.1); // settle initial voicing
    scheduleChords();
    scheduleBells();

    try {
      ctx.resume();
    } catch (e) {
      /* noop */
    }

    state.started = true;
    state.muted = false;

    // Begin quiet and fade in.
    const t = ctx.currentTime;
    state.master.gain.cancelScheduledValues(t);
    state.master.gain.setValueAtTime(SILENCE, t);
    state.master.gain.exponentialRampToValueAtTime(AMBIENT_LEVEL, t + FADE_IN);
  } catch (e) {
    /* never throw to the caller */
  }
}

export function setMuted(muted) {
  try {
    state.muted = !!muted;
    const ctx = state.ctx;
    if (!ctx || !state.master) return;
    if (!muted) {
      try {
        ctx.resume();
      } catch (e) {
        /* noop */
      }
    }
    rampTo(state.master.gain, muted ? SILENCE : AMBIENT_LEVEL, FADE_MUTE);
  } catch (e) {
    /* never throw to the caller */
  }
}

export function isStarted() {
  return state.started === true;
}
