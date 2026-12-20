import { useEffect, useRef } from 'react'

interface Props {
  /** "r,g,b" */
  hue: string
  /** 0..1 */
  intensity: number
  motes?: boolean
  className?: string
}

/** Slow optical light-play: refracted ray fans and (optionally) dust motes, drawn additively. */
export default function Caustics({ hue, intensity, motes = false, className = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const target = useRef({ rgb: hue.split(',').map(Number), k: intensity, motes })
  target.current = { rgb: hue.split(',').map(Number), k: intensity, motes }

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, w = 0, h = 0
    const cur = { rgb: [...target.current.rgb], k: 0, m: 0 }
    const rays = Array.from({ length: 16 }, (_, i) => ({
      a: (i / 16) * Math.PI * 2 + Math.sin(i * 12.9) * 0.3,
      w: 0.03 + (Math.sin(i * 7.3) * 0.5 + 0.5) * 0.09,
      s: (i % 2 ? 1 : -1) * (0.02 + (Math.cos(i * 3.1) * 0.5 + 0.5) * 0.05),
      l: 0.55 + (Math.sin(i * 5.7) * 0.5 + 0.5) * 0.45,
      white: i % 4 === 0,
    }))
    const dust = Array.from({ length: 46 }, (_, i) => ({
      x: (Math.sin(i * 91.7) * 0.5 + 0.5), y: (Math.cos(i * 37.3) * 0.5 + 0.5),
      r: 0.6 + (Math.sin(i * 11.1) * 0.5 + 0.5) * 1.4, p: i * 1.7, v: 0.006 + (i % 5) * 0.003,
    }))
    const resize = () => {
      const r = cv.getBoundingClientRect()
      w = cv.width = Math.max(2, Math.round(r.width * 0.5))
      h = cv.height = Math.max(2, Math.round(r.height * 0.5))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    const t0 = performance.now()
    const frame = (now: number) => {
      const t = (now - t0) / 1000
      const tg = target.current
      for (let i = 0; i < 3; i++) cur.rgb[i] += (tg.rgb[i] - cur.rgb[i]) * 0.045
      cur.k += (tg.k - cur.k) * 0.05
      cur.m += ((tg.motes ? 1 : 0) - cur.m) * 0.03
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      if (cur.k > 0.004) {
        ctx.globalCompositeOperation = 'lighter'
        const cx = w / 2, cy = h * 0.5, R = Math.hypot(w, h) * 0.62
        const [r, g, b] = cur.rgb.map(Math.round)
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55)
        core.addColorStop(0, `rgba(${r},${g},${b},${0.34 * cur.k})`)
        core.addColorStop(0.45, `rgba(${r},${g},${b},${0.1 * cur.k})`)
        core.addColorStop(1, `rgba(${r},${g},${b},0)`)
        ctx.fillStyle = core
        ctx.fillRect(0, 0, w, h)
        for (const ray of rays) {
          const a = ray.a + t * ray.s
          const len = R * ray.l * (0.9 + 0.1 * Math.sin(t * 0.6 + ray.a * 3))
          const breathe = 0.55 + 0.45 * Math.sin(t * 0.45 + ray.a * 5)
          const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, len)
          const c = ray.white ? '255,246,228' : `${r},${g},${b}`
          gr.addColorStop(0, `rgba(${c},${0.26 * cur.k * breathe})`)
          gr.addColorStop(0.5, `rgba(${c},${0.08 * cur.k * breathe})`)
          gr.addColorStop(1, `rgba(${c},0)`)
          ctx.fillStyle = gr
          ctx.beginPath()
          ctx.moveTo(cx, cy)
          ctx.lineTo(cx + Math.cos(a - ray.w) * len, cy + Math.sin(a - ray.w) * len)
          ctx.lineTo(cx + Math.cos(a + ray.w) * len, cy + Math.sin(a + ray.w) * len)
          ctx.closePath()
          ctx.fill()
        }
        if (cur.m > 0.02) {
          for (const d of dust) {
            const y = ((d.y - t * d.v) % 1 + 1) % 1
            const x = d.x + Math.sin(t * 0.3 + d.p) * 0.015
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + d.p))
            ctx.fillStyle = `rgba(255,240,214,${0.5 * tw * cur.m * cur.k})`
            ctx.beginPath()
            ctx.arc(x * w, y * h, d.r, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      if (!reduce) raf = requestAnimationFrame(frame)
    }
    if (reduce) {
      cur.k = target.current.k
      frame(t0 + 4000)
      const iv = window.setInterval(() => { cur.k = target.current.k; cur.rgb = [...target.current.rgb]; frame(t0 + 4000) }, 400)
      return () => { clearInterval(iv); ro.disconnect() }
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [])

  return <canvas ref={ref} className={`caustics ${className}`} aria-hidden="true" />
}
