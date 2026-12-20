import { useState } from 'react'
import { Check } from 'lucide-react'
import { FLOOR_COMMITTED, FLOOR_RATE, SERIES_APPRAISED, usd } from '../data'
import { useStore } from '../store'
import { Sample } from '../components/bits'

const STANDBY = 0.02
const HANDLING = 0.03

export default function Floor() {
  const { stats } = useStore()
  const [commit, setCommit] = useState(50000)
  const [takeup, setTakeup] = useState(40)
  const [real, setReal] = useState(96)
  const [asked, setAsked] = useState(false)

  const share = commit / FLOOR_COMMITTED
  const deployed = commit * (takeup / 100)
  const appraisedBought = deployed / FLOOR_RATE
  const resale = appraisedBought * (real / 100)
  const handling = resale * HANDLING
  const standby = commit * STANDBY
  const net = resale - handling - deployed + standby
  const used = stats.floorDeployed / FLOOR_COMMITTED

  return (
    <div className="page floor">
      <header className="page-head">
        <div className="eyebrow">The syndicate floor · liquidity side</div>
        <h1 className="display">The bid that never leaves the room</h1>
        <p className="lede">
          Capital partners fund a standing bid at {FLOOR_RATE * 100}% of appraisal on every stone in the
          series. Collectors get an exit in one tap, and the syndicate acquires catalogued stones below appraisal.
        </p>
      </header>

      <section className="meter">
        <div className="meter-top">
          <div><span className="k">Committed to Série I</span><span className="v mono">{usd(FLOOR_COMMITTED)}</span><small>{FLOOR_RATE * 100}% of {usd(SERIES_APPRAISED)} appraised</small></div>
          <div><span className="k">Deployed so far</span><span className="v mono">{usd(stats.floorDeployed)}</span><small>{stats.floorCount} stones bought from collectors</small></div>
          <div><span className="k">Standing by</span><span className="v mono">{usd(stats.floorAvailable)}</span><small>Covers every lot still outstanding</small></div>
        </div>
        <div className="meter-bar" role="img" aria-label={`${Math.round(used * 100)} percent of the floor deployed`}>
          <i style={{ width: `${Math.max(1, used * 100)}%` }} />
        </div>
        <Sample>Illustrative sample data</Sample>
        <p className="micro">The meter moves whenever you sell a stone to the floor.</p>
      </section>

      <section className="flow">
        <article><span className="num">I</span><h3>Commit before sealing</h3><p>The floor is funded in full before the first lot opens, so the bid can never run dry.</p></article>
        <article><span className="num">II</span><h3>Buy at the hammer</h3><p>When a collector sells back, the floor pays 85% and takes title inside the same vault.</p></article>
        <article><span className="num">III</span><h3>Resell after close</h3><p>Acquired stones are re-consigned or sold privately, and proceeds return to partners pro rata.</p></article>
      </section>

      <div className="two">
        <div className="paper formcard sim">
          <header><span className="eyebrow ink">Commitment simulator</span><Sample>Mock terms</Sample></header>
          <label className="slider">
            <span><b>Your commitment</b><output className="mono">{usd(commit)}</output></span>
            <input type="range" min={10000} max={250000} step={5000} value={commit} onChange={e => setCommit(+e.target.value)} />
            <small>{(share * 100).toFixed(1)}% of the Série I floor</small>
          </label>
          <label className="slider">
            <span><b>Lots sold back to the floor</b><output className="mono">{takeup}%</output></span>
            <input type="range" min={0} max={100} step={5} value={takeup} onChange={e => setTakeup(+e.target.value)} />
            <small>How much of your commitment is actually drawn</small>
          </label>
          <label className="slider">
            <span><b>Resale, as a share of appraisal</b><output className="mono">{real}%</output></span>
            <input type="range" min={75} max={105} step={1} value={real} onChange={e => setReal(+e.target.value)} />
            <small>What the acquired stones fetch after the series closes</small>
          </label>
          <table className="terms">
            <tbody>
              <tr><th>Standby fee</th><td>{STANDBY * 100}% of commitment, from lot revenue</td></tr>
              <tr><th>Resale handling</th><td>{HANDLING * 100}% of resale proceeds</td></tr>
              <tr><th>Term</th><td>Series close plus a 90-day resale window</td></tr>
              <tr><th>Collateral</th><td>Title to stones held in the same vault</td></tr>
            </tbody>
          </table>
        </div>

        <aside className="quote">
          <div className="eyebrow">Illustrative outcome</div>
          <div className={`band-fig mono ${net < 0 ? 'neg' : ''}`}>{net >= 0 ? '+' : ''}{usd(net)}</div>
          <p className="micro">{(net / commit * 100).toFixed(1)}% on commitment over the term, under the inputs you chose.</p>
          <div className="math dark">
            <div><span>Capital drawn at 85%</span><span className="mono">{usd(-deployed)}</span></div>
            <div><span>Appraised value acquired</span><span className="mono">{usd(appraisedBought)}</span></div>
            <div><span>Resale proceeds</span><span className="mono">{usd(resale)}</span></div>
            <div><span>Resale handling</span><span className="mono">{usd(-handling)}</span></div>
            <div><span>Standby fee earned</span><span className="mono">{usd(standby)}</span></div>
            <div className="total"><span>Net to partner</span><span className="mono">{net >= 0 ? '+' : ''}{usd(net)}</span></div>
          </div>
          {asked ? (
            <div className="done inline dark"><span className="done-mark"><Check size={18} /></span><p className="lede">Allocation requested for Série II. This is a mock confirmation.</p></div>
          ) : (
            <button className="btn brass lg" onClick={() => setAsked(true)}>Request an allocation</button>
          )}
          <p className="micro">
            A simulator for a prototype. It is not an offer of securities or a forecast, and
            a resale below 85% of appraisal produces a loss. <Sample>Illustrative sample data</Sample>
          </p>
        </aside>
      </div>
    </div>
  )
}
