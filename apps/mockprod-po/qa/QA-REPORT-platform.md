# Platform demo (Demo 6) — QA + visual polish

**Preview:** https://oakmere-po-git-cursor-platfor-71eb98-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `691377f`  
**Playwright:** **13/13 PASS**

## UI elevation round 1 polish
- **Tabs:** Only the selected workspace tab uses ink text and a gold underline; sidebar **Start page** highlights only on the Home tab (synced with platform view).
- **Shell:** Guided-style **Viewing as** card under the logo (sidebar / mobile header); **Demo options** + **Sign out** on one top bar row.
- **Start page:** Single title `Good morning, Dana`, one sans eyebrow, inset intro line, search with magnifier icon.
- **Demos 1–5:** Shared `DemoPageHeader`, `DemoTabBar`, demo menu for presenter/reset, warm `ui-card` surfaces.
- **Consolidation:** Gold-soft KPI accent (no clipped top border), 24px card padding, thicker bars, tables in padded cards, status pills with dots.
- **Logo:** `headerSidebar` (~1.6rem) with extra padding in `ui-brand-block`.

## Artifacts (round 1)
- `/opt/cursor/artifacts/ui1-home-1440.png`
- `/opt/cursor/artifacts/ui1-consolidation-1440.png`
- `/opt/cursor/artifacts/ui1-systems-1440.png`
- `/opt/cursor/artifacts/ui1-invoice-1440.png`
- `/opt/cursor/artifacts/ui1-home-390.png`

Run: `BASE_URL=… VERCEL_SHARE=… npm run qa:platform` and `npm run capture:ui-elevation`