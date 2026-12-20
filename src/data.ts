// All figures, references and identifiers in this file are ILLUSTRATIVE SAMPLE DATA
// for a UI prototype. No laboratory, vault or dealer has endorsed or issued them.

export type TierId = 'collector' | 'fine' | 'exceptional' | 'museum'
export type StoneKey =
  | 'spinel' | 'topaz' | 'ceylon' | 'padparadscha' | 'alexandrite'
  | 'paraiba' | 'emerald' | 'ruby' | 'kashmir'

export const PACK_PRICE = 5000
export const BUYBACK_RATE = 0.85
export const START_CREDIT = 25000
export const SERIES = { no: '07', name: 'The Darkroom Series', size: 100, vault: 'Geneva Freeport' }

export interface Tier {
  id: TierId; numeral: string; name: string; note: string
  count: number; appraised: number
}
export const TIERS: Tier[] = [
  { id: 'collector', numeral: 'I', name: 'Collector', note: 'Clean, well-cut stones from classic localities.', count: 80, appraised: 3500 },
  { id: 'fine', numeral: 'II', name: 'Fine', note: 'Scarcer varieties with stronger colour and no heat.', count: 15, appraised: 7500 },
  { id: 'exceptional', numeral: 'III', name: 'Exceptional', note: 'The great origins: Mogok, Muzo, Paraíba.', count: 4, appraised: 20000 },
  { id: 'museum', numeral: 'IV', name: 'Museum', note: 'One stone. The plate the series is named for.', count: 1, appraised: 77500 },
]
export const tierOf = (id: TierId) => TIERS.find(t => t.id === id)!

export interface StoneType {
  key: StoneKey; tier: TierId
  name: string; species: string; variety: string
  origin: string; treatment: string; treatmentShort: string
  cut: string; aspect: number; colour: string; clarity: string
  ct: [number, number]; lab: string
  hue: [string, string]           // caustic colours
  word: string                    // one-word colour tell
}

export const STONES: Record<StoneKey, StoneType> = {
  spinel: { key: 'spinel', tier: 'collector', name: 'Mahenge Spinel', species: 'Spinel', variety: 'Red spinel', origin: 'Mahenge, Tanzania', treatment: 'None — no indications of treatment', treatmentShort: 'Untreated', cut: 'Cushion, mixed cut', aspect: 1.0, colour: 'Vivid pinkish red', clarity: 'Eye-clean', ct: [1.6, 2.4], lab: 'SSEF-style', hue: ['#ff3d6e', '#ff9a7a'], word: 'Rose-red' },
  topaz: { key: 'topaz', tier: 'collector', name: 'Imperial Topaz', species: 'Topaz', variety: 'Imperial topaz', origin: 'Ouro Preto, Brazil', treatment: 'None — no indications of treatment', treatmentShort: 'Untreated', cut: 'Oval, mixed cut', aspect: 1.38, colour: 'Sherry orange', clarity: 'Eye-clean', ct: [4.8, 6.9], lab: 'GIA-style', hue: ['#ff9a3d', '#ffd08a'], word: 'Sherry' },
  ceylon: { key: 'ceylon', tier: 'collector', name: 'Ceylon Sapphire', species: 'Corundum', variety: 'Sapphire', origin: 'Ratnapura, Sri Lanka', treatment: 'Heated — conventional, no residues', treatmentShort: 'Heated', cut: 'Oval, mixed cut', aspect: 1.22, colour: 'Medium blue', clarity: 'Eye-clean', ct: [1.5, 2.2], lab: 'GIA-style', hue: ['#5b8cff', '#a9c4ff'], word: 'Blue' },
  padparadscha: { key: 'padparadscha', tier: 'fine', name: 'Padparadscha Sapphire', species: 'Corundum', variety: 'Padparadscha sapphire', origin: 'Balangoda, Sri Lanka', treatment: 'No heat', treatmentShort: 'No heat', cut: 'Oval, mixed cut', aspect: 1.18, colour: 'Pinkish orange', clarity: 'Eye-clean', ct: [1.2, 1.7], lab: 'Gübelin-style', hue: ['#ff8f7a', '#ffc2a1'], word: 'Lotus' },
  alexandrite: { key: 'alexandrite', tier: 'fine', name: 'Hematita Alexandrite', species: 'Chrysoberyl', variety: 'Alexandrite', origin: 'Hematita, Brazil', treatment: 'None — no indications of treatment', treatmentShort: 'Untreated', cut: 'Cushion, mixed cut', aspect: 1.08, colour: 'Bluish green, changing to purple', clarity: 'Slightly included', ct: [0.9, 1.3], lab: 'GIA-style', hue: ['#2fd6a8', '#9d7bff'], word: 'Teal' },
  paraiba: { key: 'paraiba', tier: 'exceptional', name: 'Paraíba Tourmaline', species: 'Tourmaline', variety: 'Cuprian elbaite', origin: 'São José da Batalha, Brazil', treatment: 'No indications of heating', treatmentShort: 'No heat', cut: 'Oval, mixed cut', aspect: 1.25, colour: 'Vivid greenish blue', clarity: 'Slightly included', ct: [1.3, 1.7], lab: 'Gübelin-style', hue: ['#27e3ea', '#8ff5e6'], word: 'Electric' },
  emerald: { key: 'emerald', tier: 'exceptional', name: 'Muzo Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Muzo, Colombia', treatment: 'Minor clarity enhancement (oil)', treatmentShort: 'Minor oil', cut: 'Octagonal, step cut', aspect: 1.32, colour: 'Vivid green', clarity: 'Moderately included', ct: [2.1, 2.7], lab: 'SSEF-style', hue: ['#18c96b', '#8dffc0'], word: 'Green' },
  ruby: { key: 'ruby', tier: 'exceptional', name: 'Mogok Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Mogok, Burma (Myanmar)', treatment: 'No heat', treatmentShort: 'No heat', cut: 'Cushion, mixed cut', aspect: 1.1, colour: 'Vivid red', clarity: 'Slightly included', ct: [1.05, 1.3], lab: 'Gübelin-style', hue: ['#ff2a3c', '#ff8a8a'], word: 'Red' },
  kashmir: { key: 'kashmir', tier: 'museum', name: 'Kashmir Sapphire', species: 'Corundum', variety: 'Sapphire', origin: 'Kashmir, Himalaya', treatment: 'No heat', treatmentShort: 'No heat', cut: 'Cushion, mixed cut', aspect: 1.14, colour: 'Velvety cornflower blue', clarity: 'Eye-clean, fine silk', ct: [1.86, 1.86], lab: 'SSEF-style', hue: ['#3a63ff', '#9fb6ff'], word: 'Cornflower' },
}

const BY_TIER: Record<TierId, StoneKey[]> = {
  collector: ['spinel', 'topaz', 'ceylon'],
  fine: ['padparadscha', 'alexandrite'],
  exceptional: ['ruby', 'emerald', 'paraiba', 'ruby'],
  museum: ['kashmir'],
}

export type PlateStatus = 'sealed' | 'gone' | 'undecided' | 'vaulted' | 'sold' | 'transit'
export interface Plate {
  id: number            // plate number 1..100
  folio: number         // folio position in the tray
  stone: StoneKey; tier: TierId
  carat: number; dims: string
  appraised: number
  report: string; serial: string
  status: PlateStatus
  pulledAt?: number
}

function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildDeck(seed = 7): Plate[] {
  const r = mulberry(seed)
  const tiers: TierId[] = []
  TIERS.forEach(t => { for (let i = 0; i < t.count; i++) tiers.push(t.id) })
  for (let i = tiers.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1)); [tiers[i], tiers[j]] = [tiers[j], tiers[i]]
  }
  const counters: Record<TierId, number> = { collector: 0, fine: 0, exceptional: 0, museum: 0 }
  const deck = tiers.map((tier, i) => {
    const pool = BY_TIER[tier]
    const key = pool[counters[tier]++ % pool.length]
    const s = STONES[key]
    const k = r()
    const carat = Math.round((s.ct[0] + (s.ct[1] - s.ct[0]) * k) * 100) / 100
    const base = tierOf(tier).appraised
    const appraised = tier === 'museum' ? base : Math.round((base * (0.9 + 0.2 * k)) / 50) * 50
    const w = (5.55 * Math.cbrt(carat)) / Math.sqrt(s.aspect)
    const dims = `${(w * s.aspect).toFixed(2)} × ${w.toFixed(2)} × ${(w * 0.63).toFixed(2)} mm`
    const id = i + 1
    const n = String(id).padStart(3, '0')
    const code = Math.floor(r() * 9000 + 1000)
    return {
      id, folio: id, stone: key, tier, carat, dims, appraised,
      report: `SAMPLE-${s.lab.slice(0, 3).toUpperCase().replace('Ü', 'U')}-${code}-${n}`,
      serial: `TC-07-${n}`,
      status: 'sealed' as PlateStatus,
    }
  })
  // 37 plates already drawn by other collectors (sample history). The museum plate is still sealed.
  let gone = 0
  for (const p of deck) {
    if (gone >= 37) break
    if (p.tier === 'collector' && r() < 0.5) { p.status = 'gone'; gone++ }
    else if (p.tier === 'fine' && r() < 0.34) { p.status = 'gone'; gone++ }
  }
  const ex = deck.find(p => p.tier === 'exceptional'); if (ex) ex.status = 'gone'
  return deck
}

export const usd = (n: number) =>
  (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')
export const plateNo = (id: number) => String(id).padStart(3, '0')
export const asset = (name: string) => `./assets/${name}`
export const SPRITE = { cols: 4, rows: 4, frames: 16 }
