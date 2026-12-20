import { useState } from 'react';
import { AVG_VALUE, BUYBACK_RATE, PACK_PRICE, SERIES, usd } from '../data';
import { useStore } from '../store';
import { clack } from '../audio';
import { Icon, Sample } from './ui';

const SERIES_VALUE = AVG_VALUE * SERIES.size;          // $550,000 appraised
const RESERVE = SERIES_VALUE * BUYBACK_RATE;            // $467,500 covers every stone at 85%
const RESALE_HAIRCUT = 0.05;                            // re-seeding cost on recycled stones

export function Liquidity() {
  const { s } = useStore();
  const [commit, setCommit] = useState(100000);
  const [rate, setRate] = useState(55);
  const [done, setDone] = useState(false);
  const share = commit / RESERVE;
  const deployed = commit * (rate / 100);
  const stonesValue = deployed / BUYBACK_RATE;
  const spread = stonesValue * (1 - RESALE_HAIRCUT) - deployed;
  const sold = s.collection.filter((o) => o.status === 'sold');
  const drawn = sold.reduce((a, o) => a + o.stone.value * BUYBACK_RATE, 0);

  return (
    <main className="page desk">
      <header className="page-head">
        <p className="kicker">Reserve desk · for capital partners</p>
        <h1>Fund the standing bid behind Série {SERIES.no}</h1>
        <p className="lede">Every revealed stone carries an instant offer at 85% of appraisal. A ring-fenced reserve pays it, takes title to the stone, and returns it to a later series.</p>
      </header>

      <ol className="flow">
        <li><span>1</span><b>Cassette opened</b><i>Collector pays {usd(PACK_PRICE)}</i></li>
        <li><span>2</span><b>Stone sold back</b><i>Reserve pays 85% at once</i></li>
        <li><span>3</span><b>Title to reserve</b><i>Stone stays in the vault</i></li>
        <li><span>4</span><b>Re-seeded later</b><i>Placed at appraisal, less 5%</i></li>
      </ol>

      <div className="desk-grid">
        <section className="panel">
          <h2 className="panel-t">Commitment simulator <Sample>illustrative sample</Sample></h2>
          <label className="range">
            <span>Your commitment<b>{usd(commit)}</b></span>
            <input type="range" min={10000} max={250000} step={5000} value={commit} onChange={(e) => setCommit(+e.target.value)} />
          </label>
          <label className="range">
            <span>Share of stones sold back<b>{rate}%</b></span>
            <input type="range" min={10} max={100} step={5} value={rate} onChange={(e) => setRate(+e.target.value)} />
          </label>
          <div className="meter" aria-hidden>
            <div className="meter-you" style={{ width: `${share * 100}%` }}><i style={{ width: `${rate}%` }} /></div>
          </div>
          <p className="meter-key"><span><i className="k1" />Drawn to buy stones</span><span><i className="k2" />Your idle commitment</span><span><i className="k3" />Rest of the reserve</span></p>
          <dl className="math">
            <div><dt>Full reserve for {SERIES.size} stones at 85%</dt><dd>{usd(RESERVE)}</dd></div>
            <div><dt>Your share of the reserve</dt><dd>{(share * 100).toFixed(1)}%</dd></div>
            <div><dt>Capital drawn at this sell-back rate</dt><dd>{usd(deployed)}</dd></div>
            <div><dt>Appraised value of stones acquired</dt><dd>{usd(stonesValue)}</dd></div>
            <div className="math-total"><dt>Gross spread if re-seeded</dt><dd>{usd(spread)}</dd></div>
          </dl>
          <p className="fine">Arithmetic on sample assumptions, not a forecast or an offer of securities. Stones may re-seed slowly, or below appraisal; capital is at risk.</p>
        </section>

        <section className="panel quote">
          <h2 className="panel-t">Série {SERIES.no} reserve <Sample>sample terms</Sample></h2>
          <dl className="terms">
            <div><dt>Series appraised value</dt><dd>{usd(SERIES_VALUE)}</dd></div>
            <div><dt>Cassette proceeds at sell-out</dt><dd>{usd(PACK_PRICE * SERIES.size)}</dd></div>
            <div><dt>Bid per stone</dt><dd>85% of appraisal</dd></div>
            <div><dt>Collateral</dt><dd>Title to vaulted stones</dd></div>
            <div><dt>Term</dt><dd>One series, about 90 days</dd></div>
            <div><dt>Undrawn capital</dt><dd>Returned at series close</dd></div>
          </dl>
          <div className="live">
            <p className="kicker">Live in this session</p>
            <p><b>{sold.length}</b> {sold.length === 1 ? 'stone' : 'stones'} sold back · <b>{usd(drawn)}</b> drawn from the reserve</p>
          </div>
          {!done
            ? <button className="btn solid block" onClick={() => { setDone(true); clack(); }}>Register interest · {usd(commit)}</button>
            : <p className="registered"><Icon n="check" s={16} />Interest noted for {usd(commit)}. Mock only; nothing was sent.</p>}
        </section>
      </div>
    </main>
  );
}
