# Design and implementation notes

Orvène presents the collection like a mineral monograph. Cormorant Garamond sets the title and specimen names. Manrope carries the numerical data. A warm foil seal, narrow engraving and a near-black field leave the saturated color to the stones. On mobile the opening sequence is centered on one vertical axis.

## Rendering

- From this directory run `/home/box/.local/bin/blender --background -t 7 --python render.py -- 3 2 1 0` to regenerate the transparent plates in `public/assets/`.
- The script builds pavilion, girdle and crown rings for each cut. Cycles traces glass and volume absorption against a custom strip-light environment in `studio.png`. Beveled edges pick up small highlights. The hero emerald uses a 900 px plate and a cooler green hue adjustment. Other plates are 650 px.
- `python3 optics.py` regenerates the light field with NumPy and Pillow. Layered noise, spectral bands and distorted wavefronts suggest dispersion and reflection. These are art-directed optical effects. The floating gemstone is a still render with CSS motion.
- The reveal uses pointer capture, animation frames and SVG path progress. Foil halves separate into a refracted light burst. Grail extends the transition, adds a gold and green halo and uses a longer optional chime. Reduced motion removes the animated effects.
- Canvas composites the local plates, identity and sample data into a vertical PNG. No image upload, authentication or external API is involved.

## Economics and scope

The illustrated tiers total $550,000 in sample appraisal value across 100 stones. At 85%, a fully funded reserve would be $467,500. Intake uses a linear per-carat estimate, a ±10% range and a 5% sample fee. This is deliberately simplified. No document is validated. Intake and liquidity simulations reset when closed. Delivery details stay in the form.

## Verification and tradeoffs

The build environment denied registry access. The local build used cached package archives and React, Scheduler and React DOM production modules from a cached Miniflare distribution (React 19.2.4). Source imports and package declarations target standard packages for a fresh install. Vite transpiles TypeScript without a separate type check.

The built bundle was exercised with a minimal DOM harness using React handler calls. It covered both reveal paths, dossier navigation, vaulting, buyback arithmetic, dispatch, intake and liquidity. Chrome startup and a preview listener were blocked by sandbox socket restrictions. Visual checks at 1440 × 900 and 390 × 844, native touch interaction, audio and PNG export still need a browser pass. Run `node check.mjs` with Chrome and Playwright available to capture both layouts from the built assets.

Next I would test the reveal on physical phones, tune the optical timing against screen recordings, and add multi-angle macro renders for inclusion inspection.
