import { useState } from 'react';
import { AVG_VALUE, BUYBACK_RATE, PACK_PRICE, SAMPLE_BY_TIER, SERIES, TIERS, TIER_ORDER, pad3, usd } from '../data';
import { useStore } from '../store';
import { tick } from '../audio';
import { Caustics } from './Caustics';
import { GemSprite } from './GemViewer';
import { DemoSwitch, Icon, Sample, TierMark } from './ui';

export function Landing({ start, go }: { start: (door: number, grail?: boolean) => void; go: (v: string) => void }) {
  const { s, remaining, freeDoor } = useStore();
  const [door, setDoor] = useState<number | null>(null);
  const left = SERIES.size - s.opened.length;
  const found = (d: number) => s.collection.find((o) => o.door === d && s.opened.includes(d));
  const pick = (d: number) => { setDoor(d); tick(1.2); };
  const toWall = () => document.getElementById('wall')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <main className="landing">
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Série {SERIES.no} · {SERIES.name} · {left} of {SERIES.size} sealed</p>
          <h1>A hundred vaulted stones. <em>Break one seal.</em></h1>
          <p className="lede">
            Série {SERIES.no} is a finite deck of one hundred certified coloured gemstones held in insured Geneva custody.
            Sign out a cassette, break its seal, and keep the stone, sell it back, or have it delivered.
          </p>
          <div className="hero-cta">
            <button className="btn solid" onClick={toWall}>Choose a cassette <Icon n="arrow" s={16} /></button>
            <button className="btn ghost" onClick={() => start(freeDoor(), true)}>Preview a Grail pull</button>
          </div>
        </div>
        <figure className="hero-fig">
          <Caustics hue="#3558ff" intensity={0.5} spectral={0.4} cy={0.46} />
          <div className="hero-plinth" />
          <GemSprite gem="sapphire" rock className="hero-gem" />
          <GemSprite gem="sapphire" rock className="hero-gem hero-reflect" />
          <figcaption>
            <span className="anno a1"><b>Fig. 1</b>Kashmir sapphire, 4.12 ct</span>
            <span className="anno a2"><b>Tier IV</b>One in the series</span>
            <span className="anno a3"><b>Render</b>Studio study, not a photograph</span>
          </figcaption>
        </figure>
        <dl className="hero-stats">
          <div><dt>Cassette price</dt><dd>{usd(PACK_PRICE)}</dd></div>
          <div><dt>Stones in the series</dt><dd>{SERIES.size}</dd></div>
          <div><dt>Average appraised value</dt><dd>{usd(AVG_VALUE)}</dd></div>
          <div><dt>Instant buyback offer</dt><dd>{BUYBACK_RATE * 100}%</dd></div>
          <p><Sample>Illustrative sample figures</Sample> for a concept prototype. Nothing here is an offer.</p>
        </dl>
      </section>

      <section className="band" id="series">
        <header className="band-head">
          <p className="kicker">The deck</p>
          <h2>Four tiers, one hundred stones, no reprints</h2>
          <p className="lede">Every cassette removes a stone from the series. What remains is counted here, live.</p>
        </header>
        <div className="tiers">
          {TIER_ORDER.map((id) => {
            const t = TIERS[id];
            return (
              <article key={id} className={`tier tier-${id}`}>
                <div className="tier-gems">{SAMPLE_BY_TIER[id].slice(0, 3).map((g) => <GemSprite key={g.label} gem={g.gem} />)}</div>
                <TierMark tier={id} big />
                <p className="tier-blurb">{t.blurb}</p>
                <p className="tier-eg">{SAMPLE_BY_TIER[id].slice(0, 3).map((g) => g.label).join(' · ')}</p>
                <dl>
                  <div><dt>In the series</dt><dd>{t.count} / {SERIES.size}</dd></div>
                  <div><dt>Appraised <Sample>sample</Sample></dt><dd>~{usd(t.value)}</dd></div>
                  <div><dt>Still sealed</dt><dd>{remaining[id]}</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      <section className="band wall-band" id="wall">
        <header className="band-head">
          <p className="kicker">The vault wall</p>
          <h2>Choose your cassette</h2>
          <p className="lede">One hundred numbered compartments. Each holds a single sealed stone and its dossier.</p>
        </header>
        <div className="wall-grid">
          <div className="wall" role="group" aria-label="Vault compartments">
            {Array.from({ length: 100 }, (_, i) => i + 1).map((d) => {
              const f = found(d); const open = s.opened.includes(d);
              return (
                <button key={d} className={`door${open ? ' opened' : ''}${door === d ? ' sel' : ''}`} disabled={open} onClick={() => pick(d)} aria-label={`Cassette ${d}${open ? ', already opened' : ''}`} aria-pressed={door === d}>
                  <span>{open && f ? TIERS[f.stone.tier].mark : pad3(d)}</span>
                </button>
              );
            })}
          </div>
          <aside className="signout">
            <p className="kicker">{door ? 'Cassette selected' : 'No cassette selected'}</p>
            <p className="signout-no">Nº {door ? pad3(door) : <span className="dim">000</span>}<small> / {SERIES.size}</small></p>
            <dl className="math">
              <div><dt>Cassette price <Sample>sample</Sample></dt><dd>{usd(PACK_PRICE)}</dd></div>
              <div><dt>Your mock balance</dt><dd>{usd(s.balance)}</dd></div>
              <div><dt>Buyback floor, lowest tier</dt><dd>{usd(TIERS.collector.value * BUYBACK_RATE)}</dd></div>
            </dl>
            <button className="btn solid block" onClick={() => start(door ?? freeDoor())}>
              {door ? 'Sign out & break the seal' : 'Sign out a random cassette'}
            </button>
            <button className="btn ghost block" onClick={() => start(door ?? freeDoor(), true)}>Preview a Grail pull</button>
            <DemoSwitch />
            <p className="fine">No payment is taken. The mock balance tops itself up when it runs low.</p>
          </aside>
        </div>
      </section>

      <section className="band" id="proof">
        <header className="band-head">
          <p className="kicker">Provenance</p>
          <h2>Why a stone here is a stone, not a picture</h2>
        </header>
        <div className="proofs">
          <article><span className="num">01</span><h3>A dossier for every stone</h3><p>Species, weight, origin opinion and treatment are set out in a report-style dossier before a cassette is sealed. In this prototype, each one is a marked sample.</p></article>
          <article><span className="num">02</span><h3>Custody you can call on</h3><p>Stones rest in insured freeport custody under a serial that matches the seal. Ask for delivery and the same serial travels with it.</p></article>
          <article><span className="num">03</span><h3>A standing bid of 85%</h3><p>A funded reserve offers to buy any stone back at 85% of its appraised value, the moment it is revealed. Sample terms, shown in full.</p></article>
        </div>
      </section>

      <section className="band" id="sides">
        <header className="band-head">
          <p className="kicker">The other side of the counter</p>
          <h2>Stones and capital enter through the same door</h2>
        </header>
        <div className="sides">
          <button className="side" onClick={() => go('consign')}>
            <Icon n="consign" s={26} />
            <h3>Consign a stone</h3>
            <p>Own a certified stone? See an indicative appraisal band, its likely tier and your payout before you send anything.</p>
            <span className="link">Open the consignment desk <Icon n="arrow" s={15} /></span>
          </button>
          <button className="side" onClick={() => go('liquidity')}>
            <Icon n="liquidity" s={26} />
            <h3>Back the buyback</h3>
            <p>The 85% bid is funded by a reserve. Model a commitment and see how capital is drawn as stones are sold back.</p>
            <span className="link">Open the reserve desk <Icon n="arrow" s={15} /></span>
          </button>
        </div>
      </section>

      <footer className="foot">
        <p><b>Arvène</b> is an invented maison for a UI prototype. Prices, appraisals, serials and report references are illustrative sample data. No stones are sold, no funds are held, and no laboratory, vault operator or marketplace is affiliated with or endorses this concept.</p>
      </footer>
    </main>
  );
}
