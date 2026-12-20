# Gemstone pack-ripping bake-off — comparison

Brief: premium luxury pack ripping for investment-grade gemstones, premium and viral UX, UI/UX only. Three prototypes from GPT-6.3 Astra (Codex) and three from Fable 5.2 (Claude Code). Matching slot numbers share a creative territory.

Board: https://mikailr.github.io/gemstone-gacha-bakeoff/

Reviewed Dec 20, 2026 in headless Chrome at 1440×900 (desktop) and 390×844 (mobile), driving each prototype through its sealed state and its Grail reveal, plus standard reveals where noted. All six load with HTTP 200, no failed requests, no page errors and no horizontal overflow on either size. Screenshots are in `screenshots/`.

## Summary

| Slot | Model | Territory | Prototype | Preview | Branch |
|---|---|---|---|---|---|
| astra-1 | GPT-6.3 Astra (Codex) | 1 · Swiss Vault & Maison Atelier | Valcère Genève — Geneva Reserve | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/astra-1/ | astra-1 |
| fable-1 | Fable 5.2 (Claude Code) | 1 · Swiss Vault & Maison Atelier | Arvène — Coffre Privé, Genève | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/fable-1/ | fable-1 |
| astra-2 | GPT-6.3 Astra (Codex) | 2 · Editorial Mineralogy & Optical Theater | Orvène — Chromatic Reserve | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/astra-2/ | astra-2 |
| fable-2 | Fable 5.2 (Claude Code) | 2 · Editorial Mineralogy & Optical Theater | Table & Culet — The Darkroom Series | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/fable-2/ | fable-2 |
| astra-3 | GPT-6.3 Astra (Codex) | 3 · Two-Sided Collector Exchange & Vault Syndicate | Velorne — Geneva Reserve | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/astra-3/ | astra-3 |
| fable-3 | Fable 5.2 (Claude Code) | 3 · Two-Sided Collector Exchange & Vault Syndicate | Maison Vauclair — Série I · The Hundred | https://mikailr.github.io/gemstone-gacha-bakeoff/previews/fable-3/ | fable-3 |

## Critiques

### astra-1 — Valcère Genève — Geneva Reserve
GPT-6.3 Astra (Codex), territory 1 · Swiss Vault & Maison Atelier.

Polished navy-and-gold watch-case look and clean tier cards, but the whole opening happens inside a small centred dialog, so the Grail reveal feels like a product modal rather than a moment. The Grail preview also drops the keep, buyback and delivery actions.

- Landing: `screenshots/astra-1-desktop-landing.png`
- Desktop reveal: `screenshots/astra-1-desktop-grail-reveal.png`
- Mobile reveal: `screenshots/astra-1-mobile-grail-reveal.png`

### fable-1 — Arvène — Coffre Privé, Genève
Fable 5.2 (Claude Code), territory 1 · Swiss Vault & Maison Atelier.

The most ambitious ritual: a brushed-titanium cassette opened in three acts (tear the seal, turn the knurled crown, lids part), plus a gilt press-and-hold 'Pièce de Musée' seal for the Grail. Feels like a vault, not a casino. The sapphire's Blender facets have some flat grey patches.

- Landing: `screenshots/fable-1-desktop-landing.png`
- Desktop reveal: `screenshots/fable-1-desktop-grail-reveal-final.png`
- Mobile reveal: `screenshots/fable-1-mobile-grail-reveal.png`

### astra-2 — Orvène — Chromatic Reserve
GPT-6.3 Astra (Codex), territory 2 · Editorial Mineralogy & Optical Theater.

Beautiful hero emerald with prismatic light and elegant serif type, but the opening is again a hold-to-unseal inside a dialog and the sealed pack is a flat guilloché card. The sunburst reveal is handsome but generic, and the same vault serial shows on every pull.

- Landing: `screenshots/astra-2-desktop-landing.png`
- Desktop reveal: `screenshots/astra-2-desktop-grail-reveal.png`
- Mobile reveal: `screenshots/astra-2-mobile-grail-reveal.png`

### fable-2 — Table & Culet — The Darkroom Series
Fable 5.2 (Claude Code), territory 2 · Editorial Mineralogy & Optical Theater.

The most original direction: a printed monograph where you tear the red tab down a perforation and the stone develops on a photographic plate beside a gemmological dossier. The Grail turns the plate to luminous paper. Distinctive and shareable; on mobile the dossier and actions sit below the fold.

- Landing: `screenshots/fable-2-desktop-landing.png`
- Desktop reveal: `screenshots/fable-2-desktop-grail-reveal.png`
- Mobile reveal: `screenshots/fable-2-mobile-grail-reveal.png`

### astra-3 — Velorne — Geneva Reserve
GPT-6.3 Astra (Codex), territory 3 · Two-Sided Collector Exchange & Vault Syndicate.

Rich burgundy salon with a strong pack render and a good full-screen light burst on the Grail, and a clear stone dossier. It shares the same 'Geneva Reserve' hero layout as astra-1, and the sealed pack shows the ruby through its window, which gives away the surprise.

- Landing: `screenshots/astra-3-desktop-landing.png`
- Desktop reveal: `screenshots/astra-3-desktop-grail-opening.png`
- Mobile reveal: `screenshots/astra-3-mobile-grail-reveal.png`

### fable-3 — Maison Vauclair — Série I · The Hundred
Fable 5.2 (Claude Code), territory 3 · Two-Sided Collector Exchange & Vault Syndicate.

Best expression of the two-sided idea: a private auction salon where the pack is a sealed lot with a wax seal and ribbon you tear, draws are numbered in a provenance ledger, the buyback is a standing floor bid, and Consign and Floor pages cover depositors and liquidity. Restrained and premium; some cushion-cut renders show large pale facets.

- Landing: `screenshots/fable-3-desktop-sale-room.png`
- Desktop reveal: `screenshots/fable-3-desktop-grail-reveal.png`
- Mobile reveal: `screenshots/fable-3-mobile-grail-reveal.png`

## Judgement

- **Strongest overall: fable-1 (Arvène).** It is the only prototype that turns opening into a multi-step physical ritual with a special Grail act, and it stays premium throughout.
- **Most original: fable-2 (Table & Culet).** The darkroom/monograph idea is the one direction that doesn't look like the others and would stand out when shared.
- **Best two-sided design: fable-3 (Maison Vauclair).** The auction-salon language makes packs, draws, buyback, consignment and liquidity read as one coherent business.
- **Astra:** all three are competent and attractive, but astra-1, astra-2 and astra-3 share a very similar hero layout ("Geneva Reserve", serif headline, pack on the right), and astra-1 and astra-2 keep the opening inside a dialog, which limits the drama of the reveal. Astra-3 has the best Astra reveal moment.
- **By territory:** Fable's prototype is stronger in all three territories. Astra's strongest is astra-3.

## Notes and interventions

- fable-1 and fable-3 were still running when the previous session was interrupted. Both finished on their own with working production builds (fable-1 at 04:47 ET, fable-3 at 04:48 ET). No repairs were needed and no prototype was restarted.
- astra-1 and astra-2 reported that browser checks were blocked in their sandbox; they were checked here instead.
- An early local check logged a 404 on the three Astra slots; a later request-level check found no failed requests on any slot. It was most likely a missing favicon on the first local server setup.
- The repository is public because GitHub Pages does not serve private repositories on this account's plan (the same happened with earlier private bake-off repos).
