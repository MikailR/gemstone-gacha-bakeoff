// Small Web Audio synth: paper tear ticks, an opening breath, and a glass chime.
// Everything is optional — the ritual reads fully with sound off.
let ctx: AudioContext | null = null
let enabled = true
export const setSound = (on: boolean) => { enabled = on }

function ac(): AudioContext | null {
  if (!enabled) return null
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as never as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}

function noise(c: AudioContext, dur: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource(); src.buffer = buf
  return src
}

export function tearTick(p: number) {
  const c = ac(); if (!c) return
  const t = c.currentTime
  const n = noise(c, 0.07)
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400 + p * 2600 + Math.random() * 900; f.Q.value = 1.1
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065)
  n.connect(f).connect(g).connect(c.destination); n.start(t)
  try { navigator.vibrate?.(4) } catch { /* ignore */ }
}

export function openBreath() {
  const c = ac(); if (!c) return
  const t = c.currentTime
  const n = noise(c, 1.2)
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(180, t + 1.1)
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15)
  n.connect(f).connect(g).connect(c.destination); n.start(t)
  try { navigator.vibrate?.([18, 40, 10]) } catch { /* ignore */ }
}

function bell(c: AudioContext, freq: number, at: number, vol: number, dur: number) {
  ;[1, 2.76, 5.4].forEach((m, i) => {
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = freq * m
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol / (1 + i * 2.4), at + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur / (1 + i * 0.7))
    o.connect(g).connect(c.destination); o.start(at); o.stop(at + dur + 0.1)
  })
}

export function chime(tier: 'collector' | 'fine' | 'exceptional' | 'museum') {
  const c = ac(); if (!c) return
  const t = c.currentTime + 0.02
  const sets: Record<string, number[]> = {
    collector: [880],
    fine: [784, 1174.7],
    exceptional: [659.3, 987.8, 1318.5],
    museum: [523.3, 784, 1046.5, 1568, 2093],
  }
  sets[tier].forEach((f, i) => bell(c, f, t + i * (tier === 'museum' ? 0.22 : 0.11), 0.09, tier === 'museum' ? 4.5 : 2.4))
  try { navigator.vibrate?.(tier === 'museum' ? [30, 60, 30, 60, 80] : 14) } catch { /* ignore */ }
}

export function lowHum(dur: number) {
  const c = ac(); if (!c) return
  const t = c.currentTime
  const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(55, t); o.frequency.linearRampToValueAtTime(82, t + dur)
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05)
}
