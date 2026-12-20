# Table & Culet — Monograph Nº 07, *The Darkroom Series*

Slot `fable-2` of the gemstone pack-ripping bake-off.
Territory: **Editorial Mineralogy & Optical Theater**.

> A prototype only. Every price, appraisal, report reference, vault serial and return is
> **illustrative sample data**. Laboratory names describe report *formats*; no laboratory,
> vault or dealer is affiliated with or endorses this work. No money moves.

## Concept

Table & Culet (the top and bottom facets of a cut stone) publishes vaulted coloured stones the way a
museum publishes a monograph: a finite edition of 100 numbered **plates**, each sealed in a black
**folio**. You do not "open a pack" — you take a folio into the **darkroom**, tear it down its
perforation, and a blade of white light escapes through the tear and splits into a spectrum. The
folio falls open, a single beam finds the stone, and its colour reaches the table before it does.

- **Standard pulls** stay in the darkroom: velvet black, one beam, caustics in the stone's colour.
- **The Grail (Museum tier)** blacks out, asks you to *hold still*, draws one spectral line across
  the dark — then the gallery lights come on and the whole stage inverts to museum white.

## Run

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/
```

`vite.config.ts` uses `base: './'` and every asset URL is relative, so `dist/` works from any subpath
(verified by serving it from `/sub/path/`).

## How to review both reveals quickly

In the Darkroom, under the folio (and in the side panel), there is a **Reviewer preview · next pull**
switch: `Deck odds · Standard · Exceptional · Grail`. Choose one, then tear.

- Tear by **dragging down** the folio (mouse or touch). Let go past ~70% and it finishes itself.
- Or **tap the instruction line** under the folio and it tears itself; or press **Space/Enter** repeatedly.
- After a reveal, **Rip another folio** is at the foot of the dossier panel. When sample credit runs
  out the folio offers to add more; **Reset the prototype** is in the footer.

## Features

| Flow | What is there |
| --- | --- |
| Landing / selection | Editorial hero, a tray of six sealed folios to choose from, the full deck table (80 / 15 / 4 / 1) with live "still sealed" counts, the deck arithmetic, and an interactive specimen viewer per tier |
| The ritual | Drag-to-tear folio with canvas light blade, chromatic fringes and spectral fans; haptic ticks and Web Audio paper/chime synth (toggle in header); tier-specific beam choreography; Grail gallery inversion |
| Stone & dossier | Blender-rendered stones as 16-frame rocking loops that lean toward your pointer; full mock dossier (species, variety, weight, measurements, cut, colour, clarity, origin, treatment, sample report ref., vault serial, appraisal) |
| Decisions | Vault & keep · Instant buyback with net-payout maths and balance update · Insured delivery booking · Share pull — a 1080×1920 collector card drawn on canvas with download / copy image / copy caption |
| Collection | Ledger (held, appraised, buyback floor, credit) and plate cards that reopen the stone, dossier and actions |
| Consign | Live intake estimator: appraisal band, tier placement, consignor payout preview, mock intake |
| Underwrite | How the buyback pool works, a commitment simulator and sample terms |

## Stack

Vite 8 · React 19 · TypeScript · hand-written CSS · Canvas 2D · Web Audio. Fonts are bundled
(`@fontsource`): Bodoni Moda, Instrument Sans, IBM Plex Mono. No runtime network requests.

## Layout

```
blender/render_gems.py   Cycles script that builds and renders the nine stones
blender/pack_sprites.py  grades frames and packs 4×4 WebP sprite sheets + thumbnails
public/assets/           rendered stones (<stone>.webp, <stone>-thumb.webp)
src/Ritual.tsx           folio, tear gesture, light canvas, reveal choreography
src/optics.tsx           Stone sprite player, canvas caustics
src/Dossier.tsx          dossier, actions, buyback / delivery / share sheets
src/Series.tsx           landing        src/Collection.tsx  vault
src/Market.tsx           consign + underwrite
src/data.ts, store.tsx   sample deck, reducer, localStorage persistence
scripts/shots.mjs        headless-Chrome walkthrough used for QA screenshots
```
