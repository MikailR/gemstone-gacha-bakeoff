# Design notes — Arvène (slot fable-1)

## The idea in one line

A pack is not a foil pouch here. It is a **deposit-box cassette signed out of a Geneva vault**, and
opening it borrows the gestures of a vault and a watch: break a paper seal, turn a crown, let the light in.

## Rationale

- **Territory.** Swiss private vaulting and Place Vendôme ateliers are quiet places, so the interface is
  mostly obsidian, brushed titanium, cream report paper and one brass accent. The only saturated colour on
  any screen is the stone. That makes the reveal the loudest thing in the product without a single
  flashing element.
- **Two rooms.** Collectors work in the dark vault. Stone owners and capital partners work at a
  travertine "desk" (Consign and Reserve switch the whole shell to a light theme). The two-sided market
  reads as two sides of one counter instead of a bolted-on dashboard, and the Reserve page shows the
  buybacks made in the collector's session, so the loop is visible.
- **Tactility before spectacle.** Three physical acts, each with its own material and sound: paper
  (tear), steel (nine detents on a knurled crown, bolts retracting in proportion), light (lids parting).
  Every act also works with a tap or the keyboard, and a drag released past 70% completes itself, so the
  ritual never becomes a dexterity test.
- **Suspense is carried by information, not noise.** After the lock releases, the seam leaks white light
  for a beat whose length depends on tier. The stone first appears as a dark silhouette, so the cut is
  readable before the colour is. On the reveal card the order is origin, name, tier hallmark, then the
  value counting up. Higher tiers dim the room, add prismatic rays and a longer bell.
- **The Grail gets a different ritual, not a bigger animation.** A gilt inner seal appears and must be
  pressed and held ("Protocole Musée"). The extra step is the tell, and it gives someone recording their
  screen a moment where their own hand is in the shot. A thin brass frame then holds the composition.
- **No casino grammar.** No reels, no confetti, no countdown timers, no streaks. Odds are stated as counts
  of a finite deck (80 / 15 / 4 / 1), and the wall shows what has already been found.
- **Honesty of data.** Every figure carries a "sample" tag near it. The dossier wears a "Specimen ·
  illustrative sample" stamp, report references are prefixed `SAMPLE-`, lab names only describe a report
  *format*, and the footer, dossier and consign form each carry a no-affiliation line.
- **Typography.** Bodoni Moda for the maison voice (optical size pinned so hairlines survive on dark
  backgrounds), Inter Tight for Swiss-grotesque UI, IBM Plex Mono for serials and money. Headings use
  `text-wrap: balance`, body copy `pretty`, and copy was written short to avoid orphans at 1440 and 390.

## Blender / visual pipeline

`blender/render_gems.py` (Blender 5.2, Cycles, CPU):

1. **Geometry.** Each stone is built procedurally: rings of points for table, crown mains, girdle,
   pavilion mains and culet (round, oval and cushion outlines via a superellipse), or stepped octagonal
   tiers for emerald cuts, then a convex hull turns them into flat facets. Proportions follow real
   cutting angles so light returns through the crown.
2. **Material.** Three additive glass lobes, one per RGB channel with slightly different IOR, give
   exaggerated dispersion "fire". Body colour comes from volume absorption, so thick parts of the stone
   are deeper in colour, as in a real gem.
3. **Lighting.** A broad overhead dome with a dimmer central disc (the "observer", which gives facets
   contrast and keeps glare off the table), two strip lights and a seeded constellation of small hard
   panels for scintillation. Transparent film, Standard view transform, OIDN denoising.
4. **Sequences.** Nine frames per stone, rocking ±12° under fixed lights, at 600 px. The viewer scrubs
   these, so the flashes that travel across facets when you drag are ray-traced, not a CSS effect.
   A separate 1000 px plate per stone feeds the loupe.
5. **Packing.** `blender/pack.py` builds one WebP sprite strip and one plate per stone
   (nine stones including the incandescent alexandrite: about 2 MB in total).

Everything else is code: the cassette, seal, crown and tray are CSS (layered gradients for brushed metal
and velvet, an SVG turbulence grain), caustic rays are an additive 2D canvas, the pull card is drawn on a
canvas at 1080 × 1920, and sound is a small Web Audio synth.

## Trade-offs

- **Pre-rendered frames instead of real-time WebGL refraction.** Convincing gem refraction in a shader is
  costly and fragile on phones. Nine Cycles frames per stone look better, weigh about 200 KB and run
  anywhere, at the price of one axis of motion.
- **One render per species, not per stone.** The hundred stones share eight looks; carat weight changes
  the dossier, not the picture.
- **Stylised gemmology.** Cuts are idealised and inclusion-free, dispersion is exaggerated, and the loupe
  magnifies a render rather than revealing inclusions. The UI says "render, not a photograph".
- **Tier values are flat** (3,500 / 7,500 / 20,000 / 77,500) so the 5,500 average and the 85% math stay
  exact and legible. A real deck would price each stone.
- **The cassette's contents are decided at sign-out**, which is what lets the reviewer switch work with
  any compartment. A production system would commit the deck in advance and prove it.
- **State is in memory only.** A reload resets the prototype; "Reset the prototype" in My vault does the
  same on demand.

## What I would push next

- A second tilt axis (a 5 × 5 frame grid) and gyroscope input, so a phone rocks the stone.
- Inclusion and "silk" passes for the loupe, per-stone seeds, and a darkfield mode.
- A rendered video export of the pull (canvas capture) beside the still card.
- Blender-rendered cassette and tray so the metal responds to the same light as the stone.
- A provably fair draw: a published deck commitment per series and a reveal proof per cassette.
- Real-time reserve utilisation on the Reserve desk, and consignor tracking from intake to draw.
