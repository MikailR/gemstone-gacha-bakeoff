import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { buildDeck, PACK_PRICE, BUYBACK_RATE, TIER_ORDER, type Stone, type TierId } from './data';

export type Status = 'vaulted' | 'sold' | 'dispatched';
export interface Owned { stone: Stone; door: number; status: Status; kept: boolean; at: number }
export interface Entry { id: number; label: string; detail: string; amount: number }
export type Force = 'natural' | TierId;

interface State {
  balance: number; seed: number; pool: Stone[]; opened: number[];
  collection: Owned[]; ledger: Entry[]; sound: boolean; force: Force;
}
type Action =
  | { type: 'pull'; door: number; stone: Stone; reseed: boolean }
  | { type: 'keep'; uid: string }
  | { type: 'sell'; uid: string }
  | { type: 'dispatch'; uid: string; fee: number }
  | { type: 'fund' } | { type: 'sound' } | { type: 'force'; force: Force } | { type: 'reset' };

const START_BALANCE = 50000;
const init = (): State => ({
  balance: START_BALANCE, seed: 7, pool: buildDeck(7), opened: [], collection: [], sound: true, force: 'natural',
  ledger: [{ id: 0, label: 'Sample credit', detail: 'Prototype opening balance', amount: START_BALANCE }],
});

let eid = 1;
function reducer(s: State, a: Action): State {
  const patch = (uid: string, p: Partial<Owned>) => s.collection.map((o) => (o.stone.uid === uid ? { ...o, ...p } : o));
  const find = (uid: string) => s.collection.find((o) => o.stone.uid === uid);
  switch (a.type) {
    case 'pull': {
      const seed = a.reseed ? s.seed + 1 : s.seed;
      const pool = (a.reseed ? buildDeck(seed) : s.pool).filter((x) => x.uid !== a.stone.uid);
      return {
        ...s, seed, pool, force: 'natural',
        opened: a.reseed ? [a.door] : [...s.opened, a.door],
        balance: s.balance - PACK_PRICE,
        collection: [{ stone: a.stone, door: a.door, status: 'vaulted', kept: false, at: Date.now() }, ...s.collection],
        ledger: [{ id: eid++, label: 'Cassette signed out', detail: `Série 07 · Nº ${String(a.door).padStart(3, '0')}`, amount: -PACK_PRICE }, ...s.ledger],
      };
    }
    case 'keep': return { ...s, collection: patch(a.uid, { kept: true }) };
    case 'sell': {
      const o = find(a.uid); if (!o || o.status !== 'vaulted') return s;
      const pay = o.stone.value * BUYBACK_RATE;
      return { ...s, balance: s.balance + pay, collection: patch(a.uid, { status: 'sold' }),
        ledger: [{ id: eid++, label: 'Instant buyback', detail: `${o.stone.name} · ${o.stone.carat.toFixed(2)} ct`, amount: pay }, ...s.ledger] };
    }
    case 'dispatch': {
      const o = find(a.uid); if (!o || o.status !== 'vaulted') return s;
      return { ...s, balance: s.balance - a.fee, collection: patch(a.uid, { status: 'dispatched' }),
        ledger: [{ id: eid++, label: 'Insured delivery', detail: `${o.stone.name} · armoured courier`, amount: -a.fee }, ...s.ledger] };
    }
    case 'fund': return { ...s, balance: s.balance + 25000, ledger: [{ id: eid++, label: 'Sample credit', detail: 'Prototype top-up', amount: 25000 }, ...s.ledger] };
    case 'sound': return { ...s, sound: !s.sound };
    case 'force': return { ...s, force: a.force };
    case 'reset': return { ...init(), sound: s.sound };
  }
}

interface Ctx {
  s: State; dispatch: (a: Action) => void;
  remaining: Record<TierId, number>;
  /** Draws a stone for a cassette. `force` lets reviewers preview a specific tier. */
  pull: (door: number, force: Force) => Stone;
  freeDoor: () => number;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(C);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, init);
  const value = useMemo<Ctx>(() => {
    const remaining = Object.fromEntries(TIER_ORDER.map((t) => [t, s.pool.filter((x) => x.tier === t).length])) as Record<TierId, number>;
    const pull = (door: number, force: Force) => {
      let pool = s.pool, reseed = false;
      let cands = force === 'natural' ? pool : pool.filter((x) => x.tier === force);
      if (!cands.length) { // tier exhausted (or series complete): open a fresh sample series for the demo
        reseed = true; pool = buildDeck(s.seed + 1);
        cands = force === 'natural' ? pool : pool.filter((x) => x.tier === force);
      }
      const stone = cands[Math.floor(Math.random() * cands.length)];
      dispatch({ type: 'pull', door, stone, reseed });
      return stone;
    };
    const freeDoor = () => {
      const free = Array.from({ length: 100 }, (_, i) => i + 1).filter((d) => !s.opened.includes(d));
      return free.length ? free[Math.floor(Math.random() * free.length)] : 1 + Math.floor(Math.random() * 100);
    };
    return { s, dispatch, remaining, pull, freeDoor };
  }, [s]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
