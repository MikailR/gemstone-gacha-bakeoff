import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BUYBACK_RATE, PACK_PRICE, STONES, TIERS, buildDeck, plateNo, tierOf, usd, type Plate } from './data'
import { drawPlate, sealedCount, useStore, type DemoMode } from './store'
import { Caustics, SPECTRUM, Stone, rgba } from './optics'
import { chime, lowHum, openBreath, tearTick } from './audio'
import { Actions, Dossier } from './Dossier'

type Phase = 'sealed' | 'opening' | 'beam' | 'revealed'

// One shared ragged line: it clips both folio halves and steers the blade of light.
const JAG = (() => {
  let s = 41; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: 49 }, (_, i) => (i === 0 || i === 48 ? 0 : (r() - 0.5) * 0.02))
})()
const jagAt = (u: number) => {
  const x = Math.min(47.999, Math.max(0, u * 48)); const i = Math.floor(x); const f = x - i
  return JAG[i] * (1 - f) + JAG[i + 1] * f
}
const clipLeft = `polygon(0 0, ${JAG.map((j, i) => `${(50 + j * 100).toFixed(2)}% ${((i / 48) * 100).toFixed(2)}%`).join(', ')}, 0 100%)`
const clipRight = `polygon(100% 0, ${JAG.map((j, i) => `${(50 + j * 100).toFixed(2)}% ${((i / 48) * 100).toFixed(2)}%`).join(', ')}, 100% 100%)`

export function FolioFace({ folio }: { folio: number | null }) {
  return (
    <div className="ff"><div className="ff-in">
      <div className="ff-top"><span>Table &amp; Culet</span><span>Monograph Nº 07</span></div>
      <div className="ff-title"><em>The</em><br />Darkroom<br />Series</div>
      <div className="ff-rule" />
      <div className="ff-mid"><span>Folio</span><b>{folio ? plateNo(folio) : '—'}</b><span>of 100</span></div>
      <div className="ff-bottom"><span>One certified coloured stone</span><span>Sealed in Geneva · Sample</span></div>
    </div></div>
  )
}

const DEMOS: { id: DemoMode; label: string }[] = [
  { id: 'odds', label: 'Deck odds' },
  { id: 'collector', label: 'Standard' },
  { id: 'exceptional', label: 'Exceptional' },
  { id: 'museum', label: 'Grail' },
]

export function DemoSwitch({ compact = false }: { compact?: boolean }) {
  const { state, dispatch } = useStore()
  return (
    <div className={`demo ${compact ? 'compact' : ''}`} role="group" aria-label="Reviewer preview: choose the next pull">
      <span className="demo-label">Reviewer preview · next pull</span>
      <div className="demo-chips">
        {DEMOS.map(d => (
          <button key={d.id} type="button" className={state.demo === d.id ? 'on' : ''} aria-pressed={state.demo === d.id}
            onClick={() => dispatch({ type: 'demo', mode: d.id })}>{d.label}</button>
        ))}
      </div>
    </div>
  )
}

const BEAM_MS = { collector: 1700, fine: 2100, exceptional: 2900, museum: 4600 } as const

export function Ritual({ go }: { go: (v: 'collection' | 'series') => void }) {
  const { state, dispatch } = useStore()
  const [phase, setPhase] = useState<Phase>('sealed')
  const [plate, setPlate] = useState<Plate | null>(null)
  const [hint, setHint] = useState(true)
  const stateRef = useRef(state); stateRef.current = state
  const phaseRef = useRef(phase); phaseRef.current = phase

  const theatre = useRef<HTMLDivElement>(null)
  const folio = useRef<HTMLDivElement>(null)
  const blade = useRef<HTMLCanvasElement>(null)
  const rays = useRef<HTMLCanvasElement>(null)
  const p = useRef(0)            // tear progress 0..1
  const openT = useRef(0)        // opening progress 0..1
  const drag = useRef<{ y: number; id: number } | null>(null)
  const lastTick = useRef(0)
  const timers = useRef<number[]>([])
  const auto = useRef(0)

  const folioNo = useMemo(() => {
    if (state.folio) return state.folio
    const sealed = state.deck.filter(d => d.status === 'sealed')
    return sealed.length ? sealed[(state.seed * 13 + sealed.length * 7) % sealed.length].folio : 1
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.folio, phase === 'sealed'])

  const broke = state.credit < PACK_PRICE
  const live = plate ? state.deck.find(d => d.id === plate.id) ?? plate : null
  const stone = live ? STONES[live.stone] : null
  const tier = live ? tierOf(live.tier) : null
  const isMuseum = live?.tier === 'museum'

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => () => { clearTimers(); cancelAnimationFrame(auto.current) }, [])

  const complete = useCallback(() => {
    if (phaseRef.current !== 'sealed') return
    const s = stateRef.current
    let pl = drawPlate({ ...s, folio: s.folio ?? folioNo })
    if (!pl) {
      // Previewed tier exhausted: re-seal the unowned deck (demo convenience) and draw from it.
      const ownedIds = new Set(s.deck.filter(d => d.pulledAt).map(d => d.id))
      const next = buildDeck(s.seed + 1).filter(d => !ownedIds.has(d.id))
      pl = next.find(d => (s.demo === 'odds' ? true : d.tier === s.demo)) ?? next[0]
      dispatch({ type: 'reshuffle' })
    }
    p.current = 1
    dispatch({ type: 'pull', id: pl.id })
    setPlate(pl); setPhase('opening'); openBreath()
    const beam = BEAM_MS[pl.tier]
    if (pl.tier === 'museum') timers.current.push(window.setTimeout(() => lowHum(beam / 1000 + 0.4), 700))
    timers.current.push(window.setTimeout(() => setPhase('beam'), 950))
    timers.current.push(window.setTimeout(() => { setPhase('revealed'); chime(pl!.tier) }, 950 + beam))
  }, [dispatch, folioNo])

  // --- the tear gesture -------------------------------------------------
  const advance = (dp: number) => {
    if (phaseRef.current !== 'sealed') return
    p.current = Math.min(1, p.current + dp)
    if (p.current - lastTick.current > 0.045) { lastTick.current = p.current; tearTick(p.current) }
    if (p.current >= 1) complete()
  }
  const onDown = (e: React.PointerEvent) => {
    if (phase !== 'sealed' || broke) return
    cancelAnimationFrame(auto.current)
    drag.current = { y: e.clientY, id: e.pointerId }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setHint(false)
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return
    const h = folio.current?.getBoundingClientRect().height ?? 400
    const dy = e.clientY - d.y; d.y = e.clientY
    if (dy > 0) advance(dy / (h * 0.9))
  }
  const onUp = () => {
    drag.current = null
    if (phaseRef.current === 'sealed' && p.current > 0.7) autoTear(380)
  }
  const autoTear = (ms = 1500) => {
    if (phaseRef.current !== 'sealed' || broke) return
    setHint(false)
    const from = p.current, t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      const target = from + (1 - from) * e
      advance(target - p.current)
      if (k < 1 && phaseRef.current === 'sealed') auto.current = requestAnimationFrame(step)
    }
    auto.current = requestAnimationFrame(step)
  }

  // --- light: the blade through the tear, and the spectrum it throws -----
  useEffect(() => {
    if (phase !== 'sealed' && phase !== 'opening') return
    const bc = blade.current!, rc = rays.current!, th = theatre.current!
    const bx = bc.getContext('2d')!, rx = rc.getContext('2d')!
    let raf = 0, W = 0, H = 0, d = 1
    const size = () => {
      const r = th.getBoundingClientRect(); d = Math.min(2, window.devicePixelRatio || 1)
      W = r.width; H = r.height
      bc.width = W * d; bc.height = H * d; rc.width = Math.round(W / 2); rc.height = Math.round(H / 2)
    }
    size(); const ro = new ResizeObserver(size); ro.observe(th)
    let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const fans = Array.from({ length: 30 }, (_, i) => ({ u: rnd(), side: i % 2 ? 1 : -1, ang: (rnd() - 0.35) * 1.1, len: 0.6 + rnd() * 1.1, wid: 0.02 + rnd() * 0.05, ph: rnd() * 6.28, sp: 1 + rnd() * 3, c: rnd() }))
    const t0 = performance.now()
    const draw = (now: number) => {
      const fo = folio.current
      const t = (now - t0) / 1000
      if (phaseRef.current === 'opening') openT.current = Math.min(1, openT.current + 0.035)
      const pr = p.current, op = openT.current
      bx.setTransform(d, 0, 0, d, 0, 0); bx.clearRect(0, 0, W, H)
      rx.setTransform(0.5, 0, 0, 0.5, 0, 0); rx.clearRect(0, 0, W, H)
      if (fo) {
        fo.style.setProperty('--p', String(pr))
        if (pr > 0.002) {
          const tr = th.getBoundingClientRect(), fr = fo.getBoundingClientRect()
          const fx = fr.left - tr.left, fy = fr.top - tr.top, fw = fr.width, fh = fr.height
          const cx = fx + fw / 2, len = fh * pr
          const w0 = fw * (0.012 + 0.05 * pr) * (1 + op * 14)
          const hw = (y: number) => w0 * Math.pow(Math.max(0, 1 - y / (len + 0.001)), 0.62) * (1 + 0.05 * Math.sin(y * 0.19 + t * 9))
          // blade
          bx.save()
          bx.shadowColor = 'rgba(255,244,225,0.95)'; bx.shadowBlur = 26 + 30 * pr
          bx.fillStyle = '#fffdf8'
          for (let pass = 0; pass < 2; pass++) {
            bx.beginPath()
            const steps = Math.max(4, Math.floor(len / 5))
            for (let i = 0; i <= steps; i++) { const y = (i / steps) * len; const x = cx + jagAt(y / fh) * fw - hw(y); i ? bx.lineTo(x, fy + y) : bx.moveTo(x, fy + y - 1) }
            for (let i = steps; i >= 0; i--) { const y = (i / steps) * len; bx.lineTo(cx + jagAt(y / fh) * fw + hw(y), fy + y) }
            bx.closePath(); bx.fill()
          }
          bx.restore()
          // chromatic fringes hugging the blade
          bx.globalCompositeOperation = 'lighter'
          ;[['#ff5a3c', -1], ['#4a7dff', 1]].forEach(([col, side]) => {
            bx.strokeStyle = rgba(col as string, 0.55); bx.lineWidth = 1.4
            bx.beginPath()
            for (let y = 0; y <= len; y += 5) { const x = cx + jagAt(y / fh) * fw + (side as number) * (hw(y) + 1.6); y ? bx.lineTo(x, fy + y) : bx.moveTo(x, fy + y) }
            bx.stroke()
          })
          bx.globalCompositeOperation = 'source-over'
          // spectrum fans
          rx.globalCompositeOperation = 'lighter'
          const glow = rx.createRadialGradient(cx, fy + len * 0.45, 0, cx, fy + len * 0.45, fw * (0.5 + pr * 0.9))
          glow.addColorStop(0, `rgba(255,246,230,${0.42 * pr + op * 0.4})`); glow.addColorStop(1, 'rgba(255,246,230,0)')
          rx.fillStyle = glow; rx.fillRect(0, 0, W, H)
          for (const f of fans) {
            if (f.u > pr) continue
            const oy = fy + f.u * fh * 0.96, ox = cx + jagAt(f.u) * fw
            const fl = 0.55 + 0.45 * Math.sin(t * f.sp + f.ph)
            const a = f.ang + Math.sin(t * 0.7 + f.ph) * 0.05
            const L = fw * f.len * (0.5 + pr * 0.9) * (1 + op)
            const dx = Math.cos(a) * f.side, dy = Math.sin(a)
            const ex = ox + dx * L, ey = oy + dy * L
            const nx = -dy * L * f.wid, ny = dx * L * f.wid
            const col = SPECTRUM[Math.floor(((a + 0.4) / 1.1) * SPECTRUM.length + f.c * 2) % SPECTRUM.length] ?? SPECTRUM[0]
            const g = rx.createLinearGradient(ox, oy, ex, ey)
            const al = Math.min(1, (pr - f.u) * 6) * fl * 0.5
            g.addColorStop(0, rgba('#ffffff', al)); g.addColorStop(0.16, rgba(col, al)); g.addColorStop(1, rgba(col, 0))
            rx.fillStyle = g
            rx.beginPath(); rx.moveTo(ox, oy); rx.lineTo(ex + nx, ey + ny); rx.lineTo(ex - nx, ey - ny); rx.closePath(); rx.fill()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bc.width, bc.height); rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, rc.width, rc.height) }
  }, [phase])

  // keyboard: hold space / enter to tear
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'sealed') return
      const el = document.activeElement
      if (el && ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(el.tagName)) return
      if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); setHint(false); if (stateRef.current.credit >= PACK_PRICE) advance(0.035) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const again = () => {
    clearTimers(); p.current = 0; openT.current = 0; lastTick.current = 0
    setPlate(null); setPhase('sealed'); setHint(true)
    theatre.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  const power = phase === 'revealed' ? 1 : phase === 'beam' ? (isMuseum ? 0 : 0.5) : 0

  return (
    <div className="ritual" data-phase={phase} data-tier={live?.tier ?? 'none'}>
      <section ref={theatre} className={`theatre ${phase === 'revealed' && isMuseum ? 'is-gallery' : ''}`}>
        <div className="gallery-wash" aria-hidden="true" />
        <header className="th-top">
          <span>Monograph Nº 07</span>
          <span className="th-top-mid">{phase === 'sealed' ? `Folio ${plateNo(folioNo)}` : live ? `Plate ${plateNo(live.id)} / 100` : ''}</span>
          <span>{sealedCount(state)} of 100 sealed</span>
        </header>

        <div className="th-stage">
          {(phase === 'sealed' || phase === 'opening') && (
            <div ref={folio} className={`folio ${phase === 'opening' ? 'open' : ''} ${broke ? 'locked' : ''}`}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
              role="button" tabIndex={0} aria-label="Sealed folio. Drag down the perforation, or press Space repeatedly, to tear it open.">
              <div className="folio-half l" style={{ clipPath: clipLeft }}><FolioFace folio={folioNo} /></div>
              <div className="folio-half r" style={{ clipPath: clipRight }}><FolioFace folio={folioNo} /></div>
              <div className="folio-perf" aria-hidden="true" />
              <div className={`folio-tab ${hint ? 'hint' : ''}`} aria-hidden="true"><span>Tear</span><i /></div>
            </div>
          )}

          {(phase === 'beam' || phase === 'revealed') && live && stone && (
            <div className="specimen">
              <Caustics colors={stone.hue} power={power} mode={phase === 'revealed' && isMuseum ? 'light' : 'dark'}
                spectral={live.tier === 'museum' ? 0.5 : live.tier === 'exceptional' ? 0.28 : live.tier === 'fine' ? 0.12 : 0.04} />
              <div className="beam" aria-hidden="true" />
              <div className="spectral-sweep" aria-hidden="true" />
              <div className="stone-seat">
                <div className="stone-shadow" style={{ background: `radial-gradient(closest-side, ${rgba(stone.hue[0], 0.55)}, transparent)` }} />
                <Stone k={live.stone} />
              </div>
            </div>
          )}
          <canvas ref={rays} className="rays" aria-hidden="true" />
          <canvas ref={blade} className="blade" aria-hidden="true" />
        </div>

        <footer className="th-bottom">
          {phase === 'sealed' && (
            <div className="th-sealed">
              {broke ? (
                <button type="button" className="btn solid" onClick={() => dispatch({ type: 'credit' })}>Add $25,000 sample credit</button>
              ) : (
                <button type="button" className="tear-cue" onClick={() => autoTear()}>
                  <b>Drag the red tab down to tear</b>
                  <span>or tap here and it tears itself · {usd(PACK_PRICE)} sample</span>
                </button>
              )}
              <DemoSwitch compact />
            </div>
          )}
          {phase === 'opening' && <p className="th-line">Exposing the plate</p>}
          {phase === 'beam' && live && stone && (
            <div className="th-develop">
              {isMuseum ? (
                <><p className="th-line hold">Hold still.</p><p className="th-line late">Something in this folio bends the whole spectrum.</p></>
              ) : (
                <><p className="th-line">Developing</p><p className="th-line late">A first colour: <em>{stone.word.toLowerCase()}</em></p></>
              )}
            </div>
          )}
          {phase === 'revealed' && live && stone && tier && (
            <div className="reveal">
              <p className="rv-tier">Tier <i>{tier.numeral}</i> · {tier.name}{isMuseum ? ' · 1 of 1' : ''}</p>
              <h1 className="rv-name">{stone.name}</h1>
              <p className="rv-spec">{live.carat.toFixed(2)} ct · {stone.treatmentShort} · {stone.origin.split(',')[0]}</p>
              <p className="rv-value"><b>{usd(live.appraised)}</b><span>appraised · illustrative sample</span></p>
              <a className="rv-more" href="#dossier" onClick={e => { e.preventDefault(); document.getElementById('dossier')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>Dossier &amp; decisions</a>
            </div>
          )}
        </footer>
        <div className="flash" aria-hidden="true" />
      </section>

      <aside className="panel" id="dossier">
        {phase !== 'revealed' || !live ? (
          <div className="brief">
            <p className="eyebrow">The Darkroom · Folio {plateNo(folioNo)}</p>
            <h2>Tear the seal and let the light in.</h2>
            <ol className="steps">
              <li><i>01</i><span>Drag the red tab down the perforation. The folio tears as far as you pull it.</span></li>
              <li><i>02</i><span>A single beam finds the stone. Its colour reaches the table before it does.</span></li>
              <li><i>03</i><span>Keep it vaulted, ship it insured, or sell it back at {Math.round(BUYBACK_RATE * 100)}% of appraisal.</span></li>
            </ol>
            <table className="odds">
              <caption>What is still sealed <span className="sample">sample data</span></caption>
              <tbody>
                {TIERS.map(t => {
                  const left = state.deck.filter(d => d.tier === t.id && d.status === 'sealed').length
                  return (
                    <tr key={t.id}>
                      <th scope="row"><i>{t.numeral}</i>{t.name}</th>
                      <td>{left} of {t.count}</td>
                      <td>~{usd(t.appraised)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <DemoSwitch />
            <p className="fine">Tearing debits {usd(PACK_PRICE)} of sample credit. This is a prototype: no money moves and no stone changes hands.</p>
          </div>
        ) : (
          <div className="after">
            <Dossier plate={live} />
            <Actions plate={live} onVault={() => go('collection')} />
            <div className="again">
              <DemoSwitch />
              <button type="button" className="btn ghost wide" onClick={again}>Rip another folio · {usd(PACK_PRICE)}</button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
