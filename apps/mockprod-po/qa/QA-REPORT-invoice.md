# Invoice match demo — QA report (Demo 5)

**Preview:** https://oakmere-5lf9ldix0-marvelus-projects-436fa53a.vercel.app/invoice-match  
**Commit:** `831c942`  
**Playwright:** **8/8 PASS**

## Scenarios

| Area | Check |
|------|--------|
| Pair A | All lines matched; quiet summary when approved |
| Pair B | 3 match, 1 overcharge, **$390** on upright frames |
| Pair C | Rev 2 baseline, not-on-quote line, short ship |
| Approvals | Approve match, accept difference, request correction email, outbox |
| ERP | Payment hold until cleared; timeout + Retry |
| Audit | 3 month table, overcharges, unpaired list, hours saved |

Artifacts: `invoice-demo5-*-1440.png`, `invoice-demo5-*-390.png` under `/opt/cursor/artifacts/`.