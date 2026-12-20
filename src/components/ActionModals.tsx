import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Gavel, Send, ShieldCheck, Truck } from 'lucide-react'
import {
  FLOOR_RATE, LOT_PRICE, MY_PADDLE, OUTCOME_LABEL, SERIES_SIZE, TIERS, gemPlate, stoneById, usd, type Stone,
} from '../data'
import { useStore } from '../store'
import { useUI } from '../ui'
import { Dossier, Field, Modal, Sample, TierMark } from './bits'

function useRecord(stoneId: number) {
  const { state } = useStore()
  return state.records.find(r => r.stoneId === stoneId)
}

/* ───────────────────────── Detail (catalogue / vault) ───────────────────────── */
export function DetailModal({ stoneId, onClose }: { stoneId: number; onClose: () => void }) {
  const s = stoneById(stoneId)
  const rec = useRecord(stoneId)
  const { open } = useUI()
  const actionable = rec?.mine && (rec.outcome === 'held' || rec.outcome === 'vaulted')
  return (
    <Modal title={s.name} eyebrow={`Catalogue № ${String(s.id).padStart(3, '0')} · ${s.carat.toFixed(2)} ct`} onClose={onClose} wide>
      <div className="detail">
        <div className="detail-plate" style={{ ['--hue' as string]: s.hue }}>
          <img src={gemPlate(s.gem)} alt={`${s.name}, studio render`} />
          <TierMark tier={s.tier} />
          <p className="status-line">
            {rec
              ? <>Draw № {rec.draw} · Paddle {rec.paddle}{rec.mine ? ' (you)' : ''} · {OUTCOME_LABEL[rec.outcome]}</>
              : <>Still sealed in the room</>}
          </p>
        </div>
        <div>
          <p className="lede ink">{s.note}</p>
          <Dossier stone={s} compact />
          {actionable && (
            <div className="detail-actions">
              <button className="btn ink sm" onClick={() => open('buyback', s.id)}><Gavel size={15} /> Sell to the floor</button>
              <button className="btn ghost-ink sm" onClick={() => open('delivery', s.id)}><Truck size={15} /> Delivery</button>
              <button className="btn ghost-ink sm" onClick={() => open('share', s.id)}><Send size={15} /> Share</button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

/* ───────────────────────── Instant buyback ───────────────────────── */
export function BuybackModal({ stoneId, onClose }: { stoneId: number; onClose: () => void }) {
  const s = stoneById(stoneId)
  const { state, dispatch } = useStore()
  const { go } = useUI()
  const [done, setDone] = useState(false)
  const payout = s.value * FLOOR_RATE
  const net = payout - LOT_PRICE
  return (
    <Modal title={done ? 'Sold to the floor' : 'Sell to the standing floor bid'} eyebrow={`${s.name} · ${s.carat.toFixed(2)} ct · ${s.serial}`} onClose={onClose}>
      {!done ? (
        <>
          <div className="math">
            <div><span>Appraised value</span><span className="mono">{usd(s.value)}</span></div>
            <div><span>Standing floor bid</span><span className="mono">× {FLOOR_RATE * 100}%</span></div>
            <div className="total"><span>Paid to your balance</span><span className="mono">{usd(payout)}</span></div>
            <div className="sub"><span>Lot price you paid</span><span className="mono">{usd(-LOT_PRICE)}</span></div>
            <div className={`sub ${net >= 0 ? 'pos' : 'neg'}`}><span>Result on this lot</span><span className="mono">{net >= 0 ? '+' : ''}{usd(net)}</span></div>
          </div>
          <Sample>Sample figures · mock settlement</Sample>
          <p className="body ink">
            The syndicate’s floor settles at once and takes title to the stone.
            A hammer is final, so this cannot be undone.
          </p>
          <div className="modal-actions">
            <button className="btn ghost-ink" onClick={onClose}>Keep the stone</button>
            <button className="btn ink" onClick={() => { dispatch({ type: 'outcome', stoneId, outcome: 'floor' }); setDone(true) }}>
              <Gavel size={16} /> Sell for {usd(payout)}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="done">
            <span className="done-mark"><Check size={22} /></span>
            <p className="lede ink">{usd(payout)} credited. Your sample balance is now {usd(state.balance)}.</p>
            <p className="body ink">The ledger records Draw № {state.records.find(r => r.stoneId === stoneId)?.draw} as sold to the floor.</p>
          </div>
          <div className="modal-actions">
            <button className="btn ghost-ink" onClick={() => { onClose(); go('floor') }}>See the floor</button>
            <button className="btn ink" onClick={() => { onClose(); go('room'); window.dispatchEvent(new Event('vauclair:again')) }}>Open another lot</button>
          </div>
        </>
      )}
    </Modal>
  )
}

/* ───────────────────────── Insured delivery ───────────────────────── */
export function DeliveryModal({ stoneId, onClose }: { stoneId: number; onClose: () => void }) {
  const s = stoneById(stoneId)
  const { dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ name: '', street: '', city: '', country: 'Switzerland', sig: true })
  const [waybill] = useState(() => 'MV-DX-' + Math.floor(100000 + Math.random() * 899999))
  const valid = form.name.trim().length > 1 && form.street.trim().length > 3 && form.city.trim().length > 1
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value })
  return (
    <Modal title={step === 2 ? 'Dispatch arranged' : 'Request insured delivery'} eyebrow={`${s.name} · ${s.carat.toFixed(2)} ct · ${s.serial}`} onClose={onClose}>
      <ol className="steps" aria-label="Progress">
        {['Destination', 'Review', 'Dispatch'].map((l, i) => <li key={l} className={i <= step ? 'on' : ''}>{l}</li>)}
      </ol>
      {step === 0 && (
        <>
          <div className="form-grid">
            <Field label="Recipient"><input value={form.name} onChange={set('name')} placeholder="Full legal name" autoComplete="off" /></Field>
            <Field label="Street address"><input value={form.street} onChange={set('street')} placeholder="Street and number" autoComplete="off" /></Field>
            <Field label="City"><input value={form.city} onChange={set('city')} placeholder="City" autoComplete="off" /></Field>
            <Field label="Country">
              <select value={form.country} onChange={set('country')}>
                {['Switzerland', 'United Kingdom', 'United States', 'Singapore', 'United Arab Emirates', 'Hong Kong SAR', 'France'].map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <p className="body ink">Mock form. Nothing you type leaves this browser tab.</p>
          <div className="modal-actions">
            <button className="btn ghost-ink" onClick={() => setForm({ ...form, name: 'A. Collector', street: '12 Quai du Mont-Blanc', city: 'Geneva' })}>Fill sample address</button>
            <button className="btn ink" disabled={!valid} onClick={() => setStep(1)}>Review dispatch</button>
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <div className="math">
            <div><span>Deliver to</span><span>{form.name}, {form.city}</span></div>
            <div><span>Carriage</span><span>Armoured courier, hand to hand</span></div>
            <div><span>Insured value</span><span className="mono">{usd(s.value)}</span></div>
            <div><span>Estimated transit</span><span>3 to 5 working days</span></div>
            <div className="total"><span>Carriage and insurance</span><span className="mono">Included</span></div>
          </div>
          <Sample>Sample terms · duties not modelled</Sample>
          <p className="body ink">
            Once the stone leaves the freeport, the standing floor bid no longer applies to it.
          </p>
          <div className="modal-actions">
            <button className="btn ghost-ink" onClick={() => setStep(0)}>Back</button>
            <button className="btn ink" onClick={() => { dispatch({ type: 'outcome', stoneId, outcome: 'delivery', waybill }); setStep(2) }}>
              <ShieldCheck size={16} /> Confirm dispatch
            </button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <div className="done">
            <span className="done-mark"><Truck size={20} /></span>
            <p className="lede ink">Your stone is being released from the vault.</p>
            <p className="body ink">Sample waybill <span className="mono">{waybill}</span></p>
          </div>
          <ul className="timeline">
            <li className="on"><b>Release authorised</b><span>Bay C-14, Geneva freeport</span></li>
            <li><b>Sealed and photographed</b><span>Tamper-evident case, dossier enclosed</span></li>
            <li><b>In transit</b><span>Armoured courier, insured in full</span></li>
            <li><b>Signed for</b><span>Photo ID and signature on receipt</span></li>
          </ul>
          <div className="modal-actions">
            <button className="btn ink" onClick={onClose}>Done</button>
          </div>
        </>
      )}
    </Modal>
  )
}

/* ───────────────────────── Share pull card ───────────────────────── */
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src
})

async function drawCard(cv: HTMLCanvasElement, s: Stone, draw: number) {
  const W = 1080, H = 1920
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')!
  const serif = '"Cormorant Garamond", Georgia, serif'
  const sans = '"Hanken Grotesk", system-ui, sans-serif'
  const mono = '"IBM Plex Mono", ui-monospace, monospace'
  try {
    await Promise.all([
      document.fonts.load(`500 96px ${serif}`), document.fonts.load(`italic 400 40px ${serif}`),
      document.fonts.load(`500 26px ${sans}`), document.fonts.load(`400 26px ${mono}`),
    ])
  } catch { /* fall back to system fonts */ }
  const img = await loadImg(gemPlate(s.gem))
  const brass = '#c8a964', ivory = '#efe8d8'
  const sp = (v: string) => { try { (c as any).letterSpacing = v } catch { /* older browsers */ } }

  c.fillStyle = '#0a0f0d'; c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(W / 2, 800, 0, W / 2, 800, 820)
  g.addColorStop(0, `rgba(${s.hue},0.42)`); g.addColorStop(0.5, `rgba(${s.hue},0.10)`); g.addColorStop(1, `rgba(${s.hue},0)`)
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + Math.sin(i * 12.9) * 0.3, w = 0.03 + (i % 3) * 0.03, len = 700 + (i % 4) * 130
    const rg = c.createRadialGradient(W / 2, 800, 0, W / 2, 800, len)
    const col = i % 4 === 0 ? '255,246,228' : s.hue
    rg.addColorStop(0, `rgba(${col},0.20)`); rg.addColorStop(1, `rgba(${col},0)`)
    c.fillStyle = rg; c.beginPath(); c.moveTo(W / 2, 800)
    c.lineTo(W / 2 + Math.cos(a - w) * len, 800 + Math.sin(a - w) * len)
    c.lineTo(W / 2 + Math.cos(a + w) * len, 800 + Math.sin(a + w) * len); c.closePath(); c.fill()
  }
  c.globalCompositeOperation = 'source-over'

  // frame
  c.strokeStyle = 'rgba(200,169,100,0.7)'; c.lineWidth = 2; c.strokeRect(48, 48, W - 96, H - 96)
  c.strokeStyle = 'rgba(200,169,100,0.25)'; c.lineWidth = 1; c.strokeRect(62, 62, W - 124, H - 124)

  // masthead
  c.textAlign = 'center'; c.fillStyle = brass
  c.save(); c.translate(W / 2, 150); c.strokeStyle = brass; c.lineWidth = 2
  c.beginPath(); c.moveTo(0, -34); c.lineTo(34, 0); c.lineTo(0, 34); c.lineTo(-34, 0); c.closePath(); c.stroke()
  c.lineWidth = 2.6; c.beginPath(); c.moveTo(-13, -11); c.lineTo(0, 15); c.lineTo(13, -11); c.stroke(); c.restore()
  sp('10px'); c.font = `500 30px ${sans}`; c.fillStyle = ivory; c.fillText('MAISON VAUCLAIR', W / 2 + 5, 244)
  sp('6px'); c.font = `400 21px ${sans}`; c.fillStyle = brass; c.fillText('SÉRIE I  ·  THE HUNDRED  ·  COLLECTOR PULL CARD', W / 2 + 3, 288)

  // stone
  c.save(); c.filter = 'blur(26px)'; c.fillStyle = `rgba(${s.hue},0.35)`
  c.beginPath(); c.ellipse(W / 2, 1150, 250, 34, 0, 0, Math.PI * 2); c.fill(); c.restore()
  c.drawImage(img, W / 2 - 370, 800 - 370, 740, 740)

  // title block
  sp('8px'); c.font = `500 26px ${sans}`; c.fillStyle = brass
  c.fillText(`${TIERS[s.tier].label.toUpperCase()} TIER  ·  ${TIERS[s.tier].count} OF ${SERIES_SIZE} IN THE SERIES`, W / 2 + 4, 1300)
  sp('0px')
  let size = 104
  do { c.font = `500 ${size}px ${serif}`; size -= 4 } while (c.measureText(s.name).width > W - 200 && size > 56)
  c.fillStyle = ivory; c.fillText(s.name, W / 2, 1410)
  c.font = `italic 400 42px ${serif}`; c.fillStyle = 'rgba(239,232,216,0.78)'
  c.fillText(`${s.carat.toFixed(2)} ct  ·  ${s.origin}  ·  ${s.treatment}`, W / 2, 1474)

  c.strokeStyle = 'rgba(200,169,100,0.45)'; c.lineWidth = 1
  c.beginPath(); c.moveTo(140, 1530); c.lineTo(W - 140, 1530); c.stroke()
  const cols: [string, string][] = [['APPRAISED · SAMPLE', usd(s.value)], ['DRAW', `№ ${draw} of ${SERIES_SIZE}`], ['PADDLE', MY_PADDLE]]
  cols.forEach(([k, v], i) => {
    const x = 140 + ((W - 280) / 3) * (i + 0.5)
    sp('4px'); c.font = `500 19px ${sans}`; c.fillStyle = brass; c.fillText(k, x + 2, 1586)
    sp('0px'); c.font = `500 52px ${serif}`; c.fillStyle = ivory; c.fillText(v, x, 1646)
  })
  c.beginPath(); c.moveTo(140, 1690); c.lineTo(W - 140, 1690); c.stroke()
  c.font = `400 23px ${mono}`; c.fillStyle = 'rgba(239,232,216,0.7)'
  c.fillText(`${s.serial}  ·  ${s.lab}-format report No. ${s.reportNo} (sample)`, W / 2, 1744)
  sp('3px'); c.font = `400 18px ${sans}`; c.fillStyle = 'rgba(239,232,216,0.45)'
  c.fillText('PROTOTYPE  ·  ILLUSTRATIVE SAMPLE DATA  ·  NO LAB ENDORSEMENT IMPLIED', W / 2 + 1, 1822)
  sp('0px')
}

export function ShareModal({ stoneId, onClose }: { stoneId: number; onClose: () => void }) {
  const s = stoneById(stoneId)
  const rec = useRecord(stoneId)
  const { toast } = useUI()
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const caption = `Draw № ${rec?.draw ?? '—'} of ${SERIES_SIZE} at Maison Vauclair: ${s.name}, ${s.carat.toFixed(2)} ct, ${s.treatment.toLowerCase()}. ${TIERS[s.tier].label} tier. (Prototype, sample data.)`

  useEffect(() => {
    let live = true
    drawCard(ref.current!, s, rec?.draw ?? 0).then(() => live && setReady(true)).catch(() => live && setReady(true))
    return () => { live = false }
  }, [s, rec?.draw])

  const download = () => {
    const a = document.createElement('a')
    a.download = `vauclair-pull-${s.serial.replace(/·/g, '-')}.png`
    a.href = ref.current!.toDataURL('image/png')
    a.click()
    toast('Pull card saved as a PNG.')
  }
  const copyImage = async () => {
    try {
      const blob: Blob = await new Promise((res, rej) => ref.current!.toBlob(b => (b ? res(b) : rej()), 'image/png'))
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast('Pull card copied to the clipboard.')
    } catch {
      try { await navigator.clipboard.writeText(caption); toast('Image copy is blocked here, so the caption was copied.') }
      catch { toast('Clipboard is unavailable. Use Download instead.') }
    }
  }
  const copyCaption = async () => {
    try { await navigator.clipboard.writeText(caption); toast('Caption copied.') } catch { toast('Clipboard is unavailable in this browser.') }
  }

  return (
    <Modal title="Collector pull card" eyebrow="Share · 1080 × 1920, made for stories" onClose={onClose} wide>
      <div className="share">
        <div className={`share-card ${ready ? 'ready' : ''}`}>
          <canvas ref={ref} aria-label={`Pull card for ${s.name}`} />
        </div>
        <div className="share-side">
          <p className="lede ink">A vertical card for stories and group chats, drawn in your browser.</p>
          <blockquote className="caption">{caption}</blockquote>
          <div className="share-actions">
            <button className="btn ink" onClick={download} disabled={!ready}><Download size={16} /> Download PNG</button>
            <button className="btn ghost-ink" onClick={copyImage} disabled={!ready}><Copy size={16} /> Copy image</button>
            <button className="btn ghost-ink" onClick={copyCaption}><Copy size={16} /> Copy caption</button>
          </div>
          <Sample>The card carries its own sample-data notice</Sample>
        </div>
      </div>
    </Modal>
  )
}
