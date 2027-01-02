# Platform demo (Demo 6) — QA report (review round 1)

**Preview:** https://oakmere-4ubkebwzw-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `5a51b17`  
**Playwright:** **12/12 PASS**

Run: `BASE_URL=<preview> VERCEL_SHARE=<token> npm run qa:platform`

## Screenshots (1440 and 390)

| Artifact | Scene |
|---------|--------|
| `platform-demo6-home-dana-1440.png` | Dana start page, task highlights (no global demo toolbar) |
| `platform-demo6-search-kessler-dana-1440.png` | Search "Kessler" — job 24-127, QC, invoice; no Jan 21 dent claim |
| `platform-demo6-home-luis-1440.png` | Luis shop floor — QC due + jobs to ship |
| `platform-demo6-search-kessler-luis-1440.png` | Kessler search without invoice rows |
| `platform-demo6-systems-1440.png` | Linked systems — SharePoint failed, Retry → Synced |
| `platform-demo6-consolidation-1440.png` | Tool consolidation + payback copy |
| `platform-demo6-checklist-1440.png` | What teams actually click |
| `platform-demo6-approvals-1440.png` | Approval trail (MWF-7721, chronological, linked records) |
| `platform-demo6-home-390.png` | Mobile start page |
| `platform-demo6-home-luis-390.png` | Mobile shop floor home |

Step screenshots under `/opt/cursor/artifacts/qa-platform/`.

## Walkthrough checks

- Header: `/workspace` excludes global Uploads / Presentation / Reset; page-level Reset + Presentation scenarios only
- Kessler data matches QC demo 4 (24-127, UC-4824-3, at-ship count from fixtures); no invented Granary/dent on Jan 7
- Alex Mercer = Operations manager; Luis Ortega = shop floor with invoice access denial
- Consolidation: Salesforce replaced, Global Shop kept before/after; Plex scheduling (no HubSpot CRM in linked systems)
- Payback: $28,500 upfront, $1,440/mo savings, ~20 month payback, year 1–3 net figures