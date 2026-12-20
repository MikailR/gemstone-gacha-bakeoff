export const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const catalog = [
  [
    "aqua",
    "Aquamarine",
    "Brazil",
    "Beryl",
    "Heated",
    "Cushion",
    "Sea blue",
    "10 × 8 × 5",
    "Eye clean",
  ],
  [
    "emerald",
    "Colombian Emerald",
    "Colombia",
    "Beryl",
    "Minor oil",
    "Emerald",
    "Verdant green",
    "9 × 7 × 5",
    "Slight inclusions",
  ],
  [
    "sapphire",
    "Kashmir Sapphire",
    "Kashmir",
    "Corundum",
    "No heat",
    "Cushion",
    "Royal blue",
    "8 × 7 × 5",
    "Eye clean",
  ],
  [
    "ruby",
    "Burmese Ruby",
    "Mogok, Myanmar",
    "Corundum",
    "No heat",
    "Oval",
    "Pigeon blood",
    "9 × 7 × 5",
    "Eye clean",
  ],
  [
    "topaz",
    "Imperial Topaz",
    "Brazil",
    "Topaz",
    "None",
    "Round",
    "Sunset orange",
    "8 × 8 × 5",
    "Eye clean",
  ],
  [
    "spinel",
    "Rose Spinel",
    "Tanzania",
    "Spinel",
    "None",
    "Round",
    "Vivid pink",
    "7 × 7 × 4",
    "Eye clean",
  ],
];
export const tiers = ["Collector", "Fine", "Exceptional", "Grail"];
export const deck = Array.from({ length: 100 }, (_, i) => {
  const t = i < 80 ? 0 : i < 95 ? 1 : i < 99 ? 2 : 3;
  const [art, name, origin, species, treatment, cut, color, size, clarity] =
    catalog[t === 0 ? [0, 4, 5][i % 3] : t];
  const value = [3500, 7500, 20000, 77500][t];
  const ct = ([3.68, 2.34, 2.06, 3.12][t] + (i % 13) * 0.02).toFixed(2);
  return {
    id: "GV-01-" + String(i + 1).padStart(3, "0"),
    report: ["GIA", "Gübelin", "SSEF"][i % 3] + " · DEMO-" + (729031 + i),
    tier: tiers[t],
    t,
    art,
    name,
    origin,
    species,
    treatment,
    cut,
    color,
    size,
    clarity,
    value,
    ct,
    offer: value * 0.85,
  };
});
export type Stone = (typeof deck)[number];
