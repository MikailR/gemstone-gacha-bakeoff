import { useEffect, useRef, useState } from 'react';
import { BUYBACK_RATE, GEM_HUE, PACK_PRICE, SERIES, TIERS, pad3, plate, serialOf, shortTreatment, usd } from '../data';
import { useStore, type Owned } from '../store';
import { chime, clack } from '../audio';
import { Icon, Sample, Sheet, Steps } from './ui';

const DELIVERY_FEE = 180;

export function BuybackSheet({ o, onClose }: { o: Owned; onClose: () => void }) {
  const { s, dispatch } = useStore();
  const [done, setDone] = useState(false);
  const pay = o.stone.value * BUYBACK_RATE;
  const net = pay - PACK_PRICE;
  return (
    <Sheet kicker="Instant buyback · illustrative sample terms" title={done ? 'Sale confirmed' : 'Sell this stone back to the reserve'} onClose={onClose}>
      {!done ? (
        <>
          <dl className="math">
            <div><dt>Appraised value <Sample>sample</Sample></dt><dd>{usd(o.stone.value)}</dd></div>
            <div><dt>Buyback rate</dt><dd>× {Math.round(BUYBACK_RATE * 100)}%</dd></div>
            <div className="math-total"><dt>Paid to your balance now</dt><dd>{usd(pay)}</dd></div>
            <div className="math-sub"><dt>Cassette price paid</dt><dd>− {usd(PACK_PRICE)}</dd></div>
            <div className="math-sub"><dt>Net result on this cassette</dt><dd className={net >= 0 ? 'pos' : 'neg'}>{net >= 0 ? '+ ' : '− '}{usd(Math.abs(net))}</dd></div>
          </dl>
          <p className="fine">The stone never leaves the vault: title passes to the Série {SERIES.no} liquidity reserve and the stone is re-certified for a later series. A buyback is final.</p>
          <div className="sheet-actions">
            <button className="btn ghost" onClick={onClose}>Keep the stone</button>
            <button className="btn solid" onClick={() => { dispatch({ type: 'sell', uid: o.stone.uid }); clack(); setDone(true); }}>Confirm sale · {usd(pay)}</button>
          </div>
        </>
      ) : (
        <div className="confirm">
          <div className="confirm-seal"><Icon n="check" s={26} /></div>
          <p className="confirm-big">{usd(pay)} credited</p>
          <p className="fine">Mock balance is now {usd(s.balance)}. {o.stone.name}, {serialOf(o.door)}, has returned to the reserve.</p>
          <div className="sheet-actions"><button className="btn solid" onClick={onClose}>Done</button></div>
        </div>
      )}
    </Sheet>
  );
}

export function DeliverySheet({ o, onClose }: { o: Owned; onClose: () => void }) {
  const { dispatch } = useStore();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: 'A. Collector', line: '14 Quai du Mont-Blanc', city: '1201 Genève', country: 'Switzerland' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const ref = useRef(`ARV-TR-${Math.floor(100000 + Math.random() * 899999)}`);
  return (
    <Sheet kicker="Insured delivery · mock dispatch flow" title={['Where should it travel?', 'Review the consignment', 'Dispatch scheduled'][step]} onClose={onClose}>
      <Steps items={['Address', 'Review', 'Dispatch']} at={step} />
      {step === 0 && (
        <>
          <div className="form">
            <label className="span2">Recipient<input value={f.name} onChange={set('name')} /></label>
            <label className="span2">Street address<input value={f.line} onChange={set('line')} /></label>
            <label>Postcode & city<input value={f.city} onChange={set('city')} /></label>
            <label>Country<input value={f.country} onChange={set('country')} /></label>
          </div>
          <p className="fine">Prototype only. Nothing is stored or sent, and no courier is booked.</p>
          <div className="sheet-actions"><button className="btn solid" onClick={() => setStep(1)}>Continue <Icon n="arrow" s={16} /></button></div>
        </>
      )}
      {step === 1 && (
        <>
          <dl className="math">
            <div><dt>Stone</dt><dd>{o.stone.name} · {o.stone.carat.toFixed(2)} ct</dd></div>
            <div><dt>Vault serial</dt><dd className="mono">{serialOf(o.door)}</dd></div>
            <div><dt>Deliver to</dt><dd>{f.name}, {f.city}</dd></div>
            <div><dt>Service</dt><dd>Armoured courier, signature</dd></div>
            <div><dt>Transit cover <Sample>sample</Sample></dt><dd>{usd(o.stone.value)}</dd></div>
            <div className="math-total"><dt>Dispatch fee <Sample>sample</Sample></dt><dd>{usd(DELIVERY_FEE)}</dd></div>
          </dl>
          <p className="fine">Once a stone leaves the vault it is no longer eligible for instant buyback. Duties and taxes at destination are not included.</p>
          <div className="sheet-actions">
            <button className="btn ghost" onClick={() => setStep(0)}>Back</button>
            <button className="btn solid" onClick={() => { dispatch({ type: 'dispatch', uid: o.stone.uid, fee: DELIVERY_FEE }); clack(); setStep(2); }}>Release from vault</button>
          </div>
        </>
      )}
      {step === 2 && (
        <div className="confirm">
          <p className="confirm-big mono">{ref.current}</p>
          <ol className="track">
            <li className="now"><b>Release authorised</b><span>Vault seal broken under dual control</span></li>
            <li><b>Collected by armoured courier</b><span>Next business day, Geneva freeport</span></li>
            <li><b>In insured transit</b><span>Tamper-evident case, sealed with your serial</span></li>
            <li><b>Hand delivery with ID check</b><span>Estimated 3–5 business days</span></li>
          </ol>
          <div className="sheet-actions"><button className="btn solid" onClick={onClose}>Done</button></div>
        </div>
      )}
    </Sheet>
  );
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

/** Draws the 1080 × 1920 Collector Pull Card. */
async function drawCard(cv: HTMLCanvasElement, o: Owned) {
  const W = 1080, H = 1920, st = o.stone, tier = TIERS[st.tier], hue = GEM_HUE[st.gem];
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  await Promise.all([document.fonts.load('500 120px "Bodoni Moda Variable"'), document.fonts.load('italic 400 60px "Bodoni Moda Variable"'), document.fonts.load('500 30px "Inter Tight Variable"'), document.fonts.load('400 26px "IBM Plex Mono"')]).catch(() => 0);
  const serif = '"Bodoni Moda Variable", Didot, Georgia, serif', sans = '"Inter Tight Variable", Helvetica, Arial, sans-serif', mono = '"IBM Plex Mono", ui-monospace, monospace';
  c.fillStyle = '#0b0a09'; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = 800;
  const n = parseInt(hue.slice(1), 16), rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  let g = c.createRadialGradient(cx, cy, 0, cx, cy, 900);
  g.addColorStop(0, `rgba(${rgb},.34)`); g.addColorStop(0.45, `rgba(${rgb},.08)`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  let seed = st.carat * 1000 + o.door;
  const rnd = () => ((seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
  const rays = st.tier === 'grail' ? 34 : st.tier === 'exceptional' ? 26 : 18;
  for (let i = 0; i < rays; i++) {
    const a = rnd() * Math.PI * 2, w = 0.01 + rnd() * 0.035, L = 500 + rnd() * 700, white = rnd() > 0.6;
    const gr = c.createLinearGradient(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L);
    const col = white ? '255,246,232' : rgb, al = 0.1 + rnd() * 0.22;
    gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.2, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gr; c.beginPath(); c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a - w) * L, cy + Math.sin(a - w) * L); c.lineTo(cx + Math.cos(a + w) * L, cy + Math.sin(a + w) * L); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  g = c.createRadialGradient(cx, cy + 300, 0, cx, cy + 300, 420);
  g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.translate(0, cy + 300); c.scale(1, 0.16); c.translate(0, -(cy + 300)); c.fillStyle = g; c.fillRect(0, 0, W, H * 4); c.restore();
  try { const img = await loadImg(plate(st.gem)); c.drawImage(img, cx - 410, cy - 410, 820, 820); } catch { /* render missing */ }

  const brass = '#c9b38a', bone = '#ece5d6', mute = '#9b9485';
  c.strokeStyle = 'rgba(201,179,138,.55)'; c.lineWidth = 2; c.strokeRect(44, 44, W - 88, H - 88);
  c.strokeStyle = 'rgba(201,179,138,.2)'; c.strokeRect(58, 58, W - 116, H - 116);
  const sp = (txt: string, x: number, y: number, track: number, align: CanvasTextAlign = 'center') => {
    (c as any).letterSpacing = `${track}px`; c.textAlign = align; c.fillText(txt, x + (align === 'center' ? track / 2 : 0), y); (c as any).letterSpacing = '0px';
  };
  c.fillStyle = bone; c.font = `500 64px ${serif}`; sp('ARVÈNE', cx, 190, 22);
  c.fillStyle = brass; c.font = `500 22px ${sans}`; sp('COFFRE PRIVÉ · GENÈVE', cx, 236, 7);
  c.fillStyle = mute; c.font = `400 24px ${mono}`; sp(`SÉRIE ${SERIES.no} · CASSETTE Nº ${pad3(o.door)} / ${SERIES.size}`, cx, 318, 3);

  c.fillStyle = brass; c.font = `500 26px ${sans}`; sp(`${tier.mark} · ${tier.name.toUpperCase()} — ${tier.fr.toUpperCase()}`, cx, 1290, 8);
  c.fillStyle = bone; let size = 118; c.font = `500 ${size}px ${serif}`;
  while (c.measureText(st.name).width > W - 200 && size > 60) { size -= 4; c.font = `500 ${size}px ${serif}`; }
  c.textAlign = 'center'; c.fillText(st.name, cx, 1420);
  c.font = `italic 400 50px ${serif}`; c.fillStyle = '#d8cfbd';
  c.fillText(`${st.carat.toFixed(2)} carats · ${st.origin.split(',')[0].split(' (')[0]}`, cx, 1500);
  c.strokeStyle = 'rgba(236,229,214,.22)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(150, 1570); c.lineTo(W - 150, 1570); c.stroke();
  const cols: [string, string][] = [['APPRAISED · SAMPLE', usd(st.value)], ['TREATMENT', shortTreatment(st.treatment)], ['VAULT SERIAL', serialOf(o.door)]];
  cols.forEach(([k, v], i) => {
    const x = 150 + ((W - 300) / 3) * (i + 0.5);
    c.fillStyle = mute; c.font = `500 19px ${sans}`; sp(k, x, 1626, 4);
    c.fillStyle = bone; let fs = 34; c.font = `400 ${fs}px ${mono}`;
    while (c.measureText(v).width > (W - 300) / 3 - 20 && fs > 18) { fs -= 2; c.font = `400 ${fs}px ${mono}`; }
    c.textAlign = 'center'; c.fillText(v, x, 1680);
  });
  c.fillStyle = 'rgba(155,148,133,.85)'; c.font = `400 20px ${sans}`;
  sp('Concept prototype · all values and references are illustrative sample data', cx, 1800, 1);
}

export function ShareSheet({ o, onClose }: { o: Owned; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const st = o.stone;
  const caption = `Signed out cassette Nº ${pad3(o.door)} of Arvène Série ${SERIES.no}: ${st.name}, ${st.carat.toFixed(2)} ct, ${st.origin.split(' (')[0]}. ${TIERS[st.tier].name} tier, ${usd(st.value)} appraised (illustrative sample).`;
  useEffect(() => { if (cv.current) void drawCard(cv.current, o).then(() => { setReady(true); chime(0); }); }, [o]);
  const download = () => {
    const a = document.createElement('a');
    a.download = `arvene-${serialOf(o.door).toLowerCase()}.png`; a.href = cv.current!.toDataURL('image/png'); a.click();
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(caption); } catch {
      const t = document.createElement('textarea'); t.value = caption; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Sheet kicker="Collector Pull Card · 1080 × 1920" title="Share this pull" onClose={onClose} wide>
      <div className="share">
        <div className={`share-card${ready ? ' ready' : ''}`}><canvas ref={cv} aria-label="Collector pull card preview" /></div>
        <div className="share-side">
          <p className="share-caption">{caption}</p>
          <div className="share-btns">
            <button className="btn solid" onClick={download}><Icon n="download" s={16} />Download PNG</button>
            <button className="btn ghost" onClick={copy}><Icon n={copied ? 'check' : 'copy'} s={16} />{copied ? 'Caption copied' : 'Copy caption'}</button>
          </div>
          <p className="fine">Sized for stories and reels. The card states that every figure is illustrative sample data.</p>
        </div>
      </div>
    </Sheet>
  );
}
