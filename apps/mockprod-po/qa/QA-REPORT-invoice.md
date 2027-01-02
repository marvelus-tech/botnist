# Invoice match demo — QA report (Demo 5)

**Preview:** https://oakmere-jlr77sagh-marvelus-projects-436fa53a.vercel.app/invoice-match  
**Commit:** `9acbc18` (review round 2)  
**Playwright:** **10/10 PASS**

## Scenarios

| Area | Check |
|------|--------|
| Pair A | All lines matched; quiet summary when approved |
| Pair B | 3 match, 1 overcharge, **$390** on upright frames |
| Pair C | Rev 2 baseline, not-on-quote line, short ship, **$505.00 under** |
| Correction | Draft email (To, Subject, body, Approve + Edit) before send; outbox uses `ap@tessaro-precision.example`; pair shows **Waiting on corrected invoice** |
| ERP | Payment hold until cleared; timeout + Retry |
| Audit | **40** rows (Nov–Dec 2026 · Jan 2027), month/supplier/status filters, overcharges recovered $, hours saved from matched count |
| Layout | No horizontal overflow at 1024 / 390 |

Artifacts: `invoice-demo5-*-1440.png`, `invoice-demo5-correction-draft-390.png`, `invoice-demo5-*-390.png` under `/opt/cursor/artifacts/`. Step shots under `/opt/cursor/artifacts/qa-invoice-match/`.