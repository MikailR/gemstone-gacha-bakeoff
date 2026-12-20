import { useEffect, useRef } from 'react'
import { gemSheet, type GemKey } from '../data'

const COLS = 4, ROWS = 3, FRAMES = 12

interface Props {
  gem: GemKey
  className?: string
  /** rock the stone with the pointer */
  interactive?: boolean
  label?: string
  filter?: string
}

/**
 * A Blender-rendered rocking sequence (12 frames, ±20°) packed in a 4×3 sheet.
 * Idle: the stone rocks slowly under the lights. Pointer / touch: the visitor rocks it.
 */
export default function StoneSprite({ gem, className = '', interactive = true, label, filter }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const st = useRef({ pos: 5.5, target: 5.5, last: 0 })

  useEffect(() => {
    const el = ref.current!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, shown = -1
    const loop = (now: number) => {
      const s = st.current
      if (now - s.last > 1400 && !reduce) s.target = 5.5 + 5.5 * Math.sin(now / 1700)
      s.pos += (s.target - s.pos) * 0.12
      const f = Math.max(0, Math.min(FRAMES - 1, Math.round(s.pos)))
      if (f !== shown) {
        shown = f
        el.style.backgroundPosition = `${((f % COLS) / (COLS - 1)) * 100}% ${(Math.floor(f / COLS) / (ROWS - 1)) * 100}%`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onMove = (e: React.PointerEvent) => {
    if (!interactive) return
    const r = ref.current!.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))
    st.current.target = x * (FRAMES - 1)
    st.current.last = performance.now()
  }

  return (
    <div
      ref={ref}
      className={`sprite ${className}`}
      role="img"
      aria-label={label ?? 'Rendered gemstone'}
      onPointerMove={onMove}
      onPointerDown={onMove}
      style={{
        backgroundImage: `url(${gemSheet(gem)})`,
        backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
        filter,
      }}
    />
  )
}
