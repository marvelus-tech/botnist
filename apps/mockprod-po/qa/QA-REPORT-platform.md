# Platform demo (Demo 6) — QA report (consolidation fix)

**Preview:** https://oakmere-hz9vl6jjr-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `7e9e03f`  
**Playwright:** **12/12 PASS**

## Recaptured @ 1440
- `platform-demo6-consolidation-1440.png` — table **Totals** $4,730 / $2,400; summary **$2,330/mo**, **12 months**, year 1 **-$540**, year 2 **+$27,420**, year 3 **+$55,380**
- `platform-demo6-search-kessler-dana-1440.png` — includes **SO-10492** freight quote

## Code
- `consolidationMath()` sums `LICENSE_BEFORE` / `LICENSE_AFTER`; payback `Math.round(upfront / monthlySave)`; year *n* = `12*n*savings - upfront`
- Unit test locks summary ↔ row totals (4730 / 2400 / 2330 / 12 / -540 / 27420 / 55380)
- Before stack includes **FreightView $890/mo** (with the eight other licence lines → $4,730 total)