# Platform demo (Demo 6) — QA report (review round 2)

**Preview:** https://oakmere-isse95btm-marvelus-projects-436fa53a.vercel.app/workspace  
**Commit:** `993a357`  
**Playwright:** **13/13 PASS**

Run: `BASE_URL=<preview> VERCEL_SHARE=<token> npm run qa:platform`

## Screenshots recaptured (1440 / 390)

| Artifact | Scene |
|---------|--------|
| `platform-demo6-home-dana-1440.png` | Dana start page, linked highlight lines |
| `platform-demo6-search-kessler-dana-1440.png` | Kessler — customer, job, QC only (no supplier invoice) |
| `platform-demo6-consolidation-1440.png` | Payback from licence row sums ($3,840 → $2,400) |
| `platform-demo6-home-390.png` | Mobile start page; actions below title |

## Round 2 verification

- Global Shop **18 seats / $890 kept** before; **6 finance seats / $300 reduced** after; Smartsheet (not Plex) in before stack
- `consolidationMath()` sums `LICENSE_BEFORE` / `LICENSE_AFTER`; payback `ceil(upfront / monthlySave)`
- Invoice audit supplier **Kestrel Fastener Supply** · `INV-KF-4419` (Kessler-Dunn customer-only in search)
- Task tiles uniform `bg-white`; each highlight is its own link
- Mobile header: Presentation + Reset on separate row under title