# Invoice match demo — QA report (Demo 5)

**Preview:** https://oakmere-nn1wcsmxd-marvelus-projects-436fa53a.vercel.app/invoice-match  
**Commit:** `ab05b1b` (Tessaro correction email)  
**Playwright:** **11/11 PASS**

## Correction email (pair C)

- Greeting: Hello Tessaro accounts team
- Context: INV-TP-7712 vs PO-2219, quote Rev 2 (Jan 5, 2027)
- Itemised: TS-PUMP-1 ($385, not on quote); TS-VISE-6 (3 of 4 shipped)
- Sign-off: Dana Reeves, **Purchasing**, Oakmere Industrial
- Outbox: same subject + one-line preview (TS-PUMP-1 / TS-VISE-6)
- Screenshots: `invoice-demo5-correction-draft-1440.png`, `-390.png` (draft element capture)