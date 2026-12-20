// Tiny Web Audio synth. Silent unless the visitor switches sound on.
let ctx: AudioContext | null = null
let enabled = false

export function setSound(on: boolean) {
  enabled = on
  if (on && !ctx) {
    try { ctx = new (window.AudioContext || (window as any).webkitAudioContext)() } catch { ctx = null }
  }
  if (on) ctx?.resume()
}

function tone(freq: number, at: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.value = freq
  const t = ctx.currentTime + at
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t); o.stop(t + dur + 0.05)
}

export function tick() {
  if (!enabled || !ctx) return
  tone(1900 + Math.random() * 500, 0, 0.035, 0.018, 'triangle')
}

export function crack() {
  if (!enabled || !ctx) return
  tone(140, 0, 0.18, 0.12, 'triangle'); tone(90, 0.02, 0.25, 0.1)
}

/** A struck-crystal chime; richer and longer for the higher tiers. */
export function chime(level: 0 | 1 | 2 | 3) {
  if (!enabled || !ctx) return
  const chords = [
    [659.25, 987.77],
    [587.33, 880, 1174.66],
    [523.25, 783.99, 1046.5, 1567.98],
    [392, 587.33, 783.99, 1174.66, 1567.98, 2349.32],
  ][level]
  chords.forEach((f, i) => {
    tone(f, i * (level === 3 ? 0.16 : 0.07), 1.6 + level * 0.9, 0.05)
    tone(f * 2.01, i * (level === 3 ? 0.16 : 0.07), 0.9 + level * 0.4, 0.012)
  })
}

export function haptic(ms = 8) {
  try { navigator.vibrate?.(ms) } catch { /* ignore */ }
}
