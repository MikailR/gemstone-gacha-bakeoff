import { useCallback, useEffect, useMemo, useState } from 'react'
import { BookOpen, Gem, Landmark, Layers, PackagePlus, Vault as VaultIcon } from 'lucide-react'
import { usd } from './data'
import { useStore } from './store'
import { UICtx, type ActionKind, type Route, type UI } from './ui'
import { Monogram } from './components/bits'
import Salon from './views/Salon'
import Catalogue from './views/Catalogue'
import Room from './views/Room'
import VaultView from './views/Vault'
import Consign from './views/Consign'
import Floor from './views/Floor'
import { BuybackModal, DeliveryModal, DetailModal, ShareModal } from './components/ActionModals'

const ROUTES: { id: Route; label: string; short: string; icon: typeof Gem }[] = [
  { id: 'salon', label: 'Salon', short: 'Salon', icon: Landmark },
  { id: 'catalogue', label: 'The Hundred', short: 'Hundred', icon: BookOpen },
  { id: 'room', label: 'Sale Room', short: 'Room', icon: Gem },
  { id: 'vault', label: 'My Vault', short: 'Vault', icon: VaultIcon },
  { id: 'consign', label: 'Consign', short: 'Consign', icon: PackagePlus },
  { id: 'floor', label: 'The Floor', short: 'Floor', icon: Layers },
]

const parse = (): Route => {
  const h = window.location.hash.replace(/^#\/?/, '') as Route
  return ROUTES.some(r => r.id === h) ? h : 'salon'
}

export default function App() {
  const { state, dispatch, mine } = useStore()
  const [route, setRoute] = useState<Route>(parse)
  const [action, setAction] = useState<{ kind: ActionKind; stoneId: number } | null>(null)
  const [toastMsg, setToast] = useState<string | null>(null)

  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((r: Route) => {
    if (window.location.hash === `#/${r}`) window.scrollTo({ top: 0, behavior: 'smooth' })
    else window.location.hash = `/${r}`
  }, [])
  const toast = useCallback((m: string) => {
    setToast(m)
    window.setTimeout(() => setToast(t => (t === m ? null : t)), 3200)
  }, [])
  const ui = useMemo<UI>(() => ({ route, go, toast, open: (kind, stoneId) => setAction({ kind, stoneId }) }), [route, go, toast])
  const close = useCallback(() => setAction(null), [])
  const heldCount = mine.filter(r => r.outcome === 'held' || r.outcome === 'vaulted').length

  return (
    <UICtx.Provider value={ui}>
      <div className={`app route-${route}`}>
        <header className="topbar">
          <button className="brand" onClick={() => go('salon')} aria-label="Maison Vauclair — salon">
            <Monogram />
            <span className="brand-name">Maison Vauclair</span>
          </button>
          <nav className="topnav" aria-label="Primary">
            {ROUTES.map(r => (
              <button key={r.id} className={route === r.id ? 'on' : ''} onClick={() => go(r.id)}>
                {r.label}
                {r.id === 'vault' && heldCount > 0 && <sup>{heldCount}</sup>}
              </button>
            ))}
          </nav>
          <div className="topright">
            <div className="balance" title="Mock balance — no real funds">
              <span className="k">Sample balance</span>
              <span className="mono">{usd(state.balance)}</span>
            </div>
            {route !== 'room' && (
              <button className="btn brass sm cta-top" onClick={() => go('room')}>Open a lot</button>
            )}
          </div>
        </header>

        <main key={route} className="view">
          {route === 'salon' && <Salon />}
          {route === 'catalogue' && <Catalogue />}
          {route === 'room' && <Room />}
          {route === 'vault' && <VaultView />}
          {route === 'consign' && <Consign />}
          {route === 'floor' && <Floor />}
        </main>

        <footer className="foot">
          <div className="foot-brand"><Monogram size={22} /> Maison Vauclair · Salon privé des pierres</div>
          <p>
            UI prototype. Every stone, price, appraisal, report number, custody record and return
            figure shown is illustrative sample data. Lab names describe report formats only and
            imply no partnership, certification or endorsement. Nothing here is an offer to sell
            gemstones or securities, and no real payment is taken.
          </p>
          <button className="linkbtn" onClick={() => { dispatch({ type: 'reset' }); toast('Demo reset: the room is back to 63 sealed lots.'); go('salon') }}>
            Reset the demo room
          </button>
        </footer>

        <nav className="tabbar" aria-label="Primary">
          {ROUTES.map(r => (
            <button key={r.id} className={route === r.id ? 'on' : ''} onClick={() => go(r.id)}>
              <r.icon size={19} strokeWidth={1.4} />
              <span>{r.short}</span>
            </button>
          ))}
        </nav>

        {action?.kind === 'detail' && <DetailModal stoneId={action.stoneId} onClose={close} />}
        {action?.kind === 'buyback' && <BuybackModal stoneId={action.stoneId} onClose={close} />}
        {action?.kind === 'delivery' && <DeliveryModal stoneId={action.stoneId} onClose={close} />}
        {action?.kind === 'share' && <ShareModal stoneId={action.stoneId} onClose={close} />}
        {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
      </div>
    </UICtx.Provider>
  )
}
