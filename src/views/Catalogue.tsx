import { useMemo, useState } from 'react'
import { DECK, OUTCOME_LABEL, SERIES_SIZE, TIERS, TIER_ORDER, gemThumb, stoneById, type TierId } from '../data'
import { useStore } from '../store'
import { useUI } from '../ui'
import { Sample, TierMark } from '../components/bits'

export default function Catalogue() {
  const { state, stats } = useStore()
  const { open } = useUI()
  const [tier, setTier] = useState<TierId | 'all'>('all')
  const [status, setStatus] = useState<'all' | 'sealed' | 'hammered'>('all')
  const drawn = useMemo(() => new Map(state.records.map(r => [r.stoneId, r])), [state.records])
  const list = DECK.filter(s => (tier === 'all' || s.tier === tier) && (status === 'all' || (status === 'sealed') === !drawn.has(s.id)))
  const feed = state.records.slice().reverse()

  return (
    <div className="page catalogue">
      <header className="page-head">
        <div className="eyebrow">Série I · catalogue and provenance ledger</div>
        <h1 className="display">The Hundred, listed in full</h1>
        <p className="lede">
          Every stone was catalogued before sealing. Lots leave the room one hammer at a time,
          and the list never grows.
        </p>
      </header>

      <div className="filters">
        <div className="chips" role="group" aria-label="Tier">
          <button className={tier === 'all' ? 'on' : ''} onClick={() => setTier('all')}>All tiers</button>
          {TIER_ORDER.map(t => (
            <button key={t} className={tier === t ? 'on' : ''} onClick={() => setTier(t)}>
              {TIERS[t].label} <small>{stats.remainingByTier[t]}/{TIERS[t].count}</small>
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Status">
          {(['all', 'sealed', 'hammered'] as const).map(s => (
            <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>
              {s === 'all' ? 'Any status' : s === 'sealed' ? `Sealed · ${stats.remaining.length}` : `Hammered · ${SERIES_SIZE - stats.remaining.length}`}
            </button>
          ))}
        </div>
      </div>

      <div className="cat-layout">
        <div className="lotgrid">
          {list.map(s => {
            const rec = drawn.get(s.id)
            return (
              <button
                key={s.id}
                className={`lot t-${s.tier} ${rec ? 'gone' : ''} ${rec?.mine ? 'mine' : ''}`}
                style={{ ['--hue' as string]: s.hue }}
                onClick={() => open('detail', s.id)}
                aria-label={`Catalogue ${s.id}, ${s.name}, ${rec ? 'hammered' : 'sealed'}`}
              >
                <span className="lot-no mono">{String(s.id).padStart(3, '0')}</span>
                <img src={gemThumb(s.gem)} alt="" loading="lazy" />
                <span className="lot-name">{s.name}</span>
                <span className="lot-ct mono">{s.carat.toFixed(2)} ct</span>
                <span className="lot-status">{rec ? (rec.mine ? `Yours · № ${rec.draw}` : `Draw № ${rec.draw}`) : 'Sealed'}</span>
              </button>
            )
          })}
          {list.length === 0 && <p className="empty">No stones match these filters.</p>}
        </div>

        <aside className="ledger paper">
          <header>
            <span className="eyebrow ink">Provenance ledger</span>
            <Sample>Sample entries</Sample>
          </header>
          <ol>
            {feed.map(r => {
              const s = stoneById(r.stoneId)
              return (
                <li key={r.draw} className={r.mine ? 'mine' : ''}>
                  <button onClick={() => open('detail', s.id)}>
                    <span className="mono no">No. {String(r.draw).padStart(2, '0')}</span>
                    <span className="what">
                      <b>{s.name}, {s.carat.toFixed(2)} ct</b>
                      <small>Paddle {r.paddle}{r.mine ? ' (you)' : ''} · {OUTCOME_LABEL[r.outcome]}</small>
                    </span>
                    <TierMark tier={s.tier} small />
                  </button>
                </li>
              )
            })}
          </ol>
        </aside>
      </div>
    </div>
  )
}
