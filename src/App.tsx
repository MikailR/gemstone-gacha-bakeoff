import { useCallback, useEffect, useState } from 'react'
import { useStore, type View } from './store'
import { usd } from './data'
import { setSound } from './audio'
import { Ritual } from './Ritual'
import { Series } from './Series'
import { Collection } from './Collection'
import { Consign, Underwrite } from './Market'

const NAV: { id: View; label: string; short: string }[] = [
  { id: 'series', label: 'The Series', short: 'Series' },
  { id: 'darkroom', label: 'Darkroom', short: 'Darkroom' },
  { id: 'collection', label: 'Collection', short: 'Collection' },
  { id: 'consign', label: 'Consign', short: 'Consign' },
  { id: 'underwrite', label: 'Underwrite', short: 'Underwrite' },
]
const fromHash = (): View => {
  const h = location.hash.replace('#/', '').replace('#', '') as View
  return NAV.some(n => n.id === h) ? h : 'series'
}

export function App() {
  const { state, dispatch } = useStore()
  const [view, setView] = useState<View>(fromHash)
  const go = useCallback((v: View) => {
    setView(v)
    if (fromHash() !== v) history.pushState(null, '', `#/${v}`)
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    const on = () => setView(fromHash())
    window.addEventListener('popstate', on); window.addEventListener('hashchange', on)
    return () => { window.removeEventListener('popstate', on); window.removeEventListener('hashchange', on) }
  }, [])
  useEffect(() => { setSound(state.sound) }, [state.sound])

  return (
    <div className="app" data-view={view}>
      <header className="mast">
        <button type="button" className="wordmark" onClick={() => go('series')} aria-label="Table and Culet, home">
          Table <em>&amp;</em> Culet
        </button>
        <nav className="mast-nav" aria-label="Primary">
          {NAV.map(n => (
            <button key={n.id} type="button" className={view === n.id ? 'on' : ''} aria-current={view === n.id ? 'page' : undefined} onClick={() => go(n.id)}>{n.label}</button>
          ))}
        </nav>
        <div className="mast-right">
          <button type="button" className="sound" onClick={() => dispatch({ type: 'sound' })} aria-pressed={state.sound} title="Toggle sound">
            Sound {state.sound ? 'on' : 'off'}
          </button>
          <span className="credit" title="Illustrative sample credit. No real money."><small>Sample credit</small><b>{usd(state.credit)}</b></span>
        </div>
      </header>

      <main>
        {view === 'series' && <Series go={go} />}
        {view === 'darkroom' && <Ritual go={go} />}
        {view === 'collection' && <Collection go={go} />}
        {view === 'consign' && <Consign />}
        {view === 'underwrite' && <Underwrite />}
      </main>

      {view !== 'darkroom' && (
        <footer className="colophon">
          <p className="wordmark small">Table <em>&amp;</em> Culet</p>
          <p>A design prototype. Every price, appraisal, report reference, vault serial and return shown is illustrative sample data. Laboratory names describe report formats only; no laboratory, vault or dealer is affiliated with or endorses this work. Nothing here is an offer or investment advice.</p>
          <button type="button" className="link" onClick={() => { dispatch({ type: 'reset' }); go('series') }}>Reset the prototype</button>
        </footer>
      )}

      <nav className="tabs" aria-label="Primary, mobile">
        {NAV.map(n => (
          <button key={n.id} type="button" className={view === n.id ? 'on' : ''} aria-current={view === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
            <i aria-hidden="true" />{n.short}
          </button>
        ))}
      </nav>
    </div>
  )
}
