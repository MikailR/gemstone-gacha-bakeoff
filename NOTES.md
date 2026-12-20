# Design and implementation notes

## The case comes first

The navy surface, gilt edges and engraved diamond mark make the sealed case the largest physical object on the page. The colored stones stay in a quieter tray until the seal opens. Cormorant Garamond gives the series its inscription-like proportions. Manrope carries figures, controls and the contrasting warm-paper dossier.

Desktop pairs the case with the series terms. The mobile layout moves the object between the headline and the opening controls and uses a two-column specimen tray. The seal uses elapsed hold time, with a radial indicator and a cancellable press. The Grail adds a longer optical bloom and delayed identification. Reduced-motion preferences suppress the main choreography.

## Artwork

- `gems.py` builds the four faceted meshes, studio light strips and glass materials. Blender 5.2.6 rendered transparent 680 px Cycles plates using 18 samples, denoising and deep transmission paths. The shipped PNGs have a final contrast pass and selective green and red color grading. Rerendering the script replaces those grades.
- `atelier.py` creates the case and slate with Pillow, NumPy and SciPy. It draws a guilloché pattern, the foil stamp, stippled grain and raised metal using procedural masks. It expects the system fonts, fontconfig and an existing `.local/` scratch directory. CSS supplies perspective, edge thickness, pointer tilt, a light sweep and the split lid.
- The loupe enlarges the rendered plate. The stone has one viewing angle. A future version could add a calibrated turntable with real angular variation and more individual inclusion patterns.
- The sharing canvas uses the same local plates and fonts at 900 × 1400 px. Font and runtime notices ship in `dist/NOTICE.txt`.

## Simulation boundaries

There are four specimen templates with individual draw serials. The initial weighted mean is a sample $5,500. Series odds recompute after each pull. A buyback pays 85% of the appraisal and the sold stone stays out of circulation. The illustrative liquidity capacity assumes buyback of every initial stone. Partner requests are separate mock receipts. Delivery addresses and lab form entries are never submitted over the network.

## Verification and limits

Vite uses a relative base. The npm registry was unreachable and the request for elevated installation failed. This workspace uses cached Vite packages and the React 19.2.4 production modules from the locally cached Miniflare UI bundle, staged in node_modules. A normal networked checkout can install the packages declared in package.json. No install is needed to serve dist.

The asset test resolves the entry, styles, fonts and images under a nested directory. The smoke test mounts the built React bundle into a small Node DOM stand-in and exercises the handlers and ledger. It relies on React’s current property names. Chrome could not start under the sandbox and the approval request failed. Actual viewport screenshots, touch behavior and PNG export in a browser remain unverified. The priority for a subsequent pass is a real-device review at 390 × 844 and a 1440 × 900 desktop capture.
