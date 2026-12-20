# Maison Vauclair — Série I · The Hundred

Slot `fable-3` of the gemstone pack-ripping bake-off.
Territory: **Two-Sided Collector Exchange & Vault Syndicate** (private auction salon, finite 100-stone series, liquidity floor).

> UI prototype. Every stone, price, appraisal, lab report number, custody record and return figure is **illustrative sample data**. Lab names (GIA, Gübelin, SSEF) describe report *formats* only; nothing here claims partnership, certification or endorsement by any laboratory, vault operator, insurer or marketplace. No payments, wallets, auth or backend.

## Concept

Maison Vauclair is an invented private salon in Geneva. Its first series, *The Hundred*, is a finite deck of 100 catalogued gemstones sealed into 100 lots. The whole product is told in sale-room language rather than casino language:

| Brief term | In the salon |
| --- | --- |
| Pack | A **sealed lot** (lacquered folio, paper ribbon, oxblood wax seal) |
| Rip | **Tear the ribbon** until the seal cracks |
| Pull | A **draw**, numbered and entered in the provenance ledger against your paddle |
| Instant buyback | The **standing floor bid** at 85% of appraisal |
| Deposit a stone | **Consign** it into the next series |
| Provide liquidity | Take a seat in the **syndicate** that funds the floor |

Three seats, one table: collectors open lots, consignors supply them, the syndicate stands behind every one with a bid. Each page shows the same room from a different seat, and they share one state: selling a stone to the floor moves the floor's "deployed" meter, every draw changes the live odds, and the ledger records it.

## Run

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build to dist/
npm run preview   # serve dist/
```

`vite.config.ts` uses `base: './'` and every asset is referenced relatively (`./assets/...`, `./bundle/...`), so `dist/` works from any subpath. Fonts are bundled (no network calls).

## How to review the reveal (standard and Grail)

1. Go to **Sale Room** (top nav, or the centre tab on mobile).
2. Under the purchase button there is a dashed **Reviewer control**: `Honest draw · Collector · Fine · Exceptional · Grail pull`. It forces what the next lot holds. Leave it on *Honest draw* for a real random draw from the remaining deck.
3. Press **Take a sealed lot · $5,000**, then drag the brass tab across the ribbon (or use the arrow keys / "Open it for me").
4. After the reveal, **Open another lot** returns you to the same control. If the single Museum stone has already been drawn, the control offers a one-tap room reset (also in the footer).

Sound is off by default; the toggle sits in the corner of the stage.

## Features

- **Salon (landing)**: the brand, the hero stone you can rock with your pointer, live room status, the four tiers with live odds, the three seats, and why the stones are real.
- **The Hundred (catalogue + provenance ledger)**: all 100 stones listed up front, filterable by tier and status; each opens a dossier. The ledger starts with 37 sample draws by other paddles, so the room is already under way (63 sealed, Museum stone still inside).
- **Sale Room (the ritual)**: live odds table for the finite deck, explicit mock purchase, tear-the-ribbon interaction with haptic/audio ticks, wax seal crack, and tier-specific choreography (see NOTES). The stone is a Blender-rendered 12-frame rocking sequence you scrub with the pointer.
- **Dossier**: species, variety, weight, origin, treatment, cut, dimensions, clarity, colour, sample lab-format report number, vault serial, custody bay, sample appraisal.
- **Post-reveal actions**: Vault and keep · Instant buyback with full payout maths and a balance update · Insured delivery (three-step mock dispatch with waybill) · Share the pull (a 1080×1920 collector card drawn on canvas, with download, copy image and copy caption).
- **My Vault**: holdings, custody status, floor bid per stone, spend, proceeds and paper result; every action is available again from here.
- **Consign (supply side)**: stone specs and lab report in, indicative appraisal band, likely tier seat, and consignor payout preview out.
- **The Floor (liquidity side)**: committed / deployed / standing-by meter tied to real app state, how the floor works, and a commitment simulator that can show a loss.
- Responsive at 1440×900 and 390×844, keyboard-operable ribbon, reduced-motion support, state persisted in `localStorage`.

## Structure

```
blender/render_gems.py    procedural faceted cuts + Cycles studio, 9 stones × 12 frames
blender/pack_sprites.py   frames → 4×3 WebP sheets, plates and thumbnails
public/assets/            rendered gemstone assets
src/data.ts               the deck, tiers, sample economics (seeded, deterministic)
src/store.tsx             balance, draws, outcomes, floor and odds statistics
src/views/                Salon, Catalogue, Room, Vault, Consign, Floor
src/components/           Caustics canvas, StoneSprite, dossier, action modals
```
