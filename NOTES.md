# Design and implementation notes

## Private salon

The interface borrows its hierarchy from an auction catalogue. Cormorant Garamond carries the series name, Manrope carries the transaction details, and a custom line-cut diamond appears on the masthead and pack. The burgundy ground, champagne foil, guilloche and crimped edges tie the sealed object to the surrounding room. The ruby on the wrapper represents the series highlight. Pack artwork does not indicate the outcome.

Desktop gives the package its own light field beside the series economics. On phones it sits between the introduction and purchase controls. Holding the seal builds light along the tear, followed by a separating wrapper and a suspended stone. The Grail gets a longer reveal with a gold orbital engraving. The sequence is silent, with a reduced-motion treatment.

## Studio pipeline

- Blender 5.2.6 ran headless with Cycles. `studio.py` builds faceted meshes from crown, girdle and pavilion rings, including a stepped emerald cut. Glass, volume absorption, varied emissive panels, a transparent film and a 12-sample denoised render produce six 720 px studio plates.
- Original PNGs live in `originals/`. The script skips existing plates. To regenerate a set in a fresh copy, create an empty originals directory and run `/home/box/.local/bin/blender --background --python studio.py`.
- Run `python3 grade.py` to grade and encode the transparent WebPs. `python3 texture.py` generates the satin ground and foil grain. Both use NumPy and Pillow. These are offline authoring tools and are unnecessary for building the site.
- React, CSS perspective and SVG compose the pack at runtime. Canvas renders the downloadable collector card locally.

## Simulation boundaries

The opening sample appraisal total is $550,000 from 80 × $3,500, 15 × $7,500, 4 × $20,000 and 1 × $77,500. The $5,500 average refers to the opening series. The sample full reserve is $467,500 at 85%. A liquidity commitment debits the demo account and illustrates proportional exposure. It does not run a resale market or distribute returns. Stone submissions use a simple variety and weight model with a 5% sample fee and never change the current series.

The ledger reuses six visual studies across 100 fictional serials. The forced first draw and free Grail preview make visual comparison repeatable. The remaining draws use browser randomness. No real appraisal, identity verification, lab check, insurance, payment, shipping or storage takes place.

For a subsequent iteration, I would commission individual stone photography and rotating light studies, add a complete custody event history for each serial, and model resale timing and pool losses in a multi-session simulator.
