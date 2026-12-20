// ─────────────────────────────────────────────────────────────────────────────
// Maison Vauclair · Série I — "The Hundred"
// Everything in this file is ILLUSTRATIVE SAMPLE DATA generated for a UI prototype.
// No stone, appraisal, laboratory report or custody record here is real.
// ─────────────────────────────────────────────────────────────────────────────

export type TierId = 'collector' | 'fine' | 'exceptional' | 'museum'
export type GemKey =
  | 'ruby' | 'kashmir' | 'ceylon' | 'emerald' | 'paraiba'
  | 'padparadscha' | 'alexandrite' | 'spinel' | 'topaz'

export interface Tier {
  id: TierId
  label: string
  aka: string
  count: number
  approx: number
  blurb: string
}

export const TIERS: Record<TierId, Tier> = {
  collector: { id: 'collector', label: 'Collector', aka: 'Common', count: 80, approx: 3500, blurb: 'Clean, well-cut stones from classic sources.' },
  fine: { id: 'fine', label: 'Fine', aka: 'Uncommon', count: 15, approx: 7500, blurb: 'Named origins, stronger colour, larger weights.' },
  exceptional: { id: 'exceptional', label: 'Exceptional', aka: 'Rare', count: 4, approx: 20000, blurb: 'Untreated stones a dealer would hold back.' },
  museum: { id: 'museum', label: 'Museum', aka: 'Grail', count: 1, approx: 77500, blurb: 'One stone. The reason the room exists.' },
}
export const TIER_ORDER: TierId[] = ['museum', 'exceptional', 'fine', 'collector']

export const LOT_PRICE = 5000
export const FLOOR_RATE = 0.85
export const SERIES_SIZE = 100
export const SERIES_APPRAISED = 550000
export const FLOOR_COMMITTED = SERIES_APPRAISED * FLOOR_RATE // 467,500
export const MY_PADDLE = '117'

export interface Stone {
  id: number            // catalogue number 1..100
  serial: string        // vault serial
  tier: TierId
  gem: GemKey
  name: string
  species: string
  variety: string
  carat: number
  origin: string
  treatment: string
  cut: string
  dims: string
  clarity: string
  color: string
  lab: string
  reportNo: string
  value: number
  hue: string           // css rgb triplet "r,g,b"
  note: string
}

export const GEM_HUE: Record<GemKey, string> = {
  ruby: '226,44,74',
  kashmir: '70,112,238',
  ceylon: '104,150,246',
  emerald: '36,186,112',
  paraiba: '48,214,222',
  padparadscha: '255,150,120',
  alexandrite: '52,190,170',
  spinel: '244,72,120',
  topaz: '255,168,70',
}

interface Template {
  gem: GemKey; name: string; species: string; variety: string; origin: string
  treatment: string; cut: string; clarity: string; color: string
  ct: number; lab: string; note: string
}

const TPL: Record<TierId, Template[]> = {
  collector: [
    { gem: 'spinel', name: 'Mahenge Spinel', species: 'Spinel', variety: 'Pink-red spinel', origin: 'Mahenge, Tanzania', treatment: 'None', cut: 'Round brilliant', clarity: 'Eye-clean', color: 'Vivid pinkish red', ct: 1.52, lab: 'GIA', note: 'Singly refractive, so the colour stays even from every angle.' },
    { gem: 'topaz', name: 'Imperial Topaz', species: 'Topaz', variety: 'Imperial topaz', origin: 'Ouro Preto, Brazil', treatment: 'No heat', cut: 'Octagonal step', clarity: 'Eye-clean', color: 'Golden sherry orange', ct: 4.1, lab: 'GIA', note: 'From the only district that produces true imperial colour.' },
    { gem: 'ceylon', name: 'Ceylon Sapphire', species: 'Corundum', variety: 'Blue sapphire', origin: 'Ratnapura, Sri Lanka', treatment: 'Heated', cut: 'Oval mixed', clarity: 'Eye-clean', color: 'Medium cornflower blue', ct: 1.34, lab: 'GIA', note: 'Bright, open blue typical of the Ratnapura gravels.' },
    { gem: 'emerald', name: 'Colombian Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Chivor, Colombia', treatment: 'Minor oil', cut: 'Emerald cut', clarity: 'Light jardin', color: 'Bluish green, medium', ct: 0.92, lab: 'Gübelin', note: 'Chivor material leans cool and bluish, with a light garden.' },
    { gem: 'ruby', name: 'Mozambique Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Montepuez, Mozambique', treatment: 'Heated', cut: 'Oval mixed', clarity: 'Slightly included', color: 'Vivid red', ct: 1.08, lab: 'GIA', note: 'Clean, saturated red from the Montepuez deposit.' },
  ],
  fine: [
    { gem: 'padparadscha', name: 'Padparadscha Sapphire', species: 'Corundum', variety: 'Padparadscha', origin: 'Ratnapura, Sri Lanka', treatment: 'No heat', cut: 'Cushion mixed', clarity: 'Eye-clean', color: 'Pinkish orange, lotus', ct: 1.56, lab: 'SSEF', note: 'A balanced pink-orange that holds the padparadscha call.' },
    { gem: 'alexandrite', name: 'Brazilian Alexandrite', species: 'Chrysoberyl', variety: 'Alexandrite', origin: 'Hematita, Brazil', treatment: 'None', cut: 'Cushion mixed', clarity: 'Eye-clean', color: 'Teal green to purplish red', ct: 1.21, lab: 'Gübelin', note: 'Strong colour change between daylight and candlelight.' },
    { gem: 'emerald', name: 'Muzo Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Muzo, Colombia', treatment: 'Insignificant oil', cut: 'Emerald cut', clarity: 'Light jardin', color: 'Vivid green', ct: 1.88, lab: 'Gübelin', note: 'Warm, saturated Muzo green with a soft, even garden.' },
    { gem: 'ruby', name: 'Burmese Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Mogok, Myanmar', treatment: 'Heated', cut: 'Oval mixed', clarity: 'Slightly included', color: 'Vivid red, strong fluorescence', ct: 1.62, lab: 'SSEF', note: 'Mogok fluorescence gives the red its inner glow.' },
    { gem: 'ceylon', name: 'Royal Ceylon Sapphire', species: 'Corundum', variety: 'Blue sapphire', origin: 'Elahera, Sri Lanka', treatment: 'No heat', cut: 'Oval mixed', clarity: 'Eye-clean', color: 'Royal blue', ct: 3.04, lab: 'SSEF', note: 'Unheated, with the deeper tone graders call royal.' },
  ],
  exceptional: [
    { gem: 'paraiba', name: 'Paraíba Tourmaline', species: 'Tourmaline', variety: 'Cuprian elbaite', origin: 'São José da Batalha, Brazil', treatment: 'No heat', cut: 'Pear brilliant', clarity: 'Eye-clean', color: 'Electric turquoise', ct: 2.14, lab: 'Gübelin', note: 'Copper-bearing material from the original Batalha hill.' },
    { gem: 'ruby', name: 'Pigeon’s Blood Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Mogok, Myanmar', treatment: 'No heat', cut: 'Oval mixed', clarity: 'Slightly included', color: 'Pigeon’s blood red', ct: 2.03, lab: 'SSEF', note: 'Unheated Mogok red with fine silk and full fluorescence.' },
    { gem: 'emerald', name: 'No-Oil Muzo Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Muzo, Colombia', treatment: 'No oil', cut: 'Emerald cut', clarity: 'Very light jardin', color: 'Vivid green', ct: 2.61, lab: 'Gübelin', note: 'No clarity enhancement, which very few emeralds can claim.' },
    { gem: 'padparadscha', name: 'Lotus Padparadscha', species: 'Corundum', variety: 'Padparadscha', origin: 'Ratnapura, Sri Lanka', treatment: 'No heat', cut: 'Cushion mixed', clarity: 'Eye-clean', color: 'Sunset pink-orange', ct: 3.12, lab: 'SSEF', note: 'Over three carats, unheated, with textbook lotus colour.' },
  ],
  museum: [
    { gem: 'kashmir', name: 'Kashmir Sapphire', species: 'Corundum', variety: 'Blue sapphire', origin: 'Kashmir, Himalaya', treatment: 'No heat', cut: 'Cushion mixed', clarity: 'Velvety, fine silk', color: 'Cornflower royal blue', ct: 3.06, lab: 'SSEF', note: 'Old-mine Kashmir, unheated, with the sleepy velvet glow.' },
  ],
}

function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SHAPE: Record<string, [number, number]> = {
  'Round brilliant': [1, 0.62], 'Octagonal step': [0.7, 0.46], 'Oval mixed': [0.79, 0.5],
  'Emerald cut': [0.76, 0.5], 'Cushion mixed': [0.88, 0.58], 'Pear brilliant': [0.68, 0.42],
}
const DENSITY: Record<string, number> = { Corundum: 4.0, Beryl: 2.72, Spinel: 3.6, Topaz: 3.53, Tourmaline: 3.06, Chrysoberyl: 3.73 }

function dims(ct: number, cut: string, species: string) {
  const [w, d] = SHAPE[cut] ?? [0.8, 0.5]
  const vol = (ct * 0.2) / (DENSITY[species] ?? 3.5) * 1000 // mm³
  const L = Math.cbrt(vol / (w * d * 0.42))
  return `${L.toFixed(2)} × ${(L * w).toFixed(2)} × ${(L * d).toFixed(2)} mm`
}

function reportNo(lab: string, r: () => number) {
  const n = (len: number) => Array.from({ length: len }, () => Math.floor(r() * 10)).join('')
  if (lab === 'GIA') return `22${n(8)}`
  if (lab === 'SSEF') return `1${n(5)}`
  return `2${n(3)}${n(4)}`
}

function buildDeck(): Stone[] {
  const r = mulberry32(1911)
  const out: Stone[] = []
  let id = 1
  for (const tierId of TIER_ORDER) {
    const tier = TIERS[tierId]
    const tpls = TPL[tierId]
    // symmetric offsets so each tier averages exactly its sample appraisal
    const offsets: number[] = []
    const spread = tier.approx * 0.14
    for (let i = 0; i < Math.floor(tier.count / 2); i++) {
      const d = Math.round((r() * spread) / 50) * 50
      offsets.push(d, -d)
    }
    if (tier.count % 2) offsets.push(0)
    for (let i = offsets.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));[offsets[i], offsets[j]] = [offsets[j], offsets[i]]
    }
    for (let i = 0; i < tier.count; i++) {
      const t = tpls[i % tpls.length]
      const value = tier.approx + offsets[i]
      const carat = +(t.ct * (1 + (offsets[i] / tier.approx) * 1.1) + (r() - 0.5) * 0.06).toFixed(2)
      out.push({
        id, serial: `MV·I·${String(id).padStart(3, '0')}`, tier: tierId, gem: t.gem,
        name: t.name, species: t.species, variety: t.variety, carat, origin: t.origin,
        treatment: t.treatment, cut: t.cut, dims: dims(carat, t.cut, t.species),
        clarity: t.clarity, color: t.color, lab: t.lab, reportNo: reportNo(t.lab, r),
        value, hue: GEM_HUE[t.gem], note: t.note,
      })
      id++
    }
  }
  return out
}

export const DECK: Stone[] = buildDeck()
export const stoneById = (id: number) => DECK[id - 1]

export type Outcome = 'held' | 'vaulted' | 'floor' | 'delivery'
export interface DrawRecord {
  stoneId: number
  draw: number
  paddle: string
  outcome: Outcome
  mine: boolean
  waybill?: string
}

// The room is already under way: 37 lots were opened by other (fictional) paddles.
export function seedHistory(): DrawRecord[] {
  const r = mulberry32(77)
  const pick = (tier: TierId, n: number) => {
    const pool = DECK.filter(s => s.tier === tier).map(s => s.id)
    const res: number[] = []
    while (res.length < n) res.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
    return res
  }
  const ids = [...pick('collector', 31), ...pick('fine', 5), ...pick('exceptional', 1)]
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));[ids[i], ids[j]] = [ids[j], ids[i]]
  }
  return ids.map((stoneId, i) => {
    const x = r()
    const s = stoneById(stoneId)
    const outcome: Outcome = s.tier !== 'collector' ? (x < 0.75 ? 'vaulted' : 'delivery') : x < 0.5 ? 'floor' : x < 0.9 ? 'vaulted' : 'delivery'
    let paddle = String(100 + Math.floor(r() * 180))
    if (paddle === MY_PADDLE) paddle = '203'
    return { stoneId, draw: i + 1, paddle, outcome, mine: false }
  })
}

export const usd = (n: number) => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US')
export const pct = (n: number, d = 1) => (n * 100).toFixed(d) + '%'
export const asset = (file: string) => `./assets/${file}`
export const gemSheet = (g: GemKey) => asset(`gem-${g}.webp`)
export const gemPlate = (g: GemKey) => asset(`gem-${g}-plate.webp`)
export const gemThumb = (g: GemKey) => asset(`gem-${g}-thumb.webp`)

export const OUTCOME_LABEL: Record<Outcome, string> = {
  held: 'Held, undecided',
  vaulted: 'Kept in the vault',
  floor: 'Sold to the floor',
  delivery: 'Insured delivery',
}
