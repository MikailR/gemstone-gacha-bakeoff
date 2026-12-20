import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { TIERS, usd, type Stone, type TierId } from '../data'

export function Sample({ children = 'Illustrative sample data' }: { children?: ReactNode }) {
  return <span className="sample">{children}</span>
}

export function TierMark({ tier, small = false }: { tier: TierId; small?: boolean }) {
  const n = { collector: 1, fine: 2, exceptional: 3, museum: 4 }[tier]
  return (
    <span className={`tiermark t-${tier} ${small ? 'sm' : ''}`}>
      <span className="pips" aria-hidden="true">
        {[1, 2, 3, 4].map(i => <i key={i} className={i <= n ? 'on' : ''} />)}
      </span>
      {TIERS[tier].label} tier
    </span>
  )
}

export function Monogram({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="monogram">
      <path d="M20 2 38 20 20 38 2 20Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M12.5 13.5 20 28l7.5-14.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
      <path d="M10.5 13.5h4M25.5 13.5h4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function Modal({ title, eyebrow, onClose, children, wide = false }: {
  title: string; eyebrow?: string; onClose: () => void; children: ReactNode; wide?: boolean
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  return (
    <div className="modal-scrim" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal paper ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <div>
            {eyebrow && <div className="eyebrow ink">{eyebrow}</div>}
            <h2>{title}</h2>
          </div>
          <button className="iconbtn ink" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        {children}
      </div>
    </div>
  )
}

/** The gemmological dossier — a catalogue page. All values are mock. */
export function Dossier({ stone, compact = false }: { stone: Stone; compact?: boolean }) {
  const rows: [string, string][] = [
    ['Species', stone.species],
    ['Variety', stone.variety],
    ['Weight', `${stone.carat.toFixed(2)} ct`],
    ['Origin', stone.origin],
    ['Treatment', stone.treatment],
    ['Cut', stone.cut],
    ['Dimensions', stone.dims],
    ['Clarity', stone.clarity],
    ['Colour', stone.color],
  ]
  return (
    <div className={`dossier ${compact ? 'compact' : ''}`}>
      <dl className="spec">
        {rows.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <div className="dossier-foot">
        <div>
          <span className="k">Lab report · sample</span>
          <span className="mono">{stone.lab}-format No. {stone.reportNo}</span>
        </div>
        <div>
          <span className="k">Vault serial</span>
          <span className="mono">{stone.serial}</span>
        </div>
        <div>
          <span className="k">Custody · sample</span>
          <span className="mono">Geneva freeport, bay C-14</span>
        </div>
        <div>
          <span className="k">Appraised · sample</span>
          <span className="mono strong">{usd(stone.value)}</span>
        </div>
      </div>
      <p className="fine-print">
        Mock certificate metadata for a prototype. The lab name describes a report format only;
        no laboratory has examined or endorsed this stone.
      </p>
    </div>
  )
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
