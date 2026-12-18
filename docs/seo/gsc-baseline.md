# Google Search Console baseline (order entry funnel)

Use this checklist after deploy. No API keys in the repo; verify in the [Search Console UI](https://search.google.com/search-console).

## Property setup

1. Confirm `https://botnist.com` is a verified property (domain or URL-prefix).
2. Submit sitemap: `https://botnist.com/sitemap.xml`
3. Request indexing once for new or heavily updated URLs (optional; crawl usually follows sitemap).

## URLs to verify as indexed (or "URL is on Google")

| URL | Role |
| --- | --- |
| https://botnist.com/order-entry | Hub |
| https://botnist.com/sample-order-entry | Postcard / sample workflow |
| https://botnist.com/order-entry/netsuite | ERP spoke |
| https://botnist.com/order-entry/epicor | ERP spoke |
| https://botnist.com/order-entry/quickbooks | ERP spoke |
| https://botnist.com/order-entry/acumatica | ERP spoke |
| https://botnist.com/order-entry/sage | ERP spoke |
| https://botnist.com/order-entry/servicetitan | ERP spoke |
| https://botnist.com/order-entry/edi-vs-human-review | Comparison spoke |
| https://botnist.com/order-entry/ocr-needs-human-review | Comparison spoke |
| https://botnist.com/field-notes/trust-before-you-automate-repeat-work | Ops Field Note |
| https://botnist.com/assessment | Assessment CTA destination |
| https://botnist.com/report/sample | Sample report bridge |

## Performance filters (first 28 days)

In **Performance → Search results**, add filters or compare queries containing:

- `order entry`, `purchase order`, `PO`, `PDF`, `ERP`
- ERP names: `NetSuite`, `Epicor`, `Acumatica`, `Sage`, `QuickBooks`, `ServiceTitan`
- Intent: `manual`, `automation`, `OCR`, `EDI`

Record weekly: impressions, clicks, average position for the hub and top two spokes.

## Rich results (structured data)

1. Open [Rich Results Test](https://search.google.com/test/rich-results) for:
   - `https://botnist.com/order-entry` (expect FAQPage)
   - `https://botnist.com/order-entry/netsuite` (expect FAQPage + Article)
   - `https://botnist.com/sample-order-entry` (expect HowTo + WebPage)
2. In Search Console → **Enhancements**, watch FAQ and HowTo reports after crawl.

**FAQ coverage note:** Hub ships `orderEntryFaqJsonLd` on `/order-entry`. Every ERP and comparison spoke ships `orderEntrySpokeFaqJsonLd` when the article markdown includes FAQ blocks (including `edi-vs-human-review` and `ocr-needs-human-review`).

## Postcard campaign query params

Track landing URLs with UTM or internal params, for example:

`https://botnist.com/sample-order-entry?src=postcard&batch=2026-q1`

When `VITE_PLAUSIBLE_DOMAIN` or `VITE_GA_MEASUREMENT_ID` is set in Vercel, `page_view` and `form_submit` events include `src` and `batch` for postcard attribution.

## Quarterly refresh

- Re-export top queries and pages from Performance.
- Cross-check with forum and ERP community keywords; update spoke copy only when evidence shifts (no fake case studies).