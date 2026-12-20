import { useEffect, useRef } from 'react'
import { asset, SPRITE, type StoneKey } from './data'

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * A Blender-rendered stone as a 16-frame rocking loop. The stone precesses at a
 * fixed tilt; the frame index is the direction it leans. Idle, it turns slowly;
 * near a pointer it leans toward it, so facets flash the way they do in the hand.
 */
export function Stone({ k, className = '', live = true }: { k: StoneKey; className?: string; live?: boolean }) {
  const a = useRef<HTMLDivElement>(null)
  const b = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const N = SPRITE.frames
    let phase = 0, raf = 0, last = performance.now()
    let target: number | null = null, lastMove = 0
    const pos = (f: number) => `${(f % SPRITE.cols) * (100 / (SPRITE.cols - 1))}% ${Math.floor(f / SPRITE.cols) * (100 / (SPRITE.rows - 1))}%`
    const paint = () => {
      const f0 = Math.floor(phase) % N, f1 = (f0 + 1) % N
      if (a.current) a.current.style.backgroundPosition = pos(f0)
      if (b.current) { b.current.style.backgroundPosition = pos(f1); b.current.style.opacity = String(phase - Math.floor(phase)) }
    }
    paint()
    if (!live || reduceMotion()) return
    const onMove = (e: PointerEvent) => {
      const el = root.current; if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy)
      if (d > r.width * 1.5 || d < 6) return
      let ang = Math.atan2(dy, dx); if (ang < 0) ang += Math.PI * 2
      target = (ang / (Math.PI * 2)) * N; lastMove = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000; last = now
      if (target !== null && now - lastMove < 1600) {
        let d = target - phase
        d = ((d + N / 2) % N + N) % N - N / 2
        phase += d * Math.min(1, dt * 5)
      } else {
        phase += dt * (N / 11)
      }
      phase = ((phase % N) + N) % N
      paint()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove) }
  }, [k, live])

  const bg = { backgroundImage: `url(${asset(`${k}.webp`)})` }
  return (
    <div ref={root} className={`stone ${className}`} role="img" aria-label={`Studio render of the ${k} specimen`}>
      <div ref={a} className="stone-frame" style={bg} />
      <div ref={b} className="stone-frame" style={{ ...bg, opacity: 0 }} />
    </div>
  )
}

export function Thumb({ k, className = '' }: { k: StoneKey; className?: string }) {
  return <img className={`thumb ${className}`} src={asset(`${k}-thumb.webp`)} alt="" draggable={false} />
}

const SPECTRUM = ['#ff3b30', '#ff9500', '#ffe14d', '#42e07b', '#39c6ff', '#5a6bff', '#b266ff']

function rgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/**
 * Canvas caustics: the splash of refracted light a faceted stone throws onto the
 * surface around it. Streaks and crescents in the stone's body colour, with
 * spectral fringes when `spectral` is set.
 */
export function Caustics({ colors, power, mode = 'dark', spectral = 0, className = '' }:
  { colors: [string, string]; power: number; mode?: 'dark' | 'light'; spectral?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const live = useRef({ power, mode, spectral, colors })
  live.current = { power, mode, spectral, colors }

  useEffect(() => {
    const cv = ref.current!; const ctx = cv.getContext('2d')!
    let w = 0, h = 0, raf = 0, cur = 0
    const rnd = (() => { let s = 13; return () => ((s = (s * 16807) % 2147483647) / 2147483647) })()
    const streaks = Array.from({ length: 64 }, () => ({
      a: rnd() * Math.PI * 2, r0: 0.2 + rnd() * 0.22, len: 0.18 + rnd() * 0.55, wid: 0.006 + rnd() * 0.022,
      sp: 0.3 + rnd() * 1.1, ph: rnd() * 6.28, drift: (rnd() - 0.5) * 0.05, c: rnd(), amp: 0.25 + rnd() * 0.75,
    }))
    const arcs = Array.from({ length: 18 }, () => ({
      a: rnd() * Math.PI * 2, r: 0.28 + rnd() * 0.36, span: 0.08 + rnd() * 0.3, lw: 0.8 + rnd() * 2.6,
      sp: 0.2 + rnd() * 0.8, ph: rnd() * 6.28, c: rnd(), off: 0.05 + rnd() * 0.2,
    }))
    const ro = new ResizeObserver(() => {
      const r = cv.getBoundingClientRect(); const d = Math.min(1.5, window.devicePixelRatio || 1)
      w = cv.width = Math.max(2, Math.round(r.width * d)); h = cv.height = Math.max(2, Math.round(r.height * d))
    })
    ro.observe(cv)
    const still = reduceMotion()
    const draw = (now: number) => {
      const { power, mode, spectral, colors } = live.current
      cur += (power - cur) * 0.045
      const t = still ? 3 : now / 1000
      ctx.clearRect(0, 0, w, h)
      if (cur > 0.004) {
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2
        const light = mode === 'light'
        ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
        const pick = (c: number) => (c < spectral ? SPECTRUM[Math.floor((c / Math.max(spectral, 0.001)) * SPECTRUM.length) % SPECTRUM.length] : c < 0.72 ? colors[0] : colors[1])
        // body glow
        const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 0.8)
        g.addColorStop(0, rgba(colors[0], (light ? 0.34 : 0.3) * cur)); g.addColorStop(1, rgba(colors[0], 0))
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h)
        for (const s of streaks) {
          const fl = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph)
          const al = cur * s.amp * fl * fl * (light ? 0.5 : 0.62)
          if (al < 0.01) continue
          const ang = s.a + s.drift * t
          const r0 = R * s.r0, r1 = r0 + R * s.len * (0.6 + 0.4 * cur)
          const c = Math.cos(ang), sn = Math.sin(ang)
          const x0 = cx + c * r0, y0 = cy + sn * r0, x1 = cx + c * r1, y1 = cy + sn * r1
          const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ww = R * s.wid * 2
          const gr = ctx.createLinearGradient(x0, y0, x1, y1)
          const col = pick(s.c)
          gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.22, rgba(col, al)); gr.addColorStop(1, rgba(col, 0))
          ctx.fillStyle = gr
          ctx.beginPath(); ctx.moveTo(x0, y0)
          ctx.quadraticCurveTo(mx - sn * ww, my + c * ww, x1, y1)
          ctx.quadraticCurveTo(mx + sn * ww, my - c * ww, x0, y0)
          ctx.fill()
        }
        ctx.lineCap = 'round'
        for (const a of arcs) {
          const fl = 0.5 + 0.5 * Math.sin(t * a.sp + a.ph)
          const al = cur * fl * fl * (light ? 0.55 : 0.7)
          if (al < 0.02) continue
          const ox = cx + Math.cos(a.a) * R * a.off, oy = cy + Math.sin(a.a) * R * a.off
          ctx.strokeStyle = rgba(light ? pick(a.c) : a.c > 0.8 ? '#ffffff' : pick(a.c), al)
          ctx.lineWidth = a.lw * (w / 600)
          ctx.beginPath(); ctx.arc(ox, oy, R * a.r, a.a - a.span + Math.sin(t * 0.2 + a.ph) * 0.1, a.a + a.span); ctx.stroke()
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [])

  return <canvas ref={ref} className={`caustics ${mode} ${className}`} aria-hidden="true" />
}

export { SPECTRUM, rgba }
