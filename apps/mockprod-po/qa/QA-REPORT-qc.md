# QC photos demo — QA report (Demo 4)

**Preview:** https://oakmere-kc2kpqtsc-marvelus-projects-436fa53a.vercel.app/qc-photos  
**Commit:** `4d5e20d`  
**Playwright:** **15/15 PASS** (`npm run qa:qc`)

## This round

| # | Item | Verification |
|---|------|----------------|
| 1 | Single-row nav @ 1024 & 1440 | `app-nav` height ≤ 36px, one row; Pipeline → Queue + **More** (Outbox, ERP, …); avatar + Sign out |
| 2 | True-to-image labels | 24-131: dedicated cabinet JPGs; 24-127: no **Drawers open** in checklist |
| 3 | Dent outbox time | Approved **Thu, Jan 21 · 10:14 AM** (not dock ERP time) |
| 4 | Dent reply draft | Panel screenshot: 2:38–2:43 PM, plain gallery URL, discuss + Dana signature + Approve |

## Artifacts

`/opt/cursor/artifacts/qc-demo4-*.png` (incl. `qc-demo4-dent-claim-reply-draft.png` = full draft panel), steps in `/opt/cursor/artifacts/qa-qc-photos/`.