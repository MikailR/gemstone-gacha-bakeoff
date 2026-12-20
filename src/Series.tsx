import { useMemo, useState } from 'react'
import { BUYBACK_RATE, PACK_PRICE, STONES, TIERS, plateNo, usd, type StoneKey, type TierId } from './data'
import { sealedCount, useStore, type View } from './store'
import { Caustics, Stone, Thumb } from './optics'
import { FolioFace } from './Ritual'

const SPECIMENS: Record<TierId, StoneKey[]> = {
  collector: ['spinel', 'topaz', 'ceylon'],
  fine: ['padparadscha', 'alexandrite'],
  exceptional: ['ruby', 'emerald', 'paraiba'],
  museum: ['kashmir'],
}

export function Series({ go }: { go: (v: View) => void }) {
  const { state, dispatch } = useStore()
  const [tier, setTier] = useState<TierId>('exceptional')
  const [pick, setPick] = useState<StoneKey>('ruby')
  const left = sealedCount(state)
  const tray = useMemo(() => {
    const sealed = state.deck.filter(p => p.status === 'sealed')
    const step = Math.max(1, Math.floor(sealed.length / 6))
    return [0, 1, 2, 3, 4, 5].map(i => sealed[(i * step + 3) % Math.max(1, sealed.length)]).filter(Boolean)
  }, [state.deck])
  const choose = (folio: number | null) => { dispatch({ type: 'folio', folio }); go('darkroom') }
  const stone = STONES[pick]
  const selTier = TIERS.find(t => t.id === tier)!

  return (
    <div className="series">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Monograph Nº 07 · Edition of 100 · Vaulted in Geneva</p>
          <h1>One hundred stones, <em>sealed in the dark.</em></h1>
          <p className="lede">Each folio holds one certified coloured stone. Tear the seal, let the light in, and the plate is yours to keep, ship or sell back.</p>
          <div className="hero-cta">
            <button type="button" className="btn solid" onClick={() => choose(null)}><b>Enter the darkroom</b><span>{usd(PACK_PRICE)} per folio · sample</span></button>
            <a className="btn ghost" href="#deck" onClick={e => { e.preventDefault(); document.getElementById('deck')?.scrollIntoView({ behavior: 'smooth' }) }}>Read the deck</a>
          </div>
          <dl className="hero-stats">
            <div><dt>Folio price</dt><dd>{usd(PACK_PRICE)}</dd></div>
            <div><dt>Mean appraisal</dt><dd>$5,500</dd></div>
            <div><dt>Instant buyback</dt><dd>{Math.round(BUYBACK_RATE * 100)}%</dd></div>
            <div><dt>Still sealed</dt><dd>{left}<small> / 100</small></dd></div>
          </dl>
          <p className="sample-line">All figures are illustrative sample data.</p>
        </div>
        <div className="hero-art">
          <Caustics colors={['#ff5a3c', '#5a8cff']} power={0.55} spectral={0.9} className="hero-caustics" />
          <button type="button" className="hero-folio" onClick={() => choose(null)} aria-label="Open the darkroom with the next sealed folio">
            <FolioFace folio={tray[0]?.folio ?? 1} />
            <i className="hero-seam" aria-hidden="true" />
          </button>
          <p className="fig">Fig. 1 — A sealed folio. Light is already trying to get out.</p>
        </div>
      </section>

      <section className="tray-sec">
        <div className="sec-head">
          <p className="eyebrow">Choose a folio</p>
          <h2>Six from the tray, all still sealed.</h2>
        </div>
        <div className="tray">
          {tray.map(p => (
            <button type="button" key={p.id} className="spine" onClick={() => choose(p.folio)}>
              <span className="spine-no">{plateNo(p.folio)}</span>
              <span className="spine-seam" aria-hidden="true" />
              <span className="spine-open">Open</span>
            </button>
          ))}
        </div>
        <p className="fine center">Folio numbers are tray positions. What is inside is fixed when the series is sealed.</p>
      </section>

      <section className="deck paper" id="deck">
        <div className="sec-head">
          <p className="eyebrow">The deck, printed in full</p>
          <h2>A finite edition. <em>Every plate is accounted for.</em></h2>
        </div>
        <div className="deck-grid">
          <div className="deck-table" role="tablist" aria-label="Series tiers">
            {TIERS.map(t => {
              const rem = state.deck.filter(p => p.tier === t.id && p.status === 'sealed').length
              return (
                <button type="button" role="tab" aria-selected={tier === t.id} key={t.id} className={`tier-row ${tier === t.id ? 'on' : ''}`}
                  onClick={() => { setTier(t.id); setPick(SPECIMENS[t.id][0]) }}>
                  <span className="tr-num">{t.numeral}</span>
                  <span className="tr-name"><b>{t.name}</b><small>{t.note}</small></span>
                  <span className="tr-count"><b>{t.count}</b><small>of 100</small></span>
                  <span className="tr-val"><b>~{usd(t.appraised)}</b><small>{rem} sealed</small></span>
                  <span className="tr-bar" aria-hidden="true"><i style={{ width: `${t.count}%` }} /></span>
                </button>
              )
            })}
            <div className="arith">
              <p className="mono"><span>80 × 3,500 + 15 × 7,500</span> <span>+ 4 × 20,000 + 1 × 77,500</span> <span>= 550,000 across 100 plates</span></p>
              <p>Mean appraisal <b>$5,500</b> against a <b>$5,000</b> folio, with an <b>85%</b> buyback beneath each one. <span className="sample">Illustrative sample data</span></p>
            </div>
          </div>
          <figure className="specimen-card">
            <div className="sc-stage">
              <Caustics colors={stone.hue} power={0.9} mode="light" spectral={0.15} />
              <Stone k={pick} key={pick} />
            </div>
            <figcaption>
              <p className="eyebrow">{selTier.numeral} · {selTier.name} tier · specimen</p>
              <h3>{stone.name}</h3>
              <p>{stone.colour} · {stone.cut.toLowerCase()} · {stone.treatmentShort.toLowerCase()} · {stone.origin}</p>
              <div className="sc-picks">
                {SPECIMENS[tier].map(k => (
                  <button type="button" key={k} className={pick === k ? 'on' : ''} onClick={() => setPick(k)} aria-label={STONES[k].name} aria-pressed={pick === k}><Thumb k={k} /></button>
                ))}
                <span>Move across the stone to rock it under the lamp.</span>
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="proof">
        <div className="sec-head">
          <p className="eyebrow">Why a plate is a real thing</p>
          <h2>Certified, vaulted, <em>and liquid.</em></h2>
        </div>
        <div className="proof-grid">
          <article><i>I</i><h3>A dossier for every stone</h3><p>Species, origin and treatment are set down in an independent laboratory report before a stone is sealed. References shown here are sample metadata.</p></article>
          <article><i>II</i><h3>Held in freeport custody</h3><p>Stones rest in an insured Geneva vault under a serial you can cite. Ask for delivery and it travels by armoured courier.</p></article>
          <article><i>III</i><h3>A standing bid at 85%</h3><p>A funded pool buys back any plate at 85% of appraisal, the moment you decline it. The spread is printed, never hidden.</p></article>
        </div>
      </section>

      <section className="sides">
        <button type="button" className="side" onClick={() => go('consign')}>
          <p className="eyebrow">For stone owners</p>
          <h3>Consign a stone to the next monograph.</h3>
          <p>Enter its particulars and see an appraisal band, tier and payout preview.</p>
          <span className="go">Begin an intake</span>
        </button>
        <button type="button" className="side" onClick={() => go('underwrite')}>
          <p className="eyebrow">For capital partners</p>
          <h3>Underwrite the buyback behind a series.</h3>
          <p>See how the pool is sized, what it buys, and how a commitment might perform.</p>
          <span className="go">Open the simulator</span>
        </button>
      </section>
    </div>
  )
}
