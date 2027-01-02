# Invoice match demo — QA report (Demo 5)

**Branch:** `cursor/invoice-match-demo-278c`  
**Playwright:** run `npm run qa:invoice` with `BASE_URL` and `VERCEL_SHARE`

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