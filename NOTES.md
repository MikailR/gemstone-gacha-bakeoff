# Notes — Table & Culet (fable-2)

## Design rationale

**One idea, carried everywhere: light getting into a dark place.** Gem value is an optical fact —
colour, dispersion, brilliance — so the ritual is an optics demonstration rather than a game of
chance. The pack is a sealed folio; the gesture is a tear; the reward is light.

- **Brand.** *Table & Culet* names the first and last facets of a cut stone. The series is a
  "monograph", stones are "plates", packs are "folios". That vocabulary keeps the product in the
  world of museum publishing and away from casino language (no "spin", "jackpot" or "loot").
- **Type.** Bodoni Moda (optical-size axis, so hairlines sharpen at display sizes) for the
  high-fashion editorial voice; Instrument Sans for reading; IBM Plex Mono for specimen labels,
  serials and anything that is data. Sharp corners, hairline rules, no cards-with-shadows on dark.
- **Colour.** Warm darkroom black and gallery bone. One accent only: safelight red, the colour
  of a darkroom lamp. The spectrum appears solely as *light* (a hairline rule, the fans through
  the tear, caustics) and never as UI chrome, so it cannot read as a crypto gradient.
- **Darkroom vs gallery.** Standard tiers resolve in the dark. The Museum-tier pull is the only
  moment the stage turns white — a circular wipe from the stone outward, caustics switching from
  additive light to multiplied colour on paper. The rarity is expressed by the room changing,
  not by louder effects. No confetti, no banners.
- **Built for a 9:16 recording.** The tear is a vertical drag down the centre of a tall folio, so
  on a phone the blade of light splits the whole screen top to bottom. The reveal frame holds
  stone, tier, name, weight, origin and (sample) value in one viewport with nothing to scroll.
  The share card is the same composition at 1080×1920.
- **Suspense without a slot machine.** The outcome is fixed when the tear completes; what follows
  is a develop sequence: flash → afterimage → slit beam → a first colour named in words → the
  stone resolving from overexposure. Higher tiers get a longer beam and a spectral line; the Grail
  gets a blackout and "Hold still."
- **Honesty in the numbers.** The deck is printed in full, including the arithmetic
  (80×3,500 + 15×7,500 + 4×20,000 + 1×77,500 = 550,000 → mean 5,500). Buyback shows the net
  against the folio price, in red when it is a loss. Every figure is tagged as sample data, and
  lab names are only ever "‑style format", with report refs prefixed `SAMPLE-`.
- **Two-sided market as first-class tabs.** *Consign* and *Underwrite* sit in the main navigation
  beside the Darkroom and reuse the same ledger/estimate components. The pool is sized from the
  deck itself (85% × $550,000 = $467,500), so the liquidity story follows from the pack maths.

## Blender / visual pipeline

`blender/render_gems.py` (Blender 5.2, Cycles, CPU) — everything is procedural, no external assets.

1. **Geometry.** Each stone is a convex hull of facet-junction rings (table, star/bezel, upper
   girdle, girdle, lower girdle, pavilion mains, culet) laid on an outline function: superellipse
   for cushions, stretched circle for ovals, clipped rectangle rings with a keel for the emerald's
   step cut. Coplanar hull triangles are dissolved so facets shade flat.
2. **Material.** Three Glass BSDFs (R, G, B) at slightly different IORs are added together — a
   cheap, single-pass dispersion that gives real coloured fire at facet edges. Body colour comes
   from Volume Absorption, so thick parts of the stone are deeper in colour, as in life. IOR is
   per species (corundum 1.77, beryl 1.58, tourmaline 1.64…).
3. **Studio.** A world shader makes a blotched bright/dark dome above (hard contrast is what makes
   facets read), a dark cap at the zenith to keep glare off the table, and a pale bounce below to
   light the body colour. Strip panels and pin lights add the sharp flashes. Orthographic camera,
   transparent film.
4. **Rocking loop.** 16 frames per stone; the stone precesses at a fixed 13° tilt. Frame index
   equals lean direction, so the web player can lean the stone toward the pointer and cross-fade
   neighbouring frames. 448 px, 56 adaptive samples, OpenImageDenoise (~10 s a frame on 8 cores).
5. **Pack.** `blender/pack_sprites.py` applies a light per-stone grade and writes a 4×4 WebP
   sprite (~270 KB) plus a thumbnail to `public/assets/`.

In the browser, **Canvas 2D** does the rest: the ragged blade of light through the tear (one shared
jagged line clips both folio halves and steers the blade), chromatic fringes, blurred spectral
fans, and the caustic field of streaks and crescents around the stone.

## Tradeoffs

- **Sprites, not live WebGL refraction.** Path-traced frames look more like a real stone than a
  real-time shader would, and cost nothing on a phone. The price is a fixed 16-direction rock
  instead of free rotation.
- **Caustics are painted, not simulated.** They are tuned to feel right (colour, flicker,
  spectral share by tier) rather than derived from the geometry.
- **Nine renders for a hundred plates.** Plates of the same variety share an image and differ in
  weight, measurements, value and references.
- **The Grail colour.** A stage that inverts to white is a strong signal; I kept sound and motion
  restrained there on purpose, which is quieter than some will expect from a "grail" moment.
- **Reviewer switch is visible.** It is labelled as a reviewer preview and would not ship; when a
  forced tier runs out the unowned deck is quietly re-sealed so the demo never dead-ends.
- **Economics are a sketch.** Consignor share, standby fee and resale recovery are invented
  sample parameters chosen to be internally consistent, not a proposed business model.

## What I would push next

- Render each plate individually (inclusions, silk, per-stone proportions) and a second lighting
  pass for alexandrite's colour change, switchable in the viewer.
- Real caustics: bake a caustic texture per stone in Cycles/LuxCore and project it, or trace the
  actual facet normals in a WebGL pass.
- Device-orientation rocking on phones, and a recorded-clip export (MediaRecorder) of the reveal
  beside the still share card.
- A physical-feeling tear: paper fibres along the edge, tear resistance tied to drag speed, and
  richer audio.
- Accessibility pass beyond the current keyboard tear, focus states and reduced-motion handling:
  screen-reader narration of the reveal sequence and focus trapping in sheets.
