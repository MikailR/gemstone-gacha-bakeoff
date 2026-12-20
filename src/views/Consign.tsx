import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { TIERS, usd, type TierId } from '../data'
import { Field, Sample, TierMark } from '../components/bits'

const SPECIES: Record<string, { base: number; origins: [string, number][] }> = {
  Ruby: { base: 4200, origins: [['Mogok, Myanmar', 1.6], ['Montepuez, Mozambique', 1], ['Other or undetermined', 0.75]] },
  'Blue sapphire': { base: 2600, origins: [['Kashmir', 3.2], ['Sri Lanka', 1], ['Madagascar', 0.9], ['Other or undetermined', 0.7]] },
  Emerald: { base: 3400, origins: [['Muzo, Colombia', 1.5], ['Chivor, Colombia', 1.2], ['Zambia', 0.9], ['Other or undetermined', 0.7]] },
  'Paraíba tourmaline': { base: 5200, origins: [['Paraíba, Brazil', 1.6], ['Mozambique', 1], ['Nigeria', 0.9]] },
  'Padparadscha sapphire': { base: 4400, origins: [['Sri Lanka', 1.2], ['Madagascar', 1], ['Other or undetermined', 0.8]] },
  Alexandrite: { base: 5000, origins: [['Hematita, Brazil', 1.3], ['Ural, Russia', 1.7], ['Sri Lanka', 1]] },
  Spinel: { base: 2100, origins: [['Mogok, Myanmar', 1.4], ['Mahenge, Tanzania', 1.2], ['Other or undetermined', 0.8]] },
  'Imperial topaz': { base: 700, origins: [['Ouro Preto, Brazil', 1.2], ['Other or undetermined', 0.8]] },
}
const TREAT: [string, number][] = [['None / no heat / no oil', 1.7], ['Heated or minor oil', 1], ['Significant enhancement', 0.5]]
const CLARITY: [string, number][] = [['Eye-clean', 1.15], ['Slightly included', 1], ['Visibly included', 0.75]]
const LABS: [string, number][] = [['GIA-format report', 1], ['Gübelin-format report', 1], ['SSEF-format report', 1], ['No report yet', 0.7]]
const CONSIGNOR_SHARE = 0.78
const INTAKE_FEE = 350
const r50 = (n: number) => Math.round(n / 50) * 50

export default function Consign() {
  const [species, setSpecies] = useState('Ruby')
  const [origin, setOrigin] = useState(0)
  const [carat, setCarat] = useState(1.8)
  const [treat, setTreat] = useState(1)
  const [clarity, setClarity] = useState(1)
  const [lab, setLab] = useState(2)
  const [report, setReport] = useState('')
  const [sent, setSent] = useState<string | null>(null)

  const q = useMemo(() => {
    const sp = SPECIES[species]
    const ct = Math.max(0.3, Math.min(20, carat || 0))
    const mid = sp.base * Math.pow(ct, 1.45) * sp.origins[Math.min(origin, sp.origins.length - 1)][1] * TREAT[treat][1] * CLARITY[clarity][1] * LABS[lab][1]
    const low = r50(mid * 0.88), high = r50(mid * 1.12), m = r50(mid)
    const tier: TierId | null = m < 2500 ? null : m < 5200 ? 'collector' : m < 13000 ? 'fine' : m < 45000 ? 'exceptional' : 'museum'
    const gross = m * CONSIGNOR_SHARE
    return { low, high, mid: m, tier, gross, net: gross - INTAKE_FEE, pos: Math.max(0, Math.min(1, Math.log(m / 2000) / Math.log(100000 / 2000))) }
  }, [species, origin, carat, treat, clarity, lab])

  const pickSpecies = (v: string) => { setSpecies(v); setOrigin(0) }

  return (
    <div className="page consign">
      <header className="page-head">
        <div className="eyebrow">Consign · supply side</div>
        <h1 className="display">Seat your stone in the next series</h1>
        <p className="lede">
          Describe a certified stone and see where it would sit in Série II, what band our
          appraisers would likely give it, and what you would be paid at the hammer.
        </p>
      </header>

      <div className="two">
        <form className="paper formcard" onSubmit={e => { e.preventDefault(); setSent('MV-CN-' + Math.floor(1000 + Math.random() * 8999)) }}>
          <header><span className="eyebrow ink">Intake form</span><Sample>Mock submission</Sample></header>
          <div className="form-grid">
            <Field label="Species or variety">
              <select value={species} onChange={e => pickSpecies(e.target.value)}>{Object.keys(SPECIES).map(s => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field label="Weight in carats">
              <input type="number" min={0.3} max={20} step={0.01} value={carat} onChange={e => setCarat(parseFloat(e.target.value))} inputMode="decimal" />
            </Field>
            <Field label="Stated origin">
              <select value={origin} onChange={e => setOrigin(+e.target.value)}>{SPECIES[species].origins.map(([o], i) => <option key={o} value={i}>{o}</option>)}</select>
            </Field>
            <Field label="Treatment">
              <select value={treat} onChange={e => setTreat(+e.target.value)}>{TREAT.map(([o], i) => <option key={o} value={i}>{o}</option>)}</select>
            </Field>
            <Field label="Clarity">
              <select value={clarity} onChange={e => setClarity(+e.target.value)}>{CLARITY.map(([o], i) => <option key={o} value={i}>{o}</option>)}</select>
            </Field>
            <Field label="Lab report">
              <select value={lab} onChange={e => setLab(+e.target.value)}>{LABS.map(([o], i) => <option key={o} value={i}>{o}</option>)}</select>
            </Field>
            <Field label="Report number" hint="Optional in this prototype. It is never verified or sent anywhere.">
              <input value={report} onChange={e => setReport(e.target.value)} placeholder="e.g. 118204 (sample)" disabled={lab === 3} />
            </Field>
          </div>
          {sent ? (
            <div className="done inline">
              <span className="done-mark"><Check size={20} /></span>
              <div>
                <p className="lede ink">Intake requested. Sample reference <span className="mono">{sent}</span></p>
                <p className="body ink">Next: insured collection, independent re-examination, then a firm appraisal before sealing.</p>
              </div>
            </div>
          ) : (
            <button className="btn ink lg" type="submit">Request intake for this stone</button>
          )}
        </form>

        <aside className="quote">
          <div className="eyebrow">Indicative vault appraisal</div>
          <div className="band-fig mono">{usd(q.low)} <span>to</span> {usd(q.high)}</div>
          <div className="band" aria-hidden="true">
            <div className="band-track">
              <i style={{ left: '24%' }} /><i style={{ left: '48%' }} /><i style={{ left: '80%' }} />
              <div className="band-pin" style={{ left: `${q.pos * 100}%` }} />
            </div>
            <div className="band-labels"><span>Collector</span><span>Fine</span><span>Exceptional</span><span>Museum</span></div>
          </div>
          <div className="placement">
            {q.tier ? (
              <><span className="k">Likely seat in Série II</span><TierMark tier={q.tier} /><small>{TIERS[q.tier].count} of 100 lots sit in this tier</small></>
            ) : (
              <><span className="k">Likely seat in Série II</span><b>Below the series threshold</b><small>Lots start near $2,500 of appraisal</small></>
            )}
          </div>
          <div className="math dark">
            <div><span>Appraisal midpoint</span><span className="mono">{usd(q.mid)}</span></div>
            <div><span>Consignor share at hammer</span><span className="mono">× {CONSIGNOR_SHARE * 100}%</span></div>
            <div><span>Intake and re-examination</span><span className="mono">{usd(-INTAKE_FEE)}</span></div>
            <div className="total"><span>Paid to you when hammered</span><span className="mono">{usd(Math.max(0, q.net))}</span></div>
          </div>
          {lab === 3 && <p className="micro">Without a report the band is cut by 30% until re-examination is complete.</p>}
          <p className="micro">
            A sample pricing model for a prototype, not a valuation. Custody and insurance are
            carried by the house while the stone is sealed. <Sample>Illustrative sample data</Sample>
          </p>
        </aside>
      </div>
    </div>
  )
}
