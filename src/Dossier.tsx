import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BUYBACK_RATE, PACK_PRICE, SPRITE, STONES, asset, plateNo, tierOf, usd, type Plate } from './data'
import { useStore } from './store'
import { SPECTRUM, rgba } from './optics'

export function Sheet({ title, kicker, onClose, children, wide = false }: { title: string; kicker: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  return (
    <div className="sheet-veil" onPointerDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`sheet ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <div><p className="eyebrow">{kicker}</p><h3>{title}</h3></div>
          <button type="button" className="x" onClick={onClose} aria-label="Close">Close</button>
        </header>
        {children}
      </div>
    </div>
  )
}

export function Dossier({ plate }: { plate: Plate }) {
  const s = STONES[plate.stone]; const t = tierOf(plate.tier)
  const rows: [string, ReactNode][] = [
    ['Species', s.species],
    ['Variety', s.variety],
    ['Weight', `${plate.carat.toFixed(2)} ct`],
    ['Measurements', plate.dims],
    ['Cut', s.cut],
    ['Colour', s.colour],
    ['Clarity', s.clarity],
    ['Origin', s.origin],
    ['Treatment', s.treatment],
    ['Report ref.', <><span className="mono">{plate.report}</span><small>{s.lab} format · sample, not issued by any lab</small></>],
    ['Vault serial', <><span className="mono">{plate.serial}</span><small>Geneva Freeport, insured custody · sample</small></>],
    ['Appraised', <><b>{usd(plate.appraised)}</b><small>illustrative sample value</small></>],
  ]
  return (
    <section className="dossier">
      <header>
        <div>
          <p className="eyebrow">Gemmological dossier</p>
          <h2>Plate {plateNo(plate.id)} <em>— {t.name} tier</em></h2>
        </div>
        <span className="stamp">Sample<br />data</span>
      </header>
      <dl>
        {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
    </section>
  )
}

const STATUS: Record<string, string> = {
  undecided: 'Awaiting your decision',
  vaulted: 'Vaulted in Geneva',
  sold: 'Sold back at 85%',
  transit: 'Insured dispatch booked',
  sealed: 'Sealed', gone: 'Drawn',
}
export const statusLabel = (p: Plate) => STATUS[p.status]

export function Actions({ plate, onVault }: { plate: Plate; onVault?: () => void }) {
  const { dispatch } = useStore()
  const [sheet, setSheet] = useState<null | 'buyback' | 'delivery' | 'share'>(null)
  const st = plate.status
  const payout = Math.round(plate.appraised * BUYBACK_RATE)
  return (
    <section className="actions">
      {st !== 'undecided' && (
        <p className={`status-line s-${st}`}>
          <i />{STATUS[st]}
          {st === 'vaulted' && onVault && <button type="button" className="link" onClick={onVault}>View collection</button>}
          {st === 'sold' && <span>{usd(payout)} credited</span>}
        </p>
      )}
      <div className="action-grid">
        {st === 'undecided' && (
          <button type="button" className="btn solid" onClick={() => dispatch({ type: 'keep', id: plate.id })}>
            <b>Vault &amp; keep</b><span>Stays in insured custody</span>
          </button>
        )}
        {(st === 'undecided' || st === 'vaulted') && (
          <>
            <button type="button" className="btn line" onClick={() => setSheet('buyback')}>
              <b>Instant buyback</b><span>{usd(payout)} · 85% sample</span>
            </button>
            <button type="button" className="btn line" onClick={() => setSheet('delivery')}>
              <b>Insured delivery</b><span>Armoured courier, signed</span>
            </button>
          </>
        )}
        <button type="button" className="btn line" onClick={() => setSheet('share')}>
          <b>Share pull</b><span>9:16 collector card</span>
        </button>
      </div>
      {sheet === 'buyback' && <Buyback plate={plate} onClose={() => setSheet(null)} />}
      {sheet === 'delivery' && <Delivery plate={plate} onClose={() => setSheet(null)} />}
      {sheet === 'share' && <Share plate={plate} onClose={() => setSheet(null)} />}
    </section>
  )
}

function Buyback({ plate, onClose }: { plate: Plate; onClose: () => void }) {
  const { state, dispatch } = useStore()
  const [done, setDone] = useState(false)
  const payout = Math.round(plate.appraised * BUYBACK_RATE)
  const net = payout - PACK_PRICE
  const s = STONES[plate.stone]
  return (
    <Sheet kicker={`Plate ${plateNo(plate.id)} · ${s.name}`} title={done ? 'Sold back to the pool.' : 'Instant buyback'} onClose={onClose}>
      <table className="math">
        <tbody>
          <tr><th>Appraised value</th><td>{usd(plate.appraised)}</td></tr>
          <tr><th>Buyback rate</th><td>× {Math.round(BUYBACK_RATE * 100)}%</td></tr>
          <tr className="sum"><th>Paid to sample credit</th><td>{usd(payout)}</td></tr>
          <tr><th>Folio price paid</th><td>{usd(-PACK_PRICE)}</td></tr>
          <tr className={net >= 0 ? 'pos' : 'neg'}><th>Net on this folio</th><td>{net >= 0 ? '+' : ''}{usd(net)}</td></tr>
        </tbody>
      </table>
      {done ? (
        <>
          <p className="sheet-note ok">{usd(payout)} credited. Sample credit now stands at {usd(state.credit)}. The stone returns to the series pool.</p>
          <button type="button" className="btn solid wide" onClick={onClose}>Done</button>
        </>
      ) : (
        <>
          <p className="sheet-note">The liquidity pool buys the stone at once and it leaves your collection. All figures are illustrative sample data; no money moves in this prototype.</p>
          <div className="sheet-cta">
            <button type="button" className="btn ghost" onClick={onClose}>Keep the stone</button>
            <button type="button" className="btn solid" onClick={() => { dispatch({ type: 'sell', id: plate.id }); setDone(true) }}>Sell back for {usd(payout)}</button>
          </div>
        </>
      )}
    </Sheet>
  )
}

function Delivery({ plate, onClose }: { plate: Plate; onClose: () => void }) {
  const { dispatch } = useStore()
  const [done, setDone] = useState(false)
  const [name, setName] = useState('')
  const [dest, setDest] = useState('Zürich, Switzerland')
  const s = STONES[plate.stone]
  const fee = Math.max(180, Math.round(plate.appraised * 0.006))
  const steps = ['Released from the vault under dual control', 'Weighed and sealed on camera', 'Armoured courier, insured to full appraisal', 'Handed over against ID and signature']
  return (
    <Sheet kicker={`Plate ${plateNo(plate.id)} · ${s.name}`} title={done ? 'Dispatch is booked.' : 'Insured delivery'} onClose={onClose}>
      {done ? (
        <>
          <ol className="track">{steps.map((x, i) => <li key={x} className={i === 0 ? 'on' : ''}><i>{String(i + 1).padStart(2, '0')}</i>{x}</li>)}</ol>
          <p className="sheet-note ok">Reference <span className="mono">SAMPLE-DSP-{plate.serial.slice(-3)}</span> · to {name || 'the named recipient'}, {dest}. Estimated 3–5 working days. This is a mock dispatch.</p>
          <button type="button" className="btn solid wide" onClick={onClose}>Done</button>
        </>
      ) : (
        <form onSubmit={e => { e.preventDefault(); dispatch({ type: 'ship', id: plate.id }); setDone(true) }}>
          <div className="fields two">
            <label><span>Recipient</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Full legal name" required /></label>
            <label><span>Destination</span>
              <select value={dest} onChange={e => setDest(e.target.value)}>
                {['Zürich, Switzerland', 'London, United Kingdom', 'New York, United States', 'Singapore', 'Dubai, UAE', 'Hong Kong SAR'].map(d => <option key={d}>{d}</option>)}
              </select>
            </label>
          </div>
          <table className="math">
            <tbody>
              <tr><th>Insured value in transit</th><td>{usd(plate.appraised)}</td></tr>
              <tr><th>Courier and insurance</th><td>{usd(fee)}</td></tr>
              <tr><th>Estimated arrival</th><td>3–5 working days</td></tr>
            </tbody>
          </table>
          <p className="sheet-note">Once a stone leaves the vault the 85% buyback no longer applies. Fees are illustrative sample data and nothing is charged here.</p>
          <div className="sheet-cta">
            <button type="button" className="btn ghost" onClick={onClose}>Not now</button>
            <button type="submit" className="btn solid">Book insured dispatch</button>
          </div>
        </form>
      )}
    </Sheet>
  )
}

// ---------------------------------------------------------------- share card
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src })

export async function drawCard(cv: HTMLCanvasElement, plate: Plate) {
  const s = STONES[plate.stone]; const t = tierOf(plate.tier)
  const W = 1080, H = 1920
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')!
  const light = plate.tier === 'museum'
  const ink = light ? '#14110e' : '#f1ece2', dim = light ? 'rgba(20,17,14,.58)' : 'rgba(241,236,226,.6)'
  const serif = '"Bodoni Moda Variable", "Bodoni MT", Didot, serif'
  const sans = '"Instrument Sans Variable", system-ui, sans-serif'
  const mono = '"IBM Plex Mono", ui-monospace, monospace'
  try {
    await Promise.all([`400 100px ${serif}`, `italic 400 100px ${serif}`, `500 30px ${sans}`, `400 24px ${mono}`].map(f => document.fonts.load(f)))
  } catch { /* draw with fallbacks */ }
  const img = await loadImg(asset(`${plate.stone}.webp`))
  const sp = (px: number) => { try { (c as unknown as { letterSpacing: string }).letterSpacing = `${px}px` } catch { /* older engines */ } }

  c.fillStyle = light ? '#efeae0' : '#0a0908'; c.fillRect(0, 0, W, H)
  const cx = W / 2, cy = 800
  // caustic field
  let seed = plate.id * 977 + 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  c.save()
  c.globalCompositeOperation = light ? 'multiply' : 'lighter'
  const g0 = c.createRadialGradient(cx, cy, 60, cx, cy, 620)
  g0.addColorStop(0, rgba(s.hue[0], light ? 0.5 : 0.42)); g0.addColorStop(1, rgba(s.hue[0], 0))
  c.fillStyle = g0; c.fillRect(0, 0, W, H)
  const spectral = plate.tier === 'museum' ? 0.5 : plate.tier === 'exceptional' ? 0.3 : 0.08
  for (let i = 0; i < 84; i++) {
    const a = rnd() * Math.PI * 2, r0 = 250 + rnd() * 110, r1 = r0 + 120 + rnd() * 420, ww = 6 + rnd() * 26
    const k = rnd(); const col = k < spectral ? SPECTRUM[Math.floor(rnd() * SPECTRUM.length)] : k < 0.75 ? s.hue[0] : s.hue[1]
    const al = (0.12 + rnd() * 0.5) * (light ? 0.8 : 1)
    const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0, x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1
    const g = c.createLinearGradient(x0, y0, x1, y1)
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.2, rgba(col, al)); g.addColorStop(1, rgba(col, 0))
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0)
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2
    c.quadraticCurveTo(mx - Math.sin(a) * ww, my + Math.cos(a) * ww, x1, y1)
    c.quadraticCurveTo(mx + Math.sin(a) * ww, my - Math.cos(a) * ww, x0, y0); c.fill()
  }
  c.restore()
  // the blade of light
  const bl = c.createLinearGradient(0, 250, 0, cy - 200)
  bl.addColorStop(0, light ? 'rgba(20,17,14,0)' : 'rgba(255,250,240,0)'); bl.addColorStop(1, light ? 'rgba(20,17,14,.5)' : 'rgba(255,250,240,.85)')
  c.fillStyle = bl; c.fillRect(cx - 1, 250, 2, cy - 450)
  // stone
  const fw = img.width / SPRITE.cols, fh = img.height / SPRITE.rows, f = 3
  const size = 700
  c.drawImage(img, (f % SPRITE.cols) * fw, Math.floor(f / SPRITE.cols) * fh, fw, fh, cx - size / 2, cy - size / 2, size, size)

  c.textAlign = 'center'; c.fillStyle = ink
  sp(14); c.font = `500 30px ${sans}`; c.fillText('TABLE & CULET', cx + 7, 150)
  sp(5); c.font = `400 25px ${mono}`; c.fillStyle = dim; c.fillText('MONOGRAPH Nº 07 — THE DARKROOM SERIES', cx + 2, 200)
  c.fillText(`PLATE ${plateNo(plate.id)} / 100   ·   ${t.numeral} — ${t.name.toUpperCase()} TIER`, cx + 2, 1290)
  sp(0); c.fillStyle = ink
  let fs = 124; c.font = `400 ${fs}px ${serif}`
  while (c.measureText(s.name).width > 940 && fs > 60) { fs -= 4; c.font = `400 ${fs}px ${serif}` }
  c.fillText(s.name, cx, 1425)
  c.font = `400 36px ${sans}`; c.fillStyle = dim
  c.fillText(`${plate.carat.toFixed(2)} ct  ·  ${s.treatmentShort}  ·  ${s.origin.split(',')[0]}`, cx, 1492)
  const rule = c.createLinearGradient(cx - 300, 0, cx + 300, 0)
  SPECTRUM.forEach((col, i) => rule.addColorStop(i / (SPECTRUM.length - 1), col))
  c.fillStyle = rule; c.fillRect(cx - 300, 1548, 600, 2)
  c.fillStyle = ink; c.font = `italic 400 92px ${serif}`; c.fillText(usd(plate.appraised), cx, 1668)
  sp(4); c.font = `400 25px ${mono}`; c.fillStyle = dim
  c.fillText('APPRAISED · ILLUSTRATIVE SAMPLE VALUE', cx + 2, 1716)
  c.fillText(`${plate.report}  ·  ${plate.serial}`, cx + 2, 1810)
  c.fillText('PROTOTYPE · SAMPLE DATA · NOT AN OFFER', cx + 2, 1848)
  sp(0)
}

function Share({ plate, onClose }: { plate: Plate; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const [msg, setMsg] = useState('')
  const [ready, setReady] = useState(false)
  const s = STONES[plate.stone]; const t = tierOf(plate.tier)
  const caption = `Plate ${plateNo(plate.id)}/100 — ${s.name}, ${plate.carat.toFixed(2)} ct, ${s.treatmentShort.toLowerCase()}. ${t.name} tier, pulled in the darkroom at Table & Culet. (Prototype · sample data)`
  useEffect(() => { if (cv.current) drawCard(cv.current, plate).then(() => setReady(true)).catch(() => setMsg('Could not draw the card.')) }, [plate])
  const blob = () => new Promise<Blob | null>(res => cv.current!.toBlob(res, 'image/png'))
  const download = async () => {
    const b = await blob(); if (!b) return
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `table-culet-plate-${plateNo(plate.id)}.png`; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); setMsg('Saved as PNG, 1080 × 1920.')
  }
  const copyImg = async () => {
    try {
      const b = await blob(); if (!b) throw new Error()
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); setMsg('Card image copied.')
    } catch { setMsg('Image copy is blocked here. Use download instead.') }
  }
  const copyText = async () => {
    try { await navigator.clipboard.writeText(caption); setMsg('Caption copied.') } catch { setMsg('Copy is blocked in this browser.') }
  }
  return (
    <Sheet kicker="Collector pull card · 9:16" title="Share this pull" onClose={onClose} wide>
      <div className="share">
        <div className={`card-frame ${ready ? 'ready' : ''}`}><canvas ref={cv} aria-label="Collector pull card preview" /></div>
        <div className="share-side">
          <p className="caption-box">{caption}</p>
          <div className="share-btns">
            <button type="button" className="btn solid" onClick={download}>Download PNG</button>
            <button type="button" className="btn line" onClick={copyImg}>Copy image</button>
            <button type="button" className="btn line" onClick={copyText}>Copy caption</button>
          </div>
          <p className="sheet-note" aria-live="polite">{msg || 'Sized for stories and reels. Values on the card are marked as sample.'}</p>
        </div>
      </div>
    </Sheet>
  )
}
