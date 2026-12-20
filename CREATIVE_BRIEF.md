# Creative Brief — Investment-Grade Gemstone Pack Ripping

## 1. Mission
Build an ambitious, interactive, mobile-and-desktop web prototype for a **premium luxury pack-ripping experience for investment-grade colored gemstones** (e.g., Burmese ruby, Kashmir sapphire, Colombian emerald, Paraiba tourmaline, Padparadscha sapphire, Alexandrite, Spinel, Imperial Topaz).

This is a **UI/UX prototype** — frontend only, with rich mock data. No real payments, wallets, auth, or backend are needed. Your mission is to create a **premium, viral, unforgettable user experience** that feels like high jewelry, private Swiss vaulting, and collector culture — **never** like a slot machine, neon casino, or generic AI "vibe slop."

## 2. Product Context & Illustrative Sample Economics
- **What it is:** High-ticket pack ripping ("gacha") for certified, vaulted, investment-grade gemstones. Economically, investment-grade gemstones resemble high-value graded Pokémon cards or luxury watches: natural rarity tiers, unique physical provenance, strong visual reveal, and instant buyback liquidity.
- **Two-sided model:** Collectors can rip packs, **and** stone owners / capital partners can participate on the supply & liquidity side — depositing certified stones into a vault series or providing buyback liquidity.
- **Illustrative Sample Pack & Deck (label clearly as illustrative sample data wherever figures appear):**
  - **Pack price:** $5,000 (illustrative sample)
  - **Finite 100-stone vault deck:**
    - 80 Common / Collector tier (~$3,500 appraised)
    - 15 Uncommon / Fine tier (~$7,500 appraised)
    - 4 Rare / Exceptional tier (~$20,000 appraised)
    - 1 Grail / Museum tier (~$77,500 appraised)
  - **Average appraised value:** $5,500 (illustrative sample)
  - **Instant buyback offer:** 85% of appraised value (illustrative sample)
  - **Certification & custody:** Gemological lab dossiers (GIA, Gübelin, SSEF — shown as illustrative mock certificate metadata, **never** claiming official endorsement by any lab, GEMtrust, or Deutsches Edelsteinhaus), plus insured Swiss/freeport vault custody.

## 3. Hard Guardrails & Taste
- **Luxury, never casino:** No slot-machine reels, no neon green/purple crypto gradients, no flashing "JACKPOT!" banners, no tacky confetti explosions, no cluttered trading-terminal noise. Think Place Vendôme, Geneva private vaulting, museum mineralogy, sculptural glass/stone/velvet, crisp editorial typography, restrained micro-interactions, and dramatic optical light.
- **No orphaned lines:** Avoid orphaned single words (or short 1–2 word fragments) on their own line in headings, titles, buttons, cards, captions, and key copy at both desktop and mobile widths. Use `text-wrap: balance` on headings/labels and `text-wrap: pretty` on body copy, and write tight, well-proportioned copy.
- **No fake endorsements:** Do NOT claim partnership, affiliation, or endorsement by GEMtrust, Deutsches Edelsteinhaus, GIA, Gübelin, SSEF, Collector Crypt, or Courtyard. Clearly label values, appraisals, and certificate numbers as illustrative sample data.
- **Responsive:** Must work cleanly on both **desktop (1440×900)** and **mobile (390×844)** viewports without horizontal overflow or broken layouts.
- **Interactive, not static:** Every core step must actually work in the browser with stateful UI transitions, soundless-friendly visual feedback (optional Web Audio synth chime is a nice touch if muted-safe), and smooth animation.

## 4. Required User Flows
1. **Landing / Pack Selection:** Introduce the brand and the current vault series (e.g., finite 100-stone edition), showing what makes the stones real and rare, without overwhelming walls of text. Let the user inspect the series tiers / sample stones and select a pack to open.
2. **The Pack-Ripping & Reveal Ritual (THE STAR OF THE SHOW):**
   - Make the opening tactile, suspenseful, and **genuinely shareable for a viral clip** (think: someone screen-recording a $5,000 stone reveal on their phone or desktop).
   - Include a physical/tactile interaction (e.g., drag/tear seal, hold-to-unseal, crack vault clasp, peel foil, rotate prism), dramatic optical lighting/refraction, tier-appropriate reveal choreography, and an easy "Rip Another" or "Demo Grail Pull" toggle/control so reviewers can experience both standard and Grail-tier reveals effortlessly!
3. **Revealed Stone & Lab Dossier:**
   - Showcase the revealed gemstone visually (high-craft visual: Blender-rendered gemstone plates/turntables, custom studio visuals, or interactive WebGL/Three.js + Blender assets).
   - Display its mock gemological dossier: species/variety, carat weight, origin, treatment (e.g., "No Heat"), cut/dimensions, clarity, color grade, mock lab report reference (GIA / Gübelin / SSEF style, clearly marked sample), vault serial ID, and illustrative appraised value.
4. **Post-Reveal Actions:**
   - **Vault & Keep** (adds to user's mock Vault / Collection tab where they can view pulled stones)
   - **Instant Buyback (85% sample)** (shows clear net payout math, confirms mock sale, updates mock balance)
   - **Request Insured Delivery** (mock physical dispatch flow)
   - **Share Pull** (generates a sleek, vertical/social-ready Collector Pull Card preview with copy/download action — built for viral sharing)
5. **Two-Sided Marketplace UI (Deposit Stones & Liquidity):**
   - Integrate naturally into the navigation/experience (not bolted on awkwardly):
     - **Deposit a Stone:** Interactive mock submission flow where a stone owner enters stone specs + lab report info to see an illustrative vault appraisal band and fee/payout preview.
     - **Provide Liquidity:** Clean view of how liquidity providers back instant buybacks in a finite vault series, with illustrative sample deposit simulator / terms.

## 5. Creative Craft & Tooling Encouraged
- **Blender 5.2.6 is installed at `/home/box/.local/bin/blender`!** You are strongly encouraged to write headless Python Blender scripts (`blender --background --python ...`) to render photorealistic faceted gemstones (ruby, sapphire, emerald, Paraiba tourmaline, Padparadscha, etc.) with real Cycles or EEVEE Next glass/dispersion shaders, dramatic studio caustics, velvet/obsidian pedestals, or sealed luxury pack visuals, and save optimized PNG/WebP assets into `public/assets/`. (Keep render times reasonable — e.g., 512–1024px, moderate samples with denoising, or fast EEVEE Next — so you finish comfortably.)
- You may also use Three.js / WebGL / Canvas shaders / SVG caustics / CSS 3D alongside or over your rendered gemstone assets for interactive inspection and light play.
- Give your prototype an **original, evocative luxury brand name** (invent your own — do not reuse "RipStocks" or competitor names).

## 6. Technical & Output Contract
- **Build ONLY inside your assigned slot directory.** Do not touch any files outside your slot directory.
- **Stack:** Vite + React + TypeScript (Tailwind CSS or clean custom CSS; Three.js / Framer Motion / Lucide icons allowed as needed).
- **Subpath-safe build:** Configure `vite.config.ts` with `base: './'` so the production `dist/` works when hosted at any subpath (e.g., `/gemstone-gacha-bakeoff/previews/<slot-id>/`). Use relative asset paths (`./assets/...`), never leading-slash `/assets/...`.
- **Verification:** Run `npm run build` and verify it exits 0 and produces a clean `dist/` with working relative asset paths.
- **Documentation:** Write `README.md` (concept, brand, how to run, features) and `NOTES.md` (design rationale, Blender/visual pipeline used, creative tradeoffs, what you would push further next) in your slot directory.
