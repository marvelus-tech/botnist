# Platform demo (Demo 6) — QA + visual polish

**Preview:** https://oakmere-dotdjebo7-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `b274a53`  
**Playwright:** **13/13 PASS** (includes 390px lockup + main width check)

## Brand lockup
- Official `BrandLockup` (header) + static shaded Grok bot from `origin/main` in sidebar (desktop + mobile), login, and app chrome
- **Oakmere demo** sublabel unchanged
- Captures: `platform-demo-login-1440.png`, `platform-demo6-home-dana-1440.png`, `platform-demo6-home-390.png`

## Visual polish (all demos)
- Inter 14px UI, cool-neutral `#f3f5f8` app background, white `ui-card` surfaces, lucide **sidebar** (desktop) / drawer (mobile)
- Status pills, primary/secondary buttons, data tables with zebra/hover, consolidation KPI strip + before/after bar

## Demo 6 captures @ 1440 / 390
- `platform-demo6-home-dana-1440.png`, `platform-demo6-search-kessler-dana-1440.png`, `platform-demo6-consolidation-1440.png`, `platform-demo6-home-390.png`

## Demo 1–5 hero @ 1440
- `demo1-pipeline-hero-1440.png` through `demo5-invoice-hero-1440.png`

Run: `BASE_URL=… VERCEL_SHARE=… npm run qa:platform` and `npm run capture:demo-heroes`