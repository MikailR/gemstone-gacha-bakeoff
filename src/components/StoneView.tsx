import { useState } from 'react';
import { BUYBACK_RATE, SERIES, pad3, serialOf, usd } from '../data';
import { useStore, type Owned } from '../store';
import { chime } from '../audio';
import { Dossier } from './Dossier';
import { GemViewer } from './GemViewer';
import { BuybackSheet, DeliverySheet, ShareSheet } from './Actions';
import { Icon, Sample, TierMark } from './ui';

const STATUS = { vaulted: 'In the vault', sold: 'Sold to the reserve', dispatched: 'Dispatched to you' } as const;

export function StoneView({ o, fresh, onAgain, go, initialSheet }: { o: Owned; fresh: boolean; onAgain: (grail: boolean) => void; go: (v: string) => void; initialSheet?: 'share' }) {
  const { dispatch } = useStore();
  const [sheet, setSheet] = useState<null | 'buy' | 'ship' | 'share'>(initialSheet ?? null);
  const st = o.stone, live = o.status === 'vaulted';
  return (
    <main className="stone page">
      <div className="stone-grid">
        <div className="stone-left">
          <GemViewer gem={st.gem} caption={`Fig. ${pad3(o.door)} — ${st.variety}, face-up`} />
        </div>
        <div className="stone-right">
          <p className="kicker">Série {SERIES.no} · Cassette Nº {pad3(o.door)} · {serialOf(o.door)}</p>
          <h1>{st.name}</h1>
          <p className="stone-sub">{st.carat.toFixed(2)} carats · {st.origin}</p>
          <div className="stone-meta">
            <TierMark tier={st.tier} big />
            <span className={`status st-${o.status}`}>{o.kept && live ? 'Kept in the vault' : STATUS[o.status]}</span>
          </div>
          <div className="stone-values">
            <div><span>Appraised <Sample>sample</Sample></span><b>{usd(st.value)}</b></div>
            <div><span>Buyback at {BUYBACK_RATE * 100}% <Sample>sample</Sample></span><b>{usd(st.value * BUYBACK_RATE)}</b></div>
          </div>

          <div className="actions">
            <button className={`action${o.kept ? ' done' : ''}`} disabled={!live || o.kept} onClick={() => { dispatch({ type: 'keep', uid: st.uid }); chime(0); }}>
              <Icon n={o.kept ? 'check' : 'vault'} s={20} /><span><b>{o.kept ? 'Kept in your vault' : 'Vault & keep'}</b><i>Insured custody in Geneva</i></span>
            </button>
            <button className="action" disabled={!live} onClick={() => setSheet('buy')}>
              <Icon n="coins" s={20} /><span><b>Instant buyback</b><i>{usd(st.value * BUYBACK_RATE)} at 85% · sample</i></span>
            </button>
            <button className="action" disabled={!live} onClick={() => setSheet('ship')}>
              <Icon n="truck" s={20} /><span><b>Insured delivery</b><i>Armoured courier to your door</i></span>
            </button>
            <button className="action" onClick={() => setSheet('share')}>
              <Icon n="share" s={20} /><span><b>Share pull</b><i>Vertical collector card</i></span>
            </button>
          </div>
          {o.kept && live && <p className="fine ok">Added to <button className="link" onClick={() => go('vault')}>your vault</button>. Buyback and delivery stay available while it rests there.</p>}

          {fresh && (
            <div className="again">
              <button className="btn solid" onClick={() => onAgain(false)}>Rip another cassette</button>
              <button className="btn ghost" onClick={() => onAgain(true)}>Preview a Grail pull</button>
            </div>
          )}
        </div>
      </div>
      <section className="stone-dossier">
        <Dossier stone={st} door={o.door} />
      </section>

      {sheet === 'buy' && <BuybackSheet o={o} onClose={() => setSheet(null)} />}
      {sheet === 'ship' && <DeliverySheet o={o} onClose={() => setSheet(null)} />}
      {sheet === 'share' && <ShareSheet o={o} onClose={() => setSheet(null)} />}
    </main>
  );
}
