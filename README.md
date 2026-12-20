# Velorne

Velorne is a fictional Geneva collector salon. Its first offering, Geneva Reserve, combines a finite 100-stone pack series with a provenance ledger, collector vault and buyback syndicate. All names, lab references, appraisals, offers, custody and transactions are illustrative. No lab affiliation or endorsement is implied.

## Run

Use Node 22.12+ or Node 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for TypeScript checks and the production build. Serve `dist/` over HTTP using `npm run preview` or mount it under any directory URL with a trailing slash. Vite uses a relative base. Fonts and imagery ship locally.

## Review the flows

- Select **Open a Pack** or the physical pack. Hold the seal control for 1.35 seconds using a pointer, Space or Enter. Release early to cancel. The first standard pull is always a Collector aquamarine. Later draws sample the remaining inventory without replacement.
- **Preview Grail** runs the ruby ritual without changing funds or inventory. A preview card can also be downloaded.
- The dossier includes expandable provenance and custody details. A completed regular draw debits the sample balance and automatically places the stone in **My Vault**. Keep it there, accept an 85% buyback or request mock dispatch. **Share pull** creates a downloadable 1080 × 1920 PNG.
- **Series Ledger** shows all 100 serials and filters by tier. Select any entry for its dossier. The header balance opens the account history.
- **Syndicate** accepts fictional stone submissions and models a liquidity commitment. Use a sample reference such as `Demo Lab 102`. No external services are contacted.

Everything runs in memory. Reloading resets the series and account. If the sample balance falls below one pack price, the wallet offers demo credit.

## Browser checks

After installing the Playwright Chromium browser with `npx playwright install chromium`, run `npm test`. The test builds, serves the output at a nested path on localhost, and exercises both desktop and mobile flows. Screenshots are written to `.tmp/`.
