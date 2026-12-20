// Tiny Web Audio synth: mechanical ticks, a paper tear, a bolt and a soft bell.
// Everything is triggered by user gestures and can be muted from the nav.
let ctx: AudioContext | null = null;
let enabled = true;
export const setSound = (on: boolean) => { enabled = on; };

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function noise(c: AudioContext, dur: number) {
  const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

export function tick(pitch = 1) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const n = noise(c, 0.03), f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'bandpass'; f.frequency.value = 3200 * pitch; f.Q.value = 6;
  g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  n.connect(f).connect(g).connect(c.destination); n.start(t);
}

export function tear(amount = 1) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const n = noise(c, 0.09), f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'highpass'; f.frequency.value = 1800 + Math.random() * 1600;
  g.gain.setValueAtTime(0.07 * amount, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  n.connect(f).connect(g).connect(c.destination); n.start(t);
}

export function clack() {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.26);
  tick(0.5);
}

export function swell(dur = 2.2) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const n = noise(c, dur), f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'lowpass'; f.frequency.setValueAtTime(120, t); f.frequency.exponentialRampToValueAtTime(900, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(c.destination); n.start(t);
}

/** A struck-crystal bell. Higher tiers add partials and a longer tail. */
export function chime(level: 0 | 1 | 2 | 3) {
  const c = ac(); if (!c) return;
  const t = c.currentTime;
  const root = [523.25, 587.33, 659.25, 392][level];
  const partials = [[1, 0.22], [2.01, 0.1], [3.02, 0.05], [1.5, level >= 1 ? 0.09 : 0], [2.52, level >= 2 ? 0.07 : 0], [4.03, level >= 3 ? 0.05 : 0], [0.5, level >= 3 ? 0.12 : 0]];
  const tail = 1.6 + level * 1.1;
  partials.forEach(([m, a], i) => {
    if (!a) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = root * m;
    const st = t + (level === 3 ? i * 0.07 : i * 0.012);
    g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(a, st + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, st + tail / (0.6 + i * 0.25));
    o.connect(g).connect(c.destination); o.start(st); o.stop(st + tail + 0.2);
  });
}

export const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
