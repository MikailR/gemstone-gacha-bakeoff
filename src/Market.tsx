import { useMemo, useState } from 'react'
import { BUYBACK_RATE, TIERS, usd } from './data'

// ------------------------------------------------------------------ consign
// Illustrative per-carat reference points. Sample data for a prototype only.
const SPECIES: Record<string, { perCt: number; origins: [string, number][] }> = {
  Ruby: { perCt: 9500, origins: [['Mogok, Burma', 1.5], ['Mozambique', 0.75], ['Other / undetermined', 0.5]] },
  Sapphire: { perCt: 2600, origins: [['Kashmir', 9], ['Burma', 2.2], ['Sri Lanka', 1], ['Madagascar', 0.8], ['Other / undetermined', 0.6]] },
  Emerald: { perCt: 5200, origins: [['Muzo, Colombia', 1.5], ['Zambia', 0.7], ['Other / undetermined', 0.5]] },
  'Paraíba tourmaline': { perCt: 9000, origins: [['Paraíba, Brazil', 1.4], ['Mozambique', 0.6], ['Nigeria', 0.55]] },
  'Padparadscha sapphire': { perCt: 4800, origins: [['Sri Lanka', 1.1], ['Madagascar', 0.8]] },
  Alexandrite: { perCt: 6400, origins: [['Hematita, Brazil', 1.1], ['Russia (Urals)', 1.6], ['Sri Lanka', 0.7]] },
  Spinel: { perCt: 1700, origins: [['Mahenge, Tanzania', 1.1], ['Burma', 1.2], ['Other / undetermined', 0.7]] },
  'Imperial topaz': { perCt: 620, origins: [['Ouro Preto, Brazil', 1], ['Other / undetermined', 0.7]] },
}
const TREAT: [string, number][] = [['None / no heat', 1], ['Minor (oil, insignificant)', 0.78], ['Heated, conventional', 0.5], ['Other or undisclosed', 0.2]]
const LABS: [string, number, number][] = [['Gübelin-style report', 1, 0.1], ['SSEF-style report', 1, 0.1], ['GIA-style report', 0.97, 0.12], ['Other laboratory', 0.86, 0.18], ['No report yet', 0.74, 0.26]]
const CONSIGNOR_SHARE = 0.8
const INTAKE_FEE = 350
const round = (n: number, to = 50) => Math.round(n / to) * to

export function Consign() {
  const [species, setSpecies] = useState('Sapphire')
  const [origin, setOrigin] = useState(1)
  const [carat, setCarat] = useState('2.10')
  const [treat, setTreat] = useState(0)
  const [lab, setLab] = useState(0)
  const [ref, setRef] = useState('')
  const [sent, setSent] = useState<string | null>(null)
  const sp = SPECIES[species]
  const oi = Math.min(origin, sp.origins.length - 1)
  const ct = Math.max(0, Math.min(30, parseFloat(carat) || 0))

  const est = useMemo(() => {
    const mid = sp.perCt * sp.origins[oi][1] * TREAT[treat][1] * LABS[lab][1] * Math.pow(ct, 1.38)
    const band = LABS[lab][2]
    const tier = mid < 2400 ? null : mid < 5500 ? TIERS[0] : mid < 13000 ? TIERS[1] : mid < 45000 ? TIERS[2] : TIERS[3]
    return { mid: round(mid), lo: round(mid * (1 - band)), hi: round(mid * (1 + band)), tier, payout: round(mid * CONSIGNOR_SHARE) - INTAKE_FEE }
  }, [sp, oi, treat, lab, ct])
  const valid = ct >= 0.5 && est.tier
  const pos = est.tier ? Math.min(96, Math.max(4, (Math.log10(est.mid) - Math.log10(2400)) / (Math.log10(120000) - Math.log10(2400)) * 100)) : 2

  return (
    <div className="page market">
      <div className="page-head">
        <p className="eyebrow">Consign · for stone owners</p>
        <h1>Put a stone <em>into the next monograph.</em></h1>
        <p className="lede">Describe it as its report does. The estimate updates as you type, and nothing is submitted until you say so.</p>
      </div>
      <div className="market-grid">
        <form className="form" onSubmit={e => { e.preventDefault(); if (valid) setSent(`SAMPLE-INT-${Math.floor(1000 + Math.random() * 9000)}`) }}>
          <p className="form-title"><i>01</i>The stone</p>
          <div className="fields two">
            <label><span>Species or variety</span>
              <select value={species} onChange={e => { setSpecies(e.target.value); setOrigin(0); setSent(null) }}>{Object.keys(SPECIES).map(s => <option key={s}>{s}</option>)}</select>
            </label>
            <label><span>Weight, carats</span>
              <input inputMode="decimal" value={carat} onChange={e => { setCarat(e.target.value.replace(/[^0-9.]/g, '')); setSent(null) }} aria-describedby="ct-help" />
            </label>
            <label><span>Stated origin</span>
              <select value={oi} onChange={e => { setOrigin(+e.target.value); setSent(null) }}>{sp.origins.map(([o], i) => <option key={o} value={i}>{o}</option>)}</select>
            </label>
            <label><span>Treatment</span>
              <select value={treat} onChange={e => { setTreat(+e.target.value); setSent(null) }}>{TREAT.map(([t], i) => <option key={t} value={i}>{t}</option>)}</select>
            </label>
          </div>
          <p className="form-title"><i>02</i>The paper</p>
          <div className="fields two">
            <label><span>Laboratory report</span>
              <select value={lab} onChange={e => { setLab(+e.target.value); setSent(null) }}>{LABS.map(([l], i) => <option key={l} value={i}>{l}</option>)}</select>
            </label>
            <label><span>Report number</span>
              <input value={ref} onChange={e => setRef(e.target.value)} placeholder="As printed on the report" disabled={lab === 4} />
            </label>
          </div>
          <p className="fine" id="ct-help">Stones from 0.50 ct. Laboratory names describe a report format only and imply no affiliation. We re-verify every report at intake.</p>
          <button type="submit" className="btn solid wide" disabled={!valid}>{valid ? 'Request a vault intake' : 'Below the series minimum'}</button>
          {sent && <p className="sheet-note ok" role="status">Intake <span className="mono">{sent}</span> opened. A mock courier label and assay slot would follow by email. Nothing was sent.</p>}
        </form>

        <aside className="estimate paper">
          <p className="eyebrow">Intake estimate <span className="sample">sample data</span></p>
          {est.tier ? (
            <>
              <p className="est-band"><b>{usd(est.lo)}</b><span>to</span><b>{usd(est.hi)}</b></p>
              <p className="est-sub">Vault appraisal band for a {ct.toFixed(2)} ct {species.toLowerCase()}</p>
              <div className="band-rail" aria-hidden="true">
                <i style={{ left: `${pos}%` }} />
                {TIERS.map(t => <span key={t.id} className={est.tier?.id === t.id ? 'on' : ''}>{t.numeral}</span>)}
              </div>
              <p className="est-tier">Likely placement: <b>{est.tier.numeral} · {est.tier.name} tier</b></p>
              <table className="math">
                <tbody>
                  <tr><th>Appraisal, midpoint</th><td>{usd(est.mid)}</td></tr>
                  <tr><th>Consignor share</th><td>× {CONSIGNOR_SHARE * 100}%</td></tr>
                  <tr><th>Assay and intake</th><td>{usd(-INTAKE_FEE)}</td></tr>
                  <tr className="sum"><th>Paid when its folio is torn</th><td>{usd(est.payout)}</td></tr>
                </tbody>
              </table>
              <p className="fine">Custody and insurance are carried by the series while the stone is sealed. Unpulled stones return to you at series close.</p>
            </>
          ) : (
            <>
              <p className="est-band"><b>Under {usd(2400)}</b></p>
              <p className="est-sub">This stone falls below the series minimum. Try a larger weight, a classic origin or a lighter treatment.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

// --------------------------------------------------------------- underwrite
const POOL = 550000 * BUYBACK_RATE           // 85% of the whole deck's appraisal
const STANDBY = 0.012                        // fee on committed capital, per series
const RECOVERY = 0.92                        // resale of bought-back stones, share of appraisal
const TERM_DAYS = 120

export function Underwrite() {
  const [commit, setCommit] = useState(100000)
  const [rate, setRate] = useState(60)
  const [done, setDone] = useState(false)
  const share = commit / POOL
  const deployed = commit * (rate / 100)
  const spread = deployed * ((RECOVERY - BUYBACK_RATE) / BUYBACK_RATE)
  const fee = commit * STANDBY
  const total = fee + spread
  return (
    <div className="page market">
      <div className="page-head">
        <p className="eyebrow">Underwrite · for capital partners</p>
        <h1>Stand behind <em>the 85% bid.</em></h1>
        <p className="lede">Every folio carries an instant buyback. A pool of committed capital, sized to the whole deck, is what makes that promise good.</p>
      </div>

      <ol className="flow">
        <li><i>01</i><b>The pool is sized to the deck</b><span>85% of $550,000 in appraisals is {usd(POOL)}. Fully committed, every buyback is covered.</span></li>
        <li><i>02</i><b>A collector declines a stone</b><span>The pool pays 85% of appraisal at once and takes title to a certified, vaulted stone.</span></li>
        <li><i>03</i><b>The stone is placed again</b><span>It is re-consigned or sold to the trade. The pool keeps the spread and a standby fee.</span></li>
      </ol>

      <div className="market-grid">
        <div className="form">
          <p className="form-title"><i>A</i>Your commitment</p>
          <label className="slider"><span>Capital committed <b>{usd(commit)}</b></span>
            <input type="range" min={10000} max={250000} step={5000} value={commit} onChange={e => { setCommit(+e.target.value); setDone(false) }} />
            <small><span>$10,000</span><span>$250,000</span></small>
          </label>
          <label className="slider"><span>Share of pulls sold back <b>{rate}%</b></span>
            <input type="range" min={20} max={90} step={5} value={rate} onChange={e => { setRate(+e.target.value); setDone(false) }} />
            <small><span>20%</span><span>90%</span></small>
          </label>
          <div className="poolbar" aria-hidden="true">
            <i style={{ width: `${share * 100}%` }} /><b style={{ width: `${share * (rate / 100) * 100}%` }} />
          </div>
          <p className="fine">Light bar: your share of the {usd(POOL)} pool ({(share * 100).toFixed(1)}%). Solid bar: the part expected to be deployed into stones.</p>
          <table className="terms">
            <caption>Sample terms, Monograph Nº 07</caption>
            <tbody>
              <tr><th>Term</th><td>{TERM_DAYS} days, or series close</td></tr>
              <tr><th>Collateral</th><td>Stones bought at 85% of appraisal</td></tr>
              <tr><th>Standby fee</th><td>{(STANDBY * 100).toFixed(1)}% of commitment</td></tr>
              <tr><th>Assumed resale</th><td>{RECOVERY * 100}% of appraisal</td></tr>
            </tbody>
          </table>
        </div>

        <aside className="estimate paper">
          <p className="eyebrow">Illustrative outcome <span className="sample">sample data</span></p>
          <p className="est-band"><b>{usd(total)}</b></p>
          <p className="est-sub">Modelled return over one series, {((total / commit) * 100).toFixed(1)}% of commitment</p>
          <table className="math">
            <tbody>
              <tr><th>Capital deployed into stones</th><td>{usd(deployed)}</td></tr>
              <tr><th>Resale spread, 85% to {RECOVERY * 100}%</th><td>{usd(spread)}</td></tr>
              <tr><th>Standby fee</th><td>{usd(fee)}</td></tr>
              <tr className="sum"><th>Modelled series return</th><td>{usd(total)}</td></tr>
            </tbody>
          </table>
          <p className="fine">A simulator, not a forecast. Resale can fall below 85% and capital can be lost. This prototype makes no offer of any security or return.</p>
          <button type="button" className="btn solid wide" onClick={() => setDone(true)}>{done ? 'Interest noted (mock)' : 'Register interest'}</button>
          {done && <p className="sheet-note ok" role="status">A mock term sheet for {usd(commit)} would be prepared. Nothing was submitted.</p>}
        </aside>
      </div>
    </div>
  )
}
