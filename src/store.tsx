import { createContext, useContext, useEffect, useReducer, type ReactNode, type Dispatch } from 'react'
import { buildDeck, PACK_PRICE, BUYBACK_RATE, START_CREDIT, type Plate, type TierId } from './data'

export type View = 'series' | 'darkroom' | 'collection' | 'consign' | 'underwrite'
export type DemoMode = 'odds' | TierId

export interface State {
  credit: number
  deck: Plate[]
  seed: number
  sound: boolean
  demo: DemoMode
  folio: number | null
}

type Action =
  | { type: 'pull'; id: number }
  | { type: 'keep'; id: number }
  | { type: 'sell'; id: number }
  | { type: 'ship'; id: number }
  | { type: 'credit' }
  | { type: 'sound' }
  | { type: 'demo'; mode: DemoMode }
  | { type: 'folio'; folio: number | null }
  | { type: 'reshuffle' }
  | { type: 'reset' }

const KEY = 'table-culet-v3'
const fresh = (): State => ({ credit: START_CREDIT, deck: buildDeck(7), seed: 7, sound: true, demo: 'odds', folio: null })

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const s = JSON.parse(raw) as State; if (s.deck?.length === 100) return { ...s, folio: null } }
  } catch { /* ignore */ }
  return fresh()
}

const set = (s: State, id: number, patch: Partial<Plate>): Plate[] =>
  s.deck.map(p => (p.id === id ? { ...p, ...patch } : p))

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'pull': return { ...s, credit: s.credit - PACK_PRICE, folio: null, deck: set(s, a.id, { status: 'undecided', pulledAt: Date.now() }) }
    case 'keep': return { ...s, deck: set(s, a.id, { status: 'vaulted' }) }
    case 'sell': {
      const p = s.deck.find(x => x.id === a.id)!
      if (p.status === 'sold') return s
      return { ...s, credit: s.credit + Math.round(p.appraised * BUYBACK_RATE), deck: set(s, a.id, { status: 'sold' }) }
    }
    case 'ship': return { ...s, deck: set(s, a.id, { status: 'transit' }) }
    case 'credit': return { ...s, credit: s.credit + START_CREDIT }
    case 'sound': return { ...s, sound: !s.sound }
    case 'demo': return { ...s, demo: a.mode }
    case 'folio': return { ...s, folio: a.folio }
    case 'reshuffle': {
      // Demo convenience: when a previewed tier is exhausted, re-seal the unowned part of the deck.
      const owned = s.deck.filter(p => ['undecided', 'vaulted', 'sold', 'transit'].includes(p.status))
      const next = buildDeck(s.seed + 1).map(p => ({ ...p, status: 'sealed' as const }))
      const keepIds = new Set(owned.map(p => p.id))
      return { ...s, seed: s.seed + 1, deck: next.map(p => (keepIds.has(p.id) ? owned.find(o => o.id === p.id)! : p)) }
    }
    case 'reset': return { ...fresh(), sound: s.sound }
  }
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> }>(null as never)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ } }, [state])
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>
}

export const owned = (s: State) =>
  s.deck.filter(p => p.pulledAt).sort((a, b) => (b.pulledAt ?? 0) - (a.pulledAt ?? 0))
export const sealedCount = (s: State) => s.deck.filter(p => p.status === 'sealed').length

/** Draw the next plate. `folio` biases which sealed plate is taken under deck odds. */
export function drawPlate(s: State): Plate | null {
  const sealed = s.deck.filter(p => p.status === 'sealed')
  if (s.demo === 'odds') {
    if (!sealed.length) return null
    const chosen = s.folio ? sealed.find(p => p.folio === s.folio) : undefined
    return chosen ?? sealed[Math.floor(Math.random() * sealed.length)]
  }
  const pool = sealed.filter(p => p.tier === s.demo)
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null
}
