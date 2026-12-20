import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Gavel, Send, Truck, Vault as VaultIcon, Volume2, VolumeX } from 'lucide-react'
import {
  FLOOR_RATE, LOT_PRICE, MY_PADDLE, OUTCOME_LABEL, SERIES_SIZE, TIERS, TIER_ORDER, pct, usd,
  type Stone, type TierId,
} from '../data'
import { chooseStone, useStore } from '../store'
import { useUI } from '../ui'
import { chime, crack, haptic, setSound, tick } from '../audio'
import Caustics from '../components/Caustics'
import StoneSprite from '../components/StoneSprite'
import { Dossier, Monogram, Sample, TierMark } from '../components/bits'

type Phase = 'select' | 'sealed' | 'opening' | 'revealed'
type Beat = 'idle' | 'part' | 'hush' | 'hue' | 'rise' | 'done'

/** Reveal choreography, in ms from the moment the seal breaks. Higher tiers get a longer held breath. */
const SCORE: Record<TierId, { hush?: number; hue: number; rise: number; done: number }> = {
  collector: { hue: 750, rise: 1550, done: 2900 },
  fine: { hue: 850, rise: 2000, done: 3600 },
  exceptional: { hush: 750, hue: 2100, rise: 3500, done: 5400 },
  museum: { hush: 750, hue: 3500, rise: 5400, done: 8000 },
}
const WHITE = '255,244,222'

export default function Room() {
  const { state, dispatch, stats } = useStore()
  const { open, go, toast } = useUI()
  const [phase, setPhase] = useState<Phase>('select')
  const [beat, setBeat] = useState<Beat>('idle')
  const [stone, setStone] = useState<Stone | null>(null)
  const [draw, setDraw] = useState(0)
  const [p, setP] = useState(0)
  const [force, setForce] = useState<TierId | null>(null)
  const [sound, setSnd] = useState(false)
  const [daylight, setDaylight] = useState(true)
  const gapRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ on: false, lastTick: 0 })
  const timers = useRef<number[]>([])
  const pRef = useRef(0)
  const openedAt = useRef(0)

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const reset = useCallback(() => {
    clearTimers(); setPhase('select'); setBeat('idle'); setStone(null); setP(0); pRef.current = 0; setDaylight(true)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    window.addEventListener('vauclair:again', reset)
    return () => { window.removeEventListener('vauclair:again', reset); clearTimers(); document.body.classList.remove('hush') }
  }, [reset])
  useEffect(() => {
    document.body.classList.toggle('hush', beat === 'hush')
  }, [beat])

  const record = stone ? state.records.find(r => r.stoneId === stone.id) : undefined
  const forceUnavailable = force !== null && stats.remainingByTier[force] === 0

  const take = () => {
    const s = chooseStone(stats.remaining, force)
    if (!s) return
    setDraw(stats.nextDraw)
    dispatch({ type: 'draw', stoneId: s.id })
    setStone(s); setP(0); pRef.current = 0; setPhase('sealed'); setBeat('idle')
    window.scrollTo({ top: 0 })
  }

  const breakSeal = useCallback((s: Stone) => {
    openedAt.current = performance.now(); setPhase('opening'); setBeat('part'); crack(); haptic(30)
    const sc = SCORE[s.tier]
    const level = ({ collector: 0, fine: 1, exceptional: 2, museum: 3 } as const)[s.tier]
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    if (sc.hush) at(sc.hush, () => setBeat('hush'))
    at(sc.hue, () => setBeat('hue'))
    at(sc.rise, () => { setBeat('rise'); chime(level); haptic(level > 1 ? 60 : 20) })
    at(sc.done, () => { setBeat('done'); setPhase('revealed') })
  }, [])

  const advance = useCallback((np: number) => {
    if (!stone || phase !== 'sealed') return
    const v = Math.max(pRef.current, Math.min(1, np))
    if (v - drag.current.lastTick > 0.055) { drag.current.lastTick = v; tick(); haptic(6) }
    pRef.current = v; setP(v)
    if (v >= 0.965) { pRef.current = 1; setP(1); drag.current.on = false; breakSeal(stone) }
  }, [stone, phase, breakSeal])

  const toP = (clientX: number) => {
    const r = gapRef.current!.getBoundingClientRect()
    return (clientX - r.left - 24) / (r.width - 86)
  }
  const onDown = (e: React.PointerEvent) => {
    if (phase !== 'sealed') return
    if (Math.abs(toP(e.clientX) - pRef.current) > 0.3) return
    drag.current.on = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => { if (drag.current.on) advance(toP(e.clientX)) }
  const onUp = () => { drag.current.on = false }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(pRef.current + 0.1) }
  }
  const autoOpen = () => {
    const t0 = performance.now(), from = pRef.current
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1100)
      advance(from + (1 - from) * (k * k * (3 - 2 * k)))
      if (k < 1 && pRef.current < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const skip = () => {
    if (phase !== 'opening' || !stone || performance.now() - openedAt.current < 900) return
    clearTimers(); setBeat('done'); setPhase('revealed')
  }

  const tier = stone?.tier
  const showStone = !!stone && (beat === 'rise' || beat === 'done')
  const coloured = !!stone && (beat === 'hue' || showStone)
  const tierGlow = tier ? { collector: 0.5, fine: 0.62, exceptional: 0.85, museum: 1 }[tier] : 0
  const intensity =
    phase === 'select' ? 0.1 :
    phase === 'sealed' ? 0.1 + p * 0.3 :
    beat === 'part' ? 0.6 :
    beat === 'hush' ? 0.02 :
    beat === 'hue' ? Math.min(1, tierGlow + 0.2) : tierGlow
  const alexFilter = stone?.gem === 'alexandrite' && !daylight ? 'hue-rotate(148deg) saturate(1.15)' : undefined

  const again = (
    <div className="again">
      <button className="btn brass" onClick={reset}>Open another lot <ArrowRight size={16} /></button>
    </div>
  )

  const reviewer = (
    <div className="reviewer">
      <div className="reviewer-head">
        <span className="k">Reviewer control</span>
        <span>Choose what the next lot holds</span>
      </div>
      <div className="seg" role="radiogroup" aria-label="Force the next draw">
        <button role="radio" aria-checked={force === null} className={force === null ? 'on' : ''} onClick={() => setForce(null)}>Honest draw</button>
        {(['collector', 'fine', 'exceptional', 'museum'] as TierId[]).map(t => (
          <button key={t} role="radio" aria-checked={force === t} className={`${force === t ? 'on' : ''} ${t === 'museum' ? 'grail' : ''}`} onClick={() => setForce(t)}>
            {t === 'museum' ? 'Grail pull' : TIERS[t].label}
          </button>
        ))}
      </div>
      {forceUnavailable && (
        <p className="reviewer-note">
          No {TIERS[force!].label} lot is left in this room.{' '}
          <button className="linkbtn" onClick={() => { dispatch({ type: 'reset' }); toast('Room reset: 63 sealed lots, Museum stone included.') }}>Reset the room</button>
        </p>
      )}
    </div>
  )

  return (
    <div className={`room phase-${phase} beat-${beat} ${tier ? `tier-${tier}` : ''}`}>
      {/* ───────────── Stage ───────────── */}
      <section className="stage" onClick={skip} style={{ ['--hue' as string]: coloured ? stone!.hue : WHITE }}>
        <Caustics hue={coloured ? stone!.hue : WHITE} intensity={intensity} motes={coloured && (tier === 'exceptional' || tier === 'museum')} />
        <div className="stage-frame" aria-hidden="true" />
        <div className="lightbar" aria-hidden="true" />

        {phase !== 'revealed' && !showStone && (
          <div className={`pack ${phase === 'opening' ? 'open' : ''} ${phase === 'sealed' ? 'live' : ''} ${p >= 0.965 ? 'cracked' : ''}`} style={{ ['--p' as string]: p }}>
            <div className="pack-top">
              <Monogram size={44} />
              <span className="pack-house">Maison Vauclair</span>
              <span className="pack-sub">Salon privé des pierres</span>
            </div>
            <div
              className="pack-gap" ref={gapRef}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            >
              <div className="gap-light" />
              <div className="ribbon"><span>Lot scellé · Série I · Lot scellé · Série I · Lot scellé · Série I</span></div>
              <div className="curl" />
              <button
                className="pull" role="slider" aria-label="Tear the ribbon" aria-valuemin={0} aria-valuemax={100}
                aria-valuenow={Math.round(p * 100)} onKeyDown={onKey} disabled={phase !== 'sealed'} tabIndex={phase === 'sealed' ? 0 : -1}
              >
                <i /><i /><i />
              </button>
              <div className="seal"><span className="half l"><b>V</b></span><span className="half r"><b>V</b></span></div>
            </div>
            <div className="pack-bottom">
              <span className="pack-series">Série I — The Hundred</span>
              <span className="pack-draw">Draw No. {phase === 'select' ? stats.nextDraw : draw} of {SERIES_SIZE}</span>
              <span className="pack-note">One certified stone · sealed in Geneva</span>
            </div>
          </div>
        )}

        {phase === 'sealed' && p < 0.03 && (
          <div className="hint" aria-hidden="true"><span /><span /><span /></div>
        )}

        {stone && showStone && (
          <div className="reveal">
            <div className="stone-wrap">
              <div className="pedestal" />
              <StoneSprite gem={stone.gem} className="hero-stone" label={`${stone.name}, ${stone.carat} carats`} filter={alexFilter} />
            </div>
            <div className="lockup">
              <TierMark tier={stone.tier} />
              <h1>{stone.name}</h1>
              <p>{stone.carat.toFixed(2)} ct · {stone.origin} · {stone.treatment}</p>
            </div>
          </div>
        )}

        {phase === 'opening' && (
          <div className="beat-text" key={beat}>
            {beat === 'part' && <>Draw № {draw} · Paddle {MY_PADDLE}</>}
            {beat === 'hush' && (tier === 'museum' ? <em>The room falls silent.</em> : <em>The room leans in.</em>)}
          </div>
        )}

        {phase === 'revealed' && stone && (
          <div className="stage-tools" onClick={e => e.stopPropagation()}>
            <span>Draw № {draw} · Paddle {MY_PADDLE}</span>
            {stone.gem === 'alexandrite' ? (
              <button className="chip" onClick={() => setDaylight(d => !d)}>{daylight ? 'View by candlelight' : 'View by daylight'}</button>
            ) : <span>Drag to rock the stone</span>}
          </div>
        )}

        <button className="sound" onClick={e => { e.stopPropagation(); const n = !sound; setSnd(n); setSound(n); if (n) window.setTimeout(() => chime(0), 60) }} aria-pressed={sound}>
          {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} {sound ? 'Sound on' : 'Sound off'}
        </button>
      </section>

      {/* ───────────── Panel ───────────── */}
      <section className="panel">
        {phase === 'select' && (
          <div className="panel-in">
            <div className="eyebrow">Sale room · Série I</div>
            <h1 className="display">Draw № {stats.nextDraw} of {SERIES_SIZE}</h1>
            {stats.remaining.length > 0 ? (
              <>
                <p className="lede">
                  {stats.remaining.length} sealed lots remain. Each holds one catalogued stone,
                  and nobody knows which until the ribbon is torn.
                </p>
                <table className="odds">
                  <thead><tr><th>Tier</th><th>Left</th><th>This draw</th><th>Appraised</th></tr></thead>
                  <tbody>
                    {TIER_ORDER.map(t => (
                      <tr key={t} className={stats.remainingByTier[t] === 0 ? 'gone' : ''}>
                        <td><TierMark tier={t} small /></td>
                        <td className="mono">{stats.remainingByTier[t]}</td>
                        <td className="mono">{pct(stats.remainingByTier[t] / stats.remaining.length)}</td>
                        <td className="mono">~{usd(TIERS[t].approx)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="odds-foot">
                  <span>Mean appraisal of what remains <b className="mono">{usd(stats.remainingValue / stats.remaining.length)}</b></span>
                  <Sample />
                </div>
                {state.balance >= LOT_PRICE ? (
                  <button className="btn brass lg" onClick={take} disabled={forceUnavailable}>
                    Take a sealed lot · {usd(LOT_PRICE)}
                  </button>
                ) : (
                  <button className="btn brass lg" onClick={() => dispatch({ type: 'topup' })}>Add $25,000 of sample funds</button>
                )}
                <p className="micro">Mock purchase from your sample balance. No payment is taken.</p>
                {reviewer}
              </>
            ) : (
              <>
                <p className="lede">Every lot in Série I has been hammered. The room is closed.</p>
                <button className="btn brass lg" onClick={() => dispatch({ type: 'reset' })}>Reset the demo room</button>
              </>
            )}
          </div>
        )}

        {phase === 'sealed' && (
          <div className="panel-in">
            <div className="eyebrow">Draw № {draw} · the lot is yours</div>
            <h1 className="display">Tear the ribbon to break the seal</h1>
            <p className="lede">Drag the brass tab from left to right. The wax gives way at the end, and the light tells you first.</p>
            <button className="linkbtn" onClick={autoOpen}>Open it for me</button>
          </div>
        )}

        {phase === 'opening' && (
          <div className="panel-in quiet">
            <div className="eyebrow">Draw № {draw} of {SERIES_SIZE}</div>
            <p className="lede"><em>Watch the colour of the light.</em></p>
            <button className="linkbtn" onClick={skip}>Skip to the stone</button>
          </div>
        )}

        {phase === 'revealed' && stone && (
          <div className="panel-in">
            <div className="eyebrow">{tier === 'museum' ? `№ ${String(stone.id).padStart(3, '0')} · the one of one hundred` : `Hammered · catalogue № ${String(stone.id).padStart(3, '0')}`}</div>
            <p className="lede note"><em>{stone.note}</em></p>
            <div className="valuerow">
              <div><span className="k">Appraised · sample</span><span className="big mono">{usd(stone.value)}</span></div>
              <div><span className="k">Floor bid at {FLOOR_RATE * 100}%</span><span className="big mono">{usd(stone.value * FLOOR_RATE)}</span></div>
              <div><span className="k">Lot price paid</span><span className="big mono">{usd(LOT_PRICE)}</span></div>
            </div>

            {record && (record.outcome === 'held' ? (
              <div className="actions">
                <button className="act primary" onClick={() => { dispatch({ type: 'outcome', stoneId: stone.id, outcome: 'vaulted' }); toast(`${stone.name} is in your vault.`) }}>
                  <VaultIcon size={18} strokeWidth={1.5} /><span><b>Vault and keep</b><small>Insured custody in Geneva</small></span>
                </button>
                <button className="act" onClick={() => open('buyback', stone.id)}>
                  <Gavel size={18} strokeWidth={1.5} /><span><b>Instant buyback</b><small>{usd(stone.value * FLOOR_RATE)} at 85%, sample</small></span>
                </button>
                <button className="act" onClick={() => open('delivery', stone.id)}>
                  <Truck size={18} strokeWidth={1.5} /><span><b>Insured delivery</b><small>Armoured, hand to hand</small></span>
                </button>
                <button className="act" onClick={() => open('share', stone.id)}>
                  <Send size={18} strokeWidth={1.5} /><span><b>Share the pull</b><small>Vertical collector card</small></span>
                </button>
              </div>
            ) : (
              <div className="settled">
                <span className="settled-mark" />
                <div>
                  <b>{OUTCOME_LABEL[record.outcome]}</b>
                  <small>
                    {record.outcome === 'vaulted' && 'The floor bid stays open while it rests in custody.'}
                    {record.outcome === 'floor' && `${usd(stone.value * FLOOR_RATE)} was credited to your sample balance.`}
                    {record.outcome === 'delivery' && `Sample waybill ${record.waybill ?? ''}`}
                  </small>
                </div>
                <div className="settled-links">
                  {record.outcome === 'vaulted' && <button className="linkbtn" onClick={() => go('vault')}>View vault</button>}
                  <button className="linkbtn" onClick={() => open('share', stone.id)}>Share the pull</button>
                </div>
              </div>
            ))}

            {again}
            <div className="paper dossier-card">
              <header>
                <span className="eyebrow ink">Gemmological dossier</span>
                <Sample>Sample document</Sample>
              </header>
              <Dossier stone={stone} />
            </div>
            {reviewer}
          </div>
        )}
      </section>
    </div>
  )
}
