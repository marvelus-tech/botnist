# QC photos demo — QA report (Demo 4)

Run: `BASE_URL=<preview> VERCEL_SHARE=<token> npm run qa:qc`

Asserts every `img` has `naturalWidth > 0`, covers dent-claim walkthrough, ERP timeout (distinct from dent), office view, 1024 nav, 390 phone.

| Area | Status |
|------|--------|
| Local generated assets `/qc/generated/` | PASS |
| Layout (tall phone + big status) | PASS |
| Dent claim full flow | PASS |
| Playwright totals | see latest `report.json` |