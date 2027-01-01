# Guide imagery (Part B)

Ships in a **separate PR** after footer/nav width (Part A) merges.

## Layout constraint (O, Jan 2026)

- **No full-bleed / edge-to-edge images** — including heroes. They break the site design.
- Every image sits inside the **centre content column**: full column width, **same left/right edges as nav and body text**.
- **Rounded corners** consistent with existing cards.

## Scope (unchanged)

Industry, order-entry, ERP, and field-notes guides: photo heroes (in column), 1–2 inline photos, caption pills / photo cards; light theme; WebP, alt, lazy-load; no new marketing copy beyond short captions from existing text.

Reference layouts live on the private `design/guide-inspo` branch only (never commit inspiration captures to this repo).

## Implementation notes

- `GuidePhoto` + `src/content/guideImagery.ts` map heroes and inline slots per path.
- WebPs live in `public/guides/` (16:9, WebP, max width 1280). Replace by pushing the same filenames; do not ship third-party site screenshots.
- Slot manifest: every path in `guideImageryByPath` plus files listed in `scripts/check-guide-assets.mjs`.

## QA screenshots when Part B ships

Before/after at 1440 and 390: `/manufacturing`, one distribution page, one order-entry page.