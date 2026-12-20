import { useMemo, useRef, useState } from 'react';
import { TIERS, usd, type GemKey, type TierId } from '../data';
import { clack } from '../audio';
import { GemSprite } from './GemViewer';
import { Icon, Sample, Steps, TierMark } from './ui';

const SPECIES: { key: GemKey; label: string; base: number }[] = [
  { key: 'ruby', label: 'Ruby', base: 5200 }, { key: 'sapphire', label: 'Blue sapphire', base: 3000 },
  { key: 'emerald', label: 'Emerald', base: 3400 }, { key: 'paraiba', label: 'Paraíba tourmaline', base: 5600 },
  { key: 'padparadscha', label: 'Padparadscha sapphire', base: 4200 }, { key: 'alexandrite', label: 'Alexandrite', base: 4600 },
  { key: 'spinel', label: 'Spinel', base: 1700 }, { key: 'topaz', label: 'Imperial topaz', base: 650 },
];
const ORIGIN = [['classic', 'Classic origin', 1.7], ['recognised', 'Recognised origin', 1], ['open', 'Origin undetermined', 0.7]] as const;
const TREAT = [['none', 'No treatment', 1.55], ['minor', 'Traditional heat / minor oil', 1], ['major', 'Significant enhancement', 0.45]] as const;
const LABS = ['GIA-style report', 'Gübelin-style report', 'SSEF-style report', 'No report yet'];
const FEE = 0.08, INTAKE = 250;

export function Consign() {
  const [sp, setSp] = useState<GemKey>('ruby');
  const [ct, setCt] = useState(2.1);
  const [origin, setOrigin] = useState<string>('classic');
  const [treat, setTreat] = useState<string>('none');
  const [lab, setLab] = useState(LABS[1]);
  const [ref, setRef] = useState('');
  const [sent, setSent] = useState(false);
  const intake = useRef(`ARV-IN-${Math.floor(10000 + Math.random() * 89999)}`);

  const q = useMemo(() => {
    const base = SPECIES.find((x) => x.key === sp)!.base;
    const mid = base * Math.pow(ct, 1.35) * ORIGIN.find((x) => x[0] === origin)![2] * TREAT.find((x) => x[0] === treat)![2] * (lab === LABS[3] ? 0.8 : 1);
    const round = (n: number) => Math.round(n / 50) * 50;
    const tier: TierId = mid < 5500 ? 'collector' : mid < 13000 ? 'fine' : mid < 45000 ? 'exceptional' : 'grail';
    return { low: round(mid * 0.88), mid: round(mid), high: round(mid * 1.12), tier, fee: round(mid) * FEE, pay: round(mid) * (1 - FEE) - INTAKE, eligible: mid >= 2500 };
  }, [sp, ct, origin, treat, lab]);
  const pos = (v: number) => `${Math.min(100, (Math.log10(Math.max(v, 1000) / 1000) / Math.log10(150)) * 100)}%`;

  return (
    <main className="page desk">
      <header className="page-head">
        <p className="kicker">Consignment desk · for stone owners</p>
        <h1>Place a stone in a future series</h1>
        <p className="lede">Describe the stone and its report. The desk returns an indicative appraisal band, the tier it would likely occupy, and what you would receive when its cassette is drawn.</p>
      </header>

      <div className="desk-grid">
        <section className="panel">
          <h2 className="panel-t">The stone</h2>
          <div className="species">
            {SPECIES.map((x) => (
              <button key={x.key} className={sp === x.key ? 'on' : ''} onClick={() => setSp(x.key)} aria-pressed={sp === x.key}>
                <GemSprite gem={x.key} /><span>{x.label}</span>
              </button>
            ))}
          </div>
          <label className="range">
            <span>Weight<b>{ct.toFixed(2)} ct</b></span>
            <input type="range" min={0.5} max={8} step={0.05} value={ct} onChange={(e) => setCt(+e.target.value)} />
          </label>
          <fieldset><legend>Origin opinion on the report</legend>
            <div className="seg wide">{ORIGIN.map(([k, l]) => <button key={k} className={origin === k ? 'on' : ''} onClick={() => setOrigin(k)}>{l}</button>)}</div>
          </fieldset>
          <fieldset><legend>Treatment</legend>
            <div className="seg wide">{TREAT.map(([k, l]) => <button key={k} className={treat === k ? 'on' : ''} onClick={() => setTreat(k)}>{l}</button>)}</div>
          </fieldset>
          <div className="form">
            <label>Laboratory report
              <select value={lab} onChange={(e) => setLab(e.target.value)}>{LABS.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label>Report number
              <input placeholder="e.g. SAMPLE-000 0000" value={ref} onChange={(e) => setRef(e.target.value)} disabled={lab === LABS[3]} />
            </label>
          </div>
          <p className="fine">Lab names describe report formats only. This prototype verifies nothing and is not affiliated with any laboratory.</p>
        </section>

        <section className="panel quote">
          <h2 className="panel-t">Indicative quote <Sample>illustrative sample</Sample></h2>
          {!sent ? (
            <>
              <p className="quote-band"><b>{usd(q.low)}</b><i>to</i><b>{usd(q.high)}</b></p>
              <div className="bandbar" aria-hidden>
                <div className="bandbar-fill" style={{ left: pos(q.low), right: `calc(100% - ${pos(q.high)})` }} />
                {(['collector', 'fine', 'exceptional', 'grail'] as TierId[]).map((t) => <span key={t} style={{ left: pos(TIERS[t].value) }}>{TIERS[t].mark}</span>)}
              </div>
              <div className="quote-tier"><span>Likely placement</span><TierMark tier={q.tier} big /></div>
              <dl className="math">
                <div><dt>Mid appraisal</dt><dd>{usd(q.mid)}</dd></div>
                <div><dt>Consignment fee · {FEE * 100}%</dt><dd>− {usd(q.fee)}</dd></div>
                <div><dt>Intake, testing & insurance</dt><dd>− {usd(INTAKE)}</dd></div>
                <div className="math-total"><dt>Paid to you when drawn</dt><dd>{usd(Math.max(0, q.pay))}</dd></div>
              </dl>
              {!q.eligible && <p className="fine warn">Below the series minimum of $2,500 appraised. Try a larger or finer stone.</p>}
              <button className="btn solid block" disabled={!q.eligible} onClick={() => { setSent(true); clack(); }}>Request vault intake <Icon n="arrow" s={16} /></button>
              <p className="fine">A quote is not an appraisal. Final value follows physical inspection and a fresh report.</p>
            </>
          ) : (
            <div className="confirm">
              <p className="kicker">Mock intake reference</p>
              <p className="confirm-big mono">{intake.current}</p>
              <Steps items={['Insured collection', 'Inspection & report', 'Sealed into a series', 'Paid when drawn']} at={0} />
              <p className="fine">Nothing was submitted. In a live product, an armoured collection would be booked from here.</p>
              <button className="btn ghost block" onClick={() => setSent(false)}>Quote another stone</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
