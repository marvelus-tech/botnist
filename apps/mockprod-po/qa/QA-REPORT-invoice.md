# Invoice match demo — QA report (Demo 5)

**Preview:** https://oakmere-ggpf1as85-marvelus-projects-436fa53a.vercel.app/invoice-match  
**Commit:** `b42320b` (review round 3)  
**Playwright:** **11/11 PASS**

## Scenarios

| Area | Check |
|------|--------|
| Pair B/C | $390 overcharge; Tessaro Rev 2, **$505.00 under** |
| Correction draft | Element screenshot after request (scroll into view); To / Subject / body / Approve + Edit at 1440 & 390 |
| Audit | **40** rows: 31 matched, **5 overcharges ($603.00)**, 1 duplicate, Tessaro exception, 2 unpaired (**needs pairing**) |
| Mobile 390 | Line comparison **cards** (no clipped table) |
| ERP timeout | **Exporting 1 cleared invoice** while Greer & Tessaro stay on hold; export enabled then timeout retry |
| Baseline hold | Export disabled while open exceptions (non-timeout) |

Artifacts: `invoice-demo5-correction-draft-1440.png` / `-390.png` (draft panel captures), other `invoice-demo5-*` under `/opt/cursor/artifacts/`.