# Platform demo (Demo 6) — QA + visual polish

**Preview:** https://oakmere-m17bjstfl-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `dffca3e` (+ iteration)  
**Playwright:** **13/13 PASS**

## UI elevation round 1 (steps 7.1–7.2)
- Warm paper canvas `#efede7`, surface cards `#fdfcfa`, ink primary buttons, gold tab underline only
- Shell: unified paper sidebar/top bar, Demos + Workspace labels, surface active nav pill
- Demo 6: Viewing-as select, Demo options menu, full intro on Start page only, horizontal scroll tabs
- Artifacts: `ui1-home-1440.png`, `ui1-consolidation-1440.png`, `ui1-systems-1440.png`, `ui1-invoice-1440.png`, `ui1-home-390.png`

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