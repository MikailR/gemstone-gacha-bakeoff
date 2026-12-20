// All figures, serials and report references in this file are ILLUSTRATIVE SAMPLE DATA.
export type TierId = 'collector' | 'fine' | 'exceptional' | 'grail';
export type GemKey = 'ruby' | 'sapphire' | 'emerald' | 'paraiba' | 'padparadscha' | 'alexandrite' | 'spinel' | 'topaz';

export const PACK_PRICE = 5000;
export const BUYBACK_RATE = 0.85;
export const AVG_VALUE = 5500;
export const SERIES = { no: '07', name: 'Cent Pierres', size: 100 };

export interface Tier { id: TierId; name: string; mark: string; fr: string; count: number; value: number; blurb: string }
export const TIERS: Record<TierId, Tier> = {
  collector: { id: 'collector', name: 'Collector', mark: 'I', fr: 'Pierre de Collection', count: 80, value: 3500, blurb: 'Clean, well-cut stones from recognised deposits.' },
  fine: { id: 'fine', name: 'Fine', mark: 'II', fr: 'Pierre Fine', count: 15, value: 7500, blurb: 'Scarcer varieties with stronger colour and origin.' },
  exceptional: { id: 'exceptional', name: 'Exceptional', mark: 'III', fr: 'Pierre d’Exception', count: 4, value: 20000, blurb: 'Classic origins, untreated, larger than two carats.' },
  grail: { id: 'grail', name: 'Grail', mark: 'IV', fr: 'Pièce de Musée', count: 1, value: 77500, blurb: 'One stone in the series. Museum protocol applies.' },
};
export const TIER_ORDER: TierId[] = ['collector', 'fine', 'exceptional', 'grail'];

export const GEM_HUE: Record<GemKey, string> = {
  ruby: '#e8203f', sapphire: '#3558ff', emerald: '#16b566', paraiba: '#1fd0dc',
  padparadscha: '#ff8f72', alexandrite: '#25ab90', spinel: '#ff4673', topaz: '#f0a04c',
};

export interface Stone {
  uid: string; tier: TierId; gem: GemKey; name: string; species: string; variety: string; origin: string;
  carat: number; cut: string; dims: string; treatment: string; clarity: string; color: string;
  lab: string; reportRef: string; value: number; comment: string;
}

interface Tpl {
  gem: GemKey; name: string; species: string; variety: string; origin: string; ct: [number, number];
  cut: string; ratio: [number, number]; treatment: string; clarity: string; color: string; lab: string; comment: string;
}
const T: Record<TierId, Tpl[]> = {
  collector: [
    { gem: 'spinel', name: 'Mahenge Spinel', species: 'Spinel', variety: 'Pink-red spinel', origin: 'Mahenge, Tanzania', ct: [1.2, 2.1], cut: 'Cushion, brilliant', ratio: [1, 1], treatment: 'No indications of treatment', clarity: 'Eye-clean', color: 'Vivid pinkish red', lab: 'GIA', comment: 'Strong red fluorescence under long-wave UV.' },
    { gem: 'topaz', name: 'Imperial Topaz', species: 'Topaz', variety: 'Imperial topaz', origin: 'Ouro Preto, Brazil', ct: [2.6, 4.4], cut: 'Octagonal, step', ratio: [1, 0.62], treatment: 'No indications of treatment', clarity: 'Eye-clean', color: 'Sherry orange', lab: 'GIA', comment: 'Pleochroism from golden to pinkish orange.' },
    { gem: 'sapphire', name: 'Ceylon Sapphire', species: 'Corundum', variety: 'Sapphire', origin: 'Ratnapura, Sri Lanka', ct: [0.9, 1.4], cut: 'Cushion, brilliant', ratio: [1, 0.86], treatment: 'Heated (traditional)', clarity: 'Slightly included', color: 'Medium blue', lab: 'SSEF', comment: 'Fine rutile needles partially dissolved.' },
    { gem: 'ruby', name: 'Mozambique Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Montepuez, Mozambique', ct: [0.7, 1.1], cut: 'Oval, brilliant', ratio: [1, 0.8], treatment: 'Heated (traditional)', clarity: 'Slightly included', color: 'Red', lab: 'GIA', comment: 'Even colour distribution, good transparency.' },
  ],
  fine: [
    { gem: 'padparadscha', name: 'Padparadscha Sapphire', species: 'Corundum', variety: 'Padparadscha sapphire', origin: 'Sri Lanka', ct: [1.0, 1.6], cut: 'Cushion, brilliant', ratio: [1, 0.88], treatment: 'No indications of heating', clarity: 'Eye-clean', color: 'Pinkish orange', lab: 'SSEF', comment: 'Colour stable after a fade test (sample remark).' },
    { gem: 'alexandrite', name: 'Brazilian Alexandrite', species: 'Chrysoberyl', variety: 'Alexandrite', origin: 'Hematita, Brazil', ct: [0.8, 1.3], cut: 'Round, brilliant', ratio: [1, 1], treatment: 'No indications of treatment', clarity: 'Eye-clean', color: 'Bluish green to purplish red', lab: 'Gübelin', comment: 'Distinct colour change between daylight and incandescent light.' },
    { gem: 'emerald', name: 'Colombian Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Chivor, Colombia', ct: [1.0, 1.6], cut: 'Octagonal, step', ratio: [1, 0.74], treatment: 'Minor clarity enhancement (oil)', clarity: 'Moderately included', color: 'Bluish green', lab: 'Gübelin', comment: 'Three-phase inclusions typical of the stated origin.' },
    { gem: 'paraiba', name: 'Cuprian Tourmaline', species: 'Tourmaline', variety: 'Paraíba-type tourmaline', origin: 'Alto Ligonha, Mozambique', ct: [1.1, 1.8], cut: 'Oval, brilliant', ratio: [1, 0.76], treatment: 'Heated', clarity: 'Slightly included', color: 'Neon greenish blue', lab: 'GIA', comment: 'Copper and manganese bearing.' },
  ],
  exceptional: [
    { gem: 'ruby', name: 'Burmese Ruby', species: 'Corundum', variety: 'Ruby', origin: 'Mogok, Myanmar', ct: [1.6, 2.1], cut: 'Oval, brilliant', ratio: [1, 0.8], treatment: 'No indications of heating', clarity: 'Slightly included', color: 'Vivid red', lab: 'Gübelin', comment: 'Colour of the type the trade calls “pigeon’s blood”.' },
    { gem: 'emerald', name: 'Muzo Emerald', species: 'Beryl', variety: 'Emerald', origin: 'Muzo, Colombia', ct: [2.1, 2.8], cut: 'Octagonal, step', ratio: [1, 0.74], treatment: 'No clarity enhancement', clarity: 'Slightly included', color: 'Vivid green', lab: 'SSEF', comment: 'No fissure filling detected at the time of testing.' },
    { gem: 'paraiba', name: 'Paraíba Tourmaline', species: 'Tourmaline', variety: 'Paraíba tourmaline', origin: 'São José da Batalha, Brazil', ct: [1.6, 2.2], cut: 'Oval, brilliant', ratio: [1, 0.76], treatment: 'No indications of heating', clarity: 'Slightly included', color: 'Electric blue', lab: 'GIA', comment: 'Copper-bearing; saturation rarely seen above one carat.' },
    { gem: 'sapphire', name: 'Burmese Sapphire', species: 'Corundum', variety: 'Sapphire', origin: 'Mogok, Myanmar', ct: [3.0, 3.6], cut: 'Cushion, brilliant', ratio: [1, 0.86], treatment: 'No indications of heating', clarity: 'Eye-clean', color: 'Deep saturated blue', lab: 'SSEF', comment: 'Colour of the type the trade calls “royal blue”.' },
  ],
  grail: [
    { gem: 'sapphire', name: 'Kashmir Sapphire', species: 'Corundum', variety: 'Sapphire', origin: 'Kashmir (historic Padar deposit)', ct: [4.12, 4.12], cut: 'Cushion, brilliant', ratio: [1, 0.86], treatment: 'No indications of heating', clarity: 'Eye-clean, velvety', color: 'Cornflower blue', lab: 'SSEF', comment: 'Fine “silk” lends the soft, velvety lustre prized in this origin.' },
  ],
};

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds the finite 100-stone deck: 80 / 15 / 4 / 1. */
export function buildDeck(seed = 7): Stone[] {
  const r = mulberry(seed);
  const out: Stone[] = [];
  let n = 0;
  for (const tier of TIER_ORDER) {
    const tpls = T[tier];
    for (let i = 0; i < TIERS[tier].count; i++) {
      const t = tpls[i % tpls.length];
      const carat = Math.round((t.ct[0] + (t.ct[1] - t.ct[0]) * r()) * 100) / 100;
      // rough dimensions from carat weight and outline ratio (display only)
      const L = Math.cbrt(carat / (0.0115 * t.ratio[1] * 0.62)) ;
      const dims = `${L.toFixed(2)} × ${(L * t.ratio[1]).toFixed(2)} × ${(L * t.ratio[1] * 0.62).toFixed(2)} mm`;
      const num = String(Math.floor(1000000 + r() * 8999999));
      out.push({
        uid: `s${seed}-${n++}`, tier, gem: t.gem, name: t.name, species: t.species, variety: t.variety, origin: t.origin,
        carat, cut: t.cut, dims, treatment: t.treatment, clarity: t.clarity, color: t.color, lab: t.lab,
        reportRef: `SAMPLE-${t.lab.slice(0, 3).toUpperCase()}-${num.slice(0, 3)} ${num.slice(3)}`,
        value: TIERS[tier].value, comment: t.comment,
      });
    }
  }
  return out;
}

export const SAMPLE_BY_TIER: Record<TierId, { gem: GemKey; label: string }[]> = {
  collector: T.collector.map((t) => ({ gem: t.gem, label: t.name })),
  fine: T.fine.map((t) => ({ gem: t.gem, label: t.name })),
  exceptional: T.exceptional.map((t) => ({ gem: t.gem, label: t.name })),
  grail: T.grail.map((t) => ({ gem: t.gem, label: t.name })),
};

export const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
export const pad3 = (n: number) => String(n).padStart(3, '0');
export const serialOf = (door: number) => `ARV-${SERIES.no}-${pad3(door)}`;
export const strip = (gem: string) => `./assets/gems/${gem}-strip.webp`;
export const plate = (gem: string) => `./assets/gems/${gem}-plate.webp`;
export const FRAMES = 9;

/** Compact treatment label for tight layouts. */
export const shortTreatment = (t: string) =>
  t.startsWith('No indications of heating') ? 'No heat' : t.startsWith('No indications of treatment') ? 'Untreated'
    : t.startsWith('No clarity') ? 'No oil' : t.startsWith('Minor') ? 'Minor oil' : 'Heated';
