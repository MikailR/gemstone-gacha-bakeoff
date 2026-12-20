import { Gavel, Send, Truck } from 'lucide-react'
import { FLOOR_RATE, OUTCOME_LABEL, gemPlate, stoneById, usd } from '../data'
import { useStore } from '../store'
import { useUI } from '../ui'
import { Sample, TierMark } from '../components/bits'

export default function VaultView() {
  const { state, mine } = useStore()
  const { go, open } = useUI()
  const inCustody = mine.filter(r => r.outcome === 'held' || r.outcome === 'vaulted')
  const custodyValue = inCustody.reduce((n, r) => n + stoneById(r.stoneId).value, 0)
  const shippedValue = mine.filter(r => r.outcome === 'delivery').reduce((n, r) => n + stoneById(r.stoneId).value, 0)
  const paper = custodyValue + shippedValue + state.floorProceeds - state.spent

  return (
    <div className="page vault">
      <header className="page-head">
        <div className="eyebrow">Paddle 117 · private vault</div>
        <h1 className="display">Your stones, at rest in Geneva</h1>
        <p className="lede">Everything you have drawn from Série I, with its custody status and the bid that stands behind it.</p>
      </header>

      <div className="statrow">
        <div><span className="k">Stones in custody</span><span className="v mono">{inCustody.length}</span></div>
        <div><span className="k">Appraised in custody</span><span className="v mono">{usd(custodyValue)}</span></div>
        <div><span className="k">Spent on lots</span><span className="v mono">{usd(state.spent)}</span></div>
        <div><span className="k">Floor proceeds</span><span className="v mono">{usd(state.floorProceeds)}</span></div>
        <div><span className="k">Paper result</span><span className={`v mono ${paper < 0 ? 'neg' : ''}`}>{paper > 0 ? '+' : ''}{usd(paper)}</span></div>
      </div>
      <Sample>Illustrative sample data</Sample>
      <p className="micro" style={{ marginTop: 8 }}>Appraisals are not sale prices.</p>

      {mine.length === 0 ? (
        <div className="emptystate">
          <h2 className="display">Bay C-14 is empty</h2>
          <p className="lede">Your first stone arrives the moment you tear a ribbon in the sale room.</p>
          <button className="btn brass lg" onClick={() => go('room')}>Open your first lot</button>
        </div>
      ) : (
        <div className="holdings">
          {mine.map(r => {
            const s = stoneById(r.stoneId)
            const live = r.outcome === 'held' || r.outcome === 'vaulted'
            return (
              <article key={s.id} className={`holding ${live ? '' : 'closed'} t-${s.tier}`} style={{ ['--hue' as string]: s.hue }}>
                <button className="holding-plate" onClick={() => open('detail', s.id)} aria-label={`Open dossier for ${s.name}`}>
                  <img src={gemPlate(s.gem)} alt="" loading="lazy" />
                </button>
                <div className="holding-body">
                  <TierMark tier={s.tier} small />
                  <h3>{s.name}</h3>
                  <p className="mono">{s.carat.toFixed(2)} ct · {s.serial}</p>
                  <dl>
                    <div><dt>Appraised</dt><dd className="mono">{usd(s.value)}</dd></div>
                    <div><dt>Floor bid</dt><dd className="mono">{live ? usd(s.value * FLOOR_RATE) : '—'}</dd></div>
                    <div><dt>Draw</dt><dd className="mono">No. {r.draw}</dd></div>
                  </dl>
                  <div className={`status s-${r.outcome}`}>{OUTCOME_LABEL[r.outcome]}{r.waybill ? ` · ${r.waybill}` : ''}</div>
                  <div className="holding-actions">
                    {live && <button className="btn ghost sm" onClick={() => open('buyback', s.id)}><Gavel size={14} /> Sell</button>}
                    {live && <button className="btn ghost sm" onClick={() => open('delivery', s.id)}><Truck size={14} /> Deliver</button>}
                    <button className="btn ghost sm" onClick={() => open('share', s.id)}><Send size={14} /> Share</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
