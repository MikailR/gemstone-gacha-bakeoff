import { useState } from 'react'
import { BUYBACK_RATE, PACK_PRICE, STONES, plateNo, tierOf, usd } from './data'
import { owned, useStore, type View } from './store'
import { Caustics, Stone, Thumb } from './optics'
import { Actions, Dossier, Sheet, statusLabel } from './Dossier'

export function Collection({ go }: { go: (v: View) => void }) {
  const { state, dispatch } = useStore()
  const [open, setOpen] = useState<number | null>(null)
  const mine = owned(state)
  const held = mine.filter(p => p.status === 'vaulted' || p.status === 'undecided')
  const heldValue = held.reduce((a, p) => a + p.appraised, 0)
  const sel = mine.find(p => p.id === open)
  return (
    <div className="page collection">
      <div className="page-head">
        <p className="eyebrow">Your collection · Monograph Nº 07</p>
        <h1>{mine.length ? <>Plates you have <em>brought to light.</em></> : <>Nothing developed <em>yet.</em></>}</h1>
      </div>
      <dl className="ledger">
        <div><dt>Plates held</dt><dd>{held.length}</dd></div>
        <div><dt>Appraised, held</dt><dd>{usd(heldValue)}</dd></div>
        <div><dt>Buyback floor</dt><dd>{usd(heldValue * BUYBACK_RATE)}</dd></div>
        <div><dt>Sample credit</dt><dd>{usd(state.credit)}</dd></div>
      </dl>
      <p className="sample-line">Illustrative sample data. <button type="button" className="link" onClick={() => dispatch({ type: 'credit' })}>Add $25,000 sample credit</button></p>

      {mine.length === 0 ? (
        <div className="empty">
          <p>Your plates appear here once a folio is torn. The darkroom is open and {state.deck.filter(p => p.status === 'sealed').length} folios remain sealed.</p>
          <button type="button" className="btn solid" onClick={() => go('darkroom')}><b>Enter the darkroom</b><span>{usd(PACK_PRICE)} per folio · sample</span></button>
        </div>
      ) : (
        <div className="plates">
          {mine.map(p => {
            const s = STONES[p.stone]; const t = tierOf(p.tier)
            return (
              <button type="button" key={p.id} className={`plate-card t-${p.tier} s-${p.status}`} onClick={() => setOpen(p.id)}>
                <span className="pc-no">Plate {plateNo(p.id)}<i>{t.numeral}</i></span>
                <span className="pc-img"><Thumb k={p.stone} /></span>
                <span className="pc-name">{s.name}</span>
                <span className="pc-spec">{p.carat.toFixed(2)} ct · {s.treatmentShort}</span>
                <span className="pc-foot"><b>{usd(p.appraised)}</b><em>{statusLabel(p)}</em></span>
              </button>
            )
          })}
        </div>
      )}

      {sel && (
        <Sheet kicker={`${tierOf(sel.tier).name} tier · ${statusLabel(sel)}`} title={STONES[sel.stone].name} onClose={() => setOpen(null)} wide>
          <div className="viewer">
            <div className="viewer-stage">
              <Caustics colors={STONES[sel.stone].hue} power={0.9} spectral={sel.tier === 'museum' ? 0.5 : 0.15} />
              <Stone k={sel.stone} />
            </div>
            <div className="viewer-side">
              <Dossier plate={sel} />
              <Actions plate={sel} />
            </div>
          </div>
        </Sheet>
      )}
    </div>
  )
}
