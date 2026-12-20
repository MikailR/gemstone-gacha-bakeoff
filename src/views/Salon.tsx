import { ArrowRight } from 'lucide-react'
import {
  FLOOR_COMMITTED, FLOOR_RATE, GEM_HUE, LOT_PRICE, SERIES_APPRAISED, SERIES_SIZE, TIERS, TIER_ORDER,
  gemPlate, pct, stoneById, usd, type GemKey, type TierId,
} from '../data'
import { useStore } from '../store'
import { useUI } from '../ui'
import Caustics from '../components/Caustics'
import StoneSprite from '../components/StoneSprite'
import { Sample, TierMark } from '../components/bits'

const TIER_GEM: Record<TierId, GemKey> = { museum: 'kashmir', exceptional: 'paraiba', fine: 'padparadscha', collector: 'spinel' }
const TIER_EG: Record<TierId, string> = {
  museum: 'Kashmir sapphire, unheated',
  exceptional: 'Paraíba, pigeon’s blood ruby',
  fine: 'Padparadscha, alexandrite',
  collector: 'Spinel, imperial topaz',
}

export default function Salon() {
  const { stats } = useStore()
  const { go, open } = useUI()
  const grail = stoneById(1)
  const left = stats.remaining.length

  return (
    <div className="salon">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Série I · The Hundred · Geneva</div>
          <h1 className="display xl"><span>One hundred stones.</span> <span>One sealed room.</span></h1>
          <p className="lede">
            A finite series of certified coloured gemstones, catalogued in advance and sealed
            lot by lot. Open one, then keep it, ship it, or sell it straight back to a standing
            bid at {FLOOR_RATE * 100}% of appraisal.
          </p>
          <div className="cta-row">
            <button className="btn brass lg" onClick={() => go('room')}>Enter the sale room <ArrowRight size={17} /></button>
            <button className="btn ghost lg" onClick={() => go('catalogue')}>Read the catalogue</button>
          </div>
          <p className="micro">{usd(LOT_PRICE)} a lot · {left} of {SERIES_SIZE} still sealed · <Sample>Illustrative sample data</Sample></p>
        </div>
        <div className="hero-stage" style={{ ['--hue' as string]: GEM_HUE.kashmir }}>
          <Caustics hue={GEM_HUE.kashmir} intensity={0.75} motes />
          <div className="stone-wrap static">
            <div className="pedestal" />
            <StoneSprite gem="kashmir" className="hero-stone" label="Kashmir sapphire, studio render" />
          </div>
          <button className="plate-caption" onClick={() => open('detail', grail.id)}>
            <span className="k">Catalogue № 001 · Museum tier</span>
            <span className="t">{grail.name}, {grail.carat.toFixed(2)} ct</span>
            <span className="s">{stats.grailInRoom ? 'Still sealed in the room' : 'Hammered — it has left the room'}</span>
          </button>
        </div>
      </section>

      <section className="roombar" aria-label="Room status">
        <div><span className="k">Lots still sealed</span><span className="v mono">{left} <small>of {SERIES_SIZE}</small></span></div>
        <div><span className="k">Museum stone</span><span className="v">{stats.grailInRoom ? 'In the room' : 'Hammered'}</span></div>
        <div><span className="k">Mean appraisal left</span><span className="v mono">{left ? usd(stats.remainingValue / left) : '—'}</span></div>
        <div><span className="k">Floor committed</span><span className="v mono">{usd(FLOOR_COMMITTED)}</span></div>
      </section>

      <section className="block">
        <header className="block-head">
          <div className="eyebrow">The series</div>
          <h2 className="display">Four tiers, published before the first lot opens</h2>
          <p className="lede">The deck is finite. Every hammer changes the odds for whoever bids next.</p>
        </header>
        <div className="tiers">
          {TIER_ORDER.map(t => {
            const n = stats.remainingByTier[t]
            return (
              <button key={t} className={`tiercard t-${t}`} style={{ ['--hue' as string]: GEM_HUE[TIER_GEM[t]] }} onClick={() => go('catalogue')}>
                <div className="tiercard-img"><img src={gemPlate(TIER_GEM[t])} alt="" loading="lazy" /></div>
                <TierMark tier={t} small />
                <div className="tiercard-val mono">~{usd(TIERS[t].approx)}</div>
                <p>{TIERS[t].blurb}</p>
                <div className="tiercard-eg">{TIER_EG[t]}</div>
                <dl>
                  <div><dt>In the deck</dt><dd className="mono">{TIERS[t].count}</dd></div>
                  <div><dt>Still sealed</dt><dd className="mono">{n}</dd></div>
                  <div><dt>Next draw</dt><dd className="mono">{left ? pct(n / left) : '—'}</dd></div>
                </dl>
              </button>
            )
          })}
        </div>
        <div className="econ">
          <div><span className="k">Lot price</span><span className="mono">{usd(LOT_PRICE)}</span></div>
          <div><span className="k">Mean appraisal</span><span className="mono">{usd(SERIES_APPRAISED / SERIES_SIZE)}</span></div>
          <div><span className="k">Series appraisal</span><span className="mono">{usd(SERIES_APPRAISED)}</span></div>
          <div><span className="k">Standing floor bid</span><span className="mono">{FLOOR_RATE * 100}%</span></div>
          <Sample>All figures are illustrative sample data</Sample>
        </div>
      </section>

      <section className="paper seats">
        <header className="block-head">
          <div className="eyebrow ink">A two-sided room</div>
          <h2 className="display">Three seats at the same table</h2>
        </header>
        <div className="seat-grid">
          <article>
            <span className="num">I</span>
            <h3>The collector</h3>
            <p>Takes a sealed lot, tears the ribbon and owns whatever the light reveals, with a dossier and a vault bay.</p>
            <button className="linkbtn ink" onClick={() => go('room')}>Open a lot <ArrowRight size={14} /></button>
          </article>
          <article>
            <span className="num">II</span>
            <h3>The consignor</h3>
            <p>Deposits a certified stone into a future series and is paid a fixed share of appraisal when its lot is hammered.</p>
            <button className="linkbtn ink" onClick={() => go('consign')}>Consign a stone <ArrowRight size={14} /></button>
          </article>
          <article>
            <span className="num">III</span>
            <h3>The syndicate</h3>
            <p>Funds the standing bid at 85%, so every collector has an exit and the partners acquire stones below appraisal.</p>
            <button className="linkbtn ink" onClick={() => go('floor')}>Back the floor <ArrowRight size={14} /></button>
          </article>
        </div>
      </section>

      <section className="block proof">
        <header className="block-head">
          <div className="eyebrow">Why the stones are real</div>
          <h2 className="display">Paper first, then the stone</h2>
        </header>
        <div className="proof-grid">
          <article>
            <h3>A dossier for every lot</h3>
            <p>Species, origin, treatment and weight on an independent lab report, shown here as mock metadata in GIA, Gübelin and SSEF formats.</p>
          </article>
          <article>
            <h3>Custody you can inspect</h3>
            <p>Each stone sits in an insured freeport bay under its own serial until you sell it, ship it or simply leave it be.</p>
          </article>
          <article>
            <h3>A ledger that only shrinks</h3>
            <p>All one hundred stones are listed up front. Each hammer is recorded with its draw number, paddle and outcome.</p>
          </article>
        </div>
        <p className="micro center">
          Prototype copy. No laboratory, vault operator or insurer is affiliated with or endorses this concept.
        </p>
      </section>
    </div>
  )
}
