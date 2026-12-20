# Design notes — Maison Vauclair

## Rationale

**One metaphor, held all the way through.** The brief asks for pack ripping that never reads as a casino, plus a two-sided marketplace that is not bolted on. An auction salon solves both at once: it already has sealed lots, paddles, hammers, consignors, a house guarantee and a published catalogue. So nothing is called a pack, a spin or a jackpot. The buyback is a standing bid, liquidity providers are a syndicate, depositors are consignors, and all three are introduced on the landing page as "three seats at the same table".

**The finite deck is the product, so it is always visible.** All 100 stones are catalogued before sealing and shown in full. The room opens mid-series (37 sample draws already hammered) so the first thing a visitor sees is a room with history: 63 lots left, the Museum stone still inside, and odds that are computed from what actually remains. Every draw the visitor makes changes those numbers and appends a line to the ledger. That is the honest version of gacha tension: scarcity you can audit.

**Palette and type.** Green-black baize, ivory catalogue paper, brass and oxblood wax; no neon, no gradients-for-their-own-sake. Cormorant Garamond for display, Hanken Grotesk for small-caps labels, IBM Plex Mono for figures and serials. Dark surfaces hold the stones and the theatre; ivory "paper" surfaces hold anything documentary (dossier, ledger, forms, settlement maths), so the eye learns that paper means record.

**The ritual.** One gesture: tear a paper ribbon from left to right until it reaches the wax seal.
- The tear is irreversible and follows the finger; light leaks through the slit as it lengthens, with soft ticks (audio and vibration where available).
- The seal cracks in two, the folio parts, and a bar of white light opens. The light is neutral at first; then it takes the colour of the stone before the stone appears. That "colour tell" is the shareable beat: a viewer sees blue flood the room a full second before the sapphire resolves.
- Choreography scales with tier rather than adding decoration. Collector and Fine resolve in about three seconds. Exceptional adds a held breath ("The room leans in"), dust motes in the light and a faint brass frame. Museum collapses the light to a single brass line, dims the whole interface including the navigation, holds ("The room falls silent"), then blooms slowly with a larger stone, a full frame and a longer chime. No confetti, no banners.
- The lock-up (tier, name, weight, origin, treatment) sits on the stage under the stone, so a phone screen recording captures the whole story without scrolling.

**Honesty in the numbers.** Tier values are generated with symmetric offsets so each tier averages exactly the brief's sample appraisal and the series totals $550,000. The floor is sized at 85% of that ($467,500), which is why it can promise a bid on every lot. The buyback sheet shows the result against the $5,000 lot price, including when it is a loss. The liquidity simulator goes negative when resale falls far enough. Sample-data tags appear next to every cluster of figures, in the footer, in the dossier and on the share card itself.

## Blender / visual pipeline

- `blender/render_gems.py` runs headless in Blender 5.2.6 with Cycles (CPU, 64 adaptive samples, OpenImageDenoise, 512 px, transparent film).
- **Geometry** is procedural: crown, girdle and pavilion rings are generated from an outline function (round, oval, cushion via superellipse, pear) or cut-corner rectangles (step cuts), then passed through a convex hull so every facet is planar and flat-shaded. Nine stones: ruby, Kashmir sapphire, Ceylon sapphire, emerald, Paraíba, padparadscha, alexandrite, spinel, imperial topaz.
- **Material** is clear glass at the species' refractive index plus volume absorption, so colour deepens with path length the way it does in a real stone, rather than being painted on the surface.
- **Lighting** is a black studio of emissive panels hidden from camera: a soft key, ten vertical strips for facet contrast, nine pin lights for scintillation and a weak under-bounce so pavilion windows never go dead.
- Intermediate PNG frames are written to `blender/frames/` (not kept in the slot; rerun the script to regenerate, about 30 minutes on 8 CPU cores).
- Each stone is rendered as a **12-frame rocking sequence** (±20°), the way a dealer rocks a stone under a lamp. `blender/pack_sprites.py` packs the frames into a 4×3 WebP sheet (2048×1536, mobile-GPU safe) plus a still plate and a thumbnail.
- In the browser, `StoneSprite` scrubs the sheet with the pointer and idles with a slow rock. `Caustics` is a 2D canvas drawing additive ray fans and dust motes in the stone's hue behind it. The alexandrite gets a daylight / candlelight toggle (a hue rotation standing in for its colour change).
- The sealed lot, ribbon and wax seal are CSS, so they can be torn, cracked and parted under direct pointer control.

## Tradeoffs

- **Sprite sequence instead of live WebGL refraction.** Path-traced frames give truer internal reflections than a real-time shader would at this budget, at the cost of a single rocking axis rather than free rotation.
- **Convex-hull facets** are fast and always valid, but less regular than a true brilliant facet diagram; table reflections can read as large pale panes on the cushion cuts.
- **Nine renders for one hundred stones.** Stones of the same species and cut share a render; weight, dimensions and report data differ per stone.
- **The pack is CSS, not rendered.** It keeps the tear fully interactive, but it is flatter than a Blender-rendered case would be.
- **The reviewer control lives in the product UI** (clearly fenced with a dashed border) rather than in a hidden menu, trading a little polish for zero friction when judging.
- Pricing, consignment and syndicate models are deliberately simple sample formulas.

## What I would push next

- Per-stone renders with true facet diagrams, spectral dispersion and inclusions (emerald jardin, sapphire silk), plus a second rocking axis driven by device tilt.
- A rendered lot case with a physical ribbon simulation, and a short exportable video of the reveal rather than a still card.
- A live room: other paddles drawing in real time, the odds table ticking, and a closing auction for stones the floor acquired.
- A fuller consignor journey (collection, re-examination, reserve negotiation) and syndicate reporting once a series closes.
- Accessibility pass with screen-reader narration of the reveal beats, and real-device testing of haptics.
