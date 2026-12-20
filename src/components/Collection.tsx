import { BUYBACK_RATE, pad3, serialOf, usd } from '../data';
import { useStore } from '../store';
import { GemSprite } from './GemViewer';
import { Sample, TierMark } from './ui';

const STATUS = { vaulted: 'In the vault', sold: 'Sold to reserve', dispatched: 'Dispatched' } as const;

export function Collection({ open, go }: { open: (uid: string) => void; go: (v: string) => void }) {
  const { s, dispatch } = useStore();
  const held = s.collection.filter((o) => o.status === 'vaulted');
  const total = held.reduce((a, o) => a + o.stone.value, 0);
  return (
    <main className="page vaultpage">
      <header className="page-head">
        <p className="kicker">Your private compartment</p>
        <h1>My vault</h1>
        <dl className="totals">
          <div><dt>Stones held</dt><dd>{held.length}</dd></div>
          <div><dt>Appraised <Sample>sample</Sample></dt><dd>{usd(total)}</dd></div>
          <div><dt>Standing bid at 85%</dt><dd>{usd(total * BUYBACK_RATE)}</dd></div>
          <div><dt>Mock balance</dt><dd>{usd(s.balance)}</dd></div>
        </dl>
      </header>

      {s.collection.length === 0 ? (
        <div className="empty">
          <p className="empty-t">Nothing rests here yet</p>
          <p>Stones you draw from Série 07 appear in this compartment.</p>
          <button className="btn solid" onClick={() => go('home')}>Choose a cassette</button>
        </div>
      ) : (
        <div className="stones">
          {s.collection.map((o) => (
            <button key={o.stone.uid} className={`stonecard st-${o.status} tier-${o.stone.tier}`} onClick={() => open(o.stone.uid)}>
              <div className="stonecard-img"><GemSprite gem={o.stone.gem} /></div>
              <div className="stonecard-body">
                <TierMark tier={o.stone.tier} />
                <h3>{o.stone.name}</h3>
                <p>{o.stone.carat.toFixed(2)} ct · {o.stone.origin.split(',')[0].split(' (')[0]}</p>
                <p className="mono">{serialOf(o.door)} · Nº {pad3(o.door)}</p>
                <div className="stonecard-foot"><b>{usd(o.stone.value)}</b><span className={`status st-${o.status}`}>{STATUS[o.status]}</span></div>
              </div>
            </button>
          ))}
        </div>
      )}

      <section className="ledger">
        <div className="ledger-head">
          <h2>Ledger</h2>
          <button className="link" onClick={() => dispatch({ type: 'reset' })}>Reset the prototype</button>
        </div>
        <ul>
          {s.ledger.map((e) => (
            <li key={e.id}><span><b>{e.label}</b><i>{e.detail}</i></span><em className={e.amount >= 0 ? 'pos' : ''}>{e.amount >= 0 ? '+ ' : '− '}{usd(Math.abs(e.amount))}</em></li>
          ))}
        </ul>
        <p className="fine">Mock ledger. All amounts are illustrative sample data.</p>
      </section>
    </main>
  );
}
