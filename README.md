# Arvène — Coffre Privé, Genève

**Slot `fable-1` · Creative territory: Swiss Vault & Maison Atelier**

Arvène is an invented maison (named after the Arve, the river that meets the Rhône in Geneva) for a
prototype of high-ticket "pack ripping" with vaulted, investment-grade coloured gemstones. A pack is a
**cassette**: a brushed-titanium deposit box, sealed with a serialised paper band, signed out from a wall
of one hundred numbered compartments.

> Everything is mock. Prices, appraisals, serials, report references and terms are **illustrative sample
> data**. No payments, wallets or backend. Arvène is not affiliated with, or endorsed by, GIA, Gübelin,
> SSEF or any other laboratory, vault operator or marketplace.

## Run it

```bash
npm install
npm run dev        # local development
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/
```

`vite.config.ts` uses `base: './'` and every asset URL is relative, so `dist/` works from any subpath.

## How to review both pulls quickly

| You want | Do this |
| --- | --- |
| A Grail pull right away | **Preview a Grail pull** in the hero, beside the vault wall, on the reveal card, or on the stone page |
| A specific tier | Pick it in **Reviewer demo · next draw** under the sign-out button (Natural / Collector / Fine / Exceptional / Grail) |
| A natural draw | Choose any compartment on the wall, then **Sign out & break the seal** |
| Another one | **Rip another cassette** on the reveal card or the stone page |

The ritual needs no precision: the seal and the crown can be dragged, tapped, or driven from the keyboard
(Enter / Space). The mock balance tops itself up, so a reviewer can never get stuck.

## What is in the prototype

1. **Landing and series** — hero, live four-tier deck table (80 / 15 / 4 / 1), and a 10 × 10 vault wall
   where opened compartments are marked with the tier that was found.
2. **The ritual** (the centrepiece)
   - *Act I, the seal*: drag the brass tab to tear the serialised band.
   - *Act II, the lock*: turn a knurled crown 270° through nine detents; the bolts retract as you turn.
   - *Act III, the cassette*: the lids part, light leaks from the seam, the stone appears as a silhouette
     and then takes its colour.
   - Choreography scales with tier. A Grail adds a fourth, exclusive step: a gilt inner seal that must be
     pressed and held under "Protocole Musée".
   - The reveal card is a held composition for screen recording: origin, name, tier hallmark, then the
     appraised value counting up.
3. **Stone and dossier** — an inspection tray where dragging rocks the stone through nine ray-traced
   frames, a 10× loupe over a high-resolution plate, a daylight / incandescent switch for alexandrite,
   and a paper dossier with species, weight, cut, measurements, colour, clarity, origin opinion,
   treatment, mock report reference, vault serial and sample appraisal.
4. **Post-reveal actions** — Vault & keep, Instant buyback (payout math, updates the mock balance and
   ledger), Insured delivery (three-step mock dispatch), Share pull (a 1080 × 1920 card drawn on canvas,
   downloadable as PNG, with a copyable caption).
5. **My vault** — collection grid with status, totals and a ledger.
6. **Consign** (stone owners) — describe a stone and its report to get an indicative appraisal band,
   likely tier, fees and payout.
7. **Reserve** (capital partners) — how the 85% bid is funded, with a commitment simulator and sample terms.
   It also shows buybacks made during the session.

Optional Web Audio (ticks, tear, bolt, a bell per tier) can be muted from the nav.

## Stack

Vite, React 18+, TypeScript, hand-written CSS. No UI or animation libraries. Fonts are bundled
(Bodoni Moda, Inter Tight, IBM Plex Mono via Fontsource), so there are no network requests at runtime.
Gem imagery is rendered with Blender 5.2 Cycles from `blender/render_gems.py`.

```
blender/render_gems.py   procedural faceted stones, studio lighting, tilt sequences
blender/pack.py          frames → WebP sprite strips and loupe plates
public/assets/gems/      the rendered assets
src/components/Ritual.tsx  the three-act opening and reveal card
src/components/GemViewer.tsx, Dossier.tsx, Actions.tsx, Landing.tsx, Collection.tsx, Consign.tsx, Liquidity.tsx
src/data.ts, store.tsx, audio.ts
tools/shot.mjs           dev-only scripted screenshots (headless Chrome)
```
