# Valcère Genève

Geneva Reserve is a fictional 100-stone collection. Its serialised blue presentation case brings a Swiss watchmaker’s seal to a gemstone opening ritual.

## Run and deploy

Serve the contents of `dist/` over HTTP at any directory URL ending in a slash. The build includes local fonts, the four gemstone renders and both surface assets. No remote services are required.

For a fresh development checkout use Node 22.12+ or 24 and run the following commands.

```sh
npm install
npm run dev
```

Rebuild and test the production files with the following commands.

```sh
npm run build
node tests/assets.mjs
node tests/smoke.mjs
npm run preview
```

The supplied workspace already has the build dependencies staged offline. The registry was unavailable during development. See NOTES.md for details.

## Review the experience

- Choose **Open Pack** or the case itself. Hold the seal for 1.4 seconds with a finger, mouse, Space or Enter. Releasing early cancels the hold.
- For a guaranteed standard opening, choose **Collector** under Inside the Series and then **Preview Collector**. **Preview Grail** on the home screen takes you directly to the sapphire ritual. Every tier has a preview. Previews leave the deck and balance unchanged.
- Toggle the loupe, move across the facets and open the lab dossier. **Share pull** creates a downloadable portrait PNG.
- A regular opening costs a sample $5,000 and draws without replacement. Keep the stone, confirm an 85% mock buyback or request simulated insured delivery. My Vault includes pending stones and past transactions.
- Open the sample balance to see activity or reset the demo. The starting balance is a sample $25,000. The simulator stores local state in this browser where available.
- **Deposit a Stone** and **Provide Liquidity** each include an editable estimate, review and mock confirmation. On mobile, use the menu in the upper right.

All stone details, reports, values, custody arrangements and commercial terms are illustrative. There are no actual payments, appraisals, shipments, financial commitments or lab affiliations. Use fictional form entries.
