import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import {
  DECK, FLOOR_COMMITTED, FLOOR_RATE, LOT_PRICE, MY_PADDLE, TIER_ORDER, seedHistory, stoneById,
  type DrawRecord, type Outcome, type Stone, type TierId,
} from './data'

export interface State {
  balance: number
  records: DrawRecord[]
  spent: number
  floorProceeds: number
}

type Action =
  | { type: 'draw'; stoneId: number }
  | { type: 'outcome'; stoneId: number; outcome: Outcome; waybill?: string }
  | { type: 'topup' }
  | { type: 'reset' }

const KEY = 'vauclair.serie1.v2'
const fresh = (): State => ({ balance: 25000, records: seedHistory(), spent: 0, floorProceeds: 0 })

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (Array.isArray(s.records) && typeof s.balance === 'number') return s
    }
  } catch { /* ignore */ }
  return fresh()
}

function reducer(state: State, a: Action): State {
  switch (a.type) {
    case 'draw': {
      if (state.records.some(r => r.stoneId === a.stoneId)) return state
      const rec: DrawRecord = { stoneId: a.stoneId, draw: state.records.length + 1, paddle: MY_PADDLE, outcome: 'held', mine: true }
      return { ...state, balance: state.balance - LOT_PRICE, spent: state.spent + LOT_PRICE, records: [...state.records, rec] }
    }
    case 'outcome': {
      const rec = state.records.find(r => r.stoneId === a.stoneId)
      if (!rec || !rec.mine || rec.outcome === 'floor' || rec.outcome === 'delivery') return state
      const records = state.records.map(r => (r === rec ? { ...r, outcome: a.outcome, waybill: a.waybill } : r))
      if (a.outcome === 'floor') {
        const pay = stoneById(a.stoneId).value * FLOOR_RATE
        return { ...state, records, balance: state.balance + pay, floorProceeds: state.floorProceeds + pay }
      }
      return { ...state, records }
    }
    case 'topup':
      return { ...state, balance: state.balance + 25000 }
    case 'reset':
      return fresh()
  }
}

export interface RoomStats {
  remaining: Stone[]
  remainingByTier: Record<TierId, number>
  remainingValue: number
  nextDraw: number
  floorDeployed: number
  floorAvailable: number
  floorCount: number
  grailInRoom: boolean
}

interface Ctx { state: State; dispatch: (a: Action) => void; stats: RoomStats; mine: DrawRecord[] }
const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  }, [state])

  const value = useMemo<Ctx>(() => {
    const drawn = new Set(state.records.map(r => r.stoneId))
    const remaining = DECK.filter(s => !drawn.has(s.id))
    const remainingByTier = { collector: 0, fine: 0, exceptional: 0, museum: 0 } as Record<TierId, number>
    remaining.forEach(s => remainingByTier[s.tier]++)
    const floorRecs = state.records.filter(r => r.outcome === 'floor')
    const floorDeployed = floorRecs.reduce((n, r) => n + stoneById(r.stoneId).value * FLOOR_RATE, 0)
    return {
      state, dispatch,
      mine: state.records.filter(r => r.mine).slice().reverse(),
      stats: {
        remaining, remainingByTier,
        remainingValue: remaining.reduce((n, s) => n + s.value, 0),
        nextDraw: state.records.length + 1,
        floorDeployed, floorAvailable: FLOOR_COMMITTED - floorDeployed, floorCount: floorRecs.length,
        grailInRoom: remainingByTier.museum > 0,
      },
    }
  }, [state])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('store missing')
  return c
}

/** Choose the next stone. `force` is the reviewer control; null = honest random draw from what remains. */
export function chooseStone(remaining: Stone[], force: TierId | null): Stone | null {
  if (!remaining.length) return null
  let pool = remaining
  if (force) {
    const forced = remaining.filter(s => s.tier === force)
    if (!forced.length) return null
    pool = forced
  }
  return pool[Math.floor(Math.random() * pool.length)]
}

export { TIER_ORDER }
