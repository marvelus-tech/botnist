# QC photos demo — QA report (Demo 4)

**Preview:** https://oakmere-hlbfgdnpf-marvelus-projects-436fa53a.vercel.app/qc-photos  
**Commit:** `ccdc4db` (polish round — nav, gallery, ERP, dent)  
**Playwright:** **14/14 PASS** @ 1440, 1024 nav overlap check, 390 phone (`npm run qa:qc`)

## Checks (this round)

| Area | Result |
|------|--------|
| Nav @ 1024 / 1440 | No overlap between `app-nav` and `header-user`; sub-xl uses QC + Outbox icons + **More** |
| ERP timeout | Amber **ERP didn't respond** + Retry in gallery modal; success timestamp **2:48 PM** |
| Gallery | Tessaro **4 units × 8 views**; thumbnails labeled (front, drawer, nameplate, etc.) |
| Folder cards | 24-127 first thumb `cart-nameplate.jpg`; 24-129 `refrigeration-unit.jpg` |
| Dent claim | Reply **To:** `claims@kessler-dunn.example`; draft + **Outbox** panel after Approve |
| Office review | **4** exception cards; reassign + undo |
| Images | `naturalWidth > 0` on landing |

## Artifacts

Screenshots under `/opt/cursor/artifacts/qc-demo4-*.png` and step PNGs in `/opt/cursor/artifacts/qa-qc-photos/`.