# Assessment image sources

Bundled JPEG sources for `/assessment`. WebPs in `public/assessment/` are produced by `scripts/generate-assessment-images.py` via `_grade` + `_cover_crop` (saturation ~0.15, contrast ~1.08, WebP quality ~78, target &lt;200 KB). No Unsplash or network fetch.

## Brand tee reference

`brand-tee-reference.png` is rendered from `public/og-card.svg` for GenerateImage `reference_image_paths` when BOTNIST apparel appears.

## Hero — `hero-source.jpg`

**Winner:** `variants/editorial-hero-variant-a.jpg` (2025-12-04)

**Prompt (16:9 editorial DSLR):** Over-the-shoulder, person in cream BOTNIST serif tee typing on laptop, white-brick office, warm window light, shallow DOF, darker lower third for CSS scrim. No magenta/pink laptop glow.

**Variants:** `editorial-hero-variant-a.jpg` … `editorial-hero-variant-d.jpg`

## Band office — `band-office-source.jpg`

**Winner:** `variants/editorial-band-variant-a.jpg` (same fictional white-brick open office set)

**Prompt:** Wide empty open plan, oak/white desks, window light, plants, editorial agency grade, not symmetric stock.

**Variants:** `editorial-band-variant-a.jpg` … `editorial-band-variant-d.jpg`

## Trust desk — `trust-desk-source.jpg`

**Winner:** `variants/editorial-trust-variant-a.jpg`

**Prompt:** Confidential-work desk in same office: folders, phone edge, paperwork without readable client text.

**Variants:** `editorial-trust-variant-a.jpg` … `editorial-trust-variant-d.jpg`

## Part 01 interview — `part-01-interview-source.jpg`

**Winner:** `variants/editorial-part01-variant-a.jpg`

**Prompt (4:3 source, cropped to 1200×800):** Staff interview at desk, BOTNIST tee on facilitator, notes + laptop, candid editorial two-shot.

**Variants:** `editorial-part01-variant-a.jpg` … `editorial-part01-variant-d.jpg`

---

## Part 02 / 03 (candid iPhone row)

## Anti-stock rubric (accept / reject)

| Reject (stock tells) | Accept (documentary / iPhone tells) |
|----------------------|-------------------------------------|
| Symmetric hero framing, subjects facing camera | Off-center crop, partial foreground (shoulder, finger edge) OK |
| Marble flat lay, teal/orange grade, glossy polish | Ordinary laminate/wood desk, clutter, cables, mugs |
| Presenter smiling at lens | Presenter mid-gesture toward screen; audience backs/sides |
| Beauty-filter skin, plastic hair | Natural texture; fluorescent + window mix; mild noise |
| Hotel ballroom, posed applause | Small room (~8–12 chairs), quiet listening |
| Fisheye / ultrawide barrel warp | Main-camera phone perspective, straight verticals |

**RAW look targets:** Handheld tilt, mild grain, imperfect focus, desaturated after pipeline—not sharpened into ad creative.

**Cover slogan (Part 02, shipped):** *Know where to start.* (generic BOTNIST-safe line on the printed cover.)

---

## Part 02 — `part-02-report-desk-source.jpg`

**Winner:** `variants/part-02-candid-v3-2.jpg` (2025-12-04, candid iPhone v3, no barrel distortion)

**Model:** Cursor `GenerateImage`, 16:9. Tonal reference only: `public/assessment/part-01-interview.webp` (not composition).

**Locked prompt:**

> Raw latest-model iPhone photo taken while standing at a messy working desk, candid documentary style, natural phone lens perspective without fisheye or barrel distortion. Hero subject: paper report bundle bound with black clip, top sheet clearly says Assessment Report in large letters and tagline Know where to start. Laptop partially visible with worn trackpad, papers and highlighter nearby, ordinary laminate desk not luxury. Crooked framing, someone's thumb shadow barely at edge OK, desaturated office colors, ceiling fluorescent glare, slight motion softness, NOT stock photo NOT DSLR editorial NOT flat lay marble, no logos.

**Variants (2025-12-04 v3):** `part-02-candid-v3-1.jpg` … `part-02-candid-v3-4.jpg` (v3-2 selected; v3-1 glass reflection busy; v3-3 over-shoulder good but less laptop; v3-4 spreadsheet screen too readable). Prior: `part-02-candid-1.jpg` … `part-02-candid-4.jpg`, legacy variant-a/b.

**QC:** Title reads Assessment Report; slogan on cover; laptop edge present; phone-candid cues (tilt, clutter); no résumé text or fake UI hero.

---

## Part 03 — `part-03-presentation-source.jpg`

**Winner:** `variants/part-03-candid-v3-4.jpg` (2025-12-04, candid iPhone v3, mixed audience, front-row POV)

**Model:** Cursor `GenerateImage`, 16:9. Tonal reference: `public/assessment/part-01-interview.webp`.

**Locked prompt:**

> Handheld latest iPhone snapshot from front row or slight aisle angle in compact office training room, closer to presenter who appears larger in frame. Mixed audience including women and men, mostly backs of heads and side profiles in simple chairs. Designer-type presenter gesturing at projected slide on wall, slide content soft out of focus abstract shapes. Slight dutch tilt, mild noise, water bottles cables on floor, natural perspective no fisheye, presenter mid-gesture not smiling at camera, documentary workshop NOT stock corporate photography.

**Variants (2025-12-04 v3):** `part-03-candid-v3-1.jpg` … `part-03-candid-v3-4.jpg` (v3-4 selected; v3-1 slides too sharp; v3-2 readable placeholder slide text; v3-3 two-person only). Prior: `part-03-candid-1.jpg` … `part-03-candid-5.jpg`, legacy variant-a/b.

**QC:** Front-row / aisle POV; presenter visible gesturing at soft projection; mixed-gender audience; no readable methodology on slides.

---

## Regenerate WebPs

From repo root (Pillow required):

```bash
python3 -c "
import importlib.util
spec = importlib.util.spec_from_file_location('gen', 'scripts/generate-assessment-images.py')
gen = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gen)
gen.part_report_desk()
gen.part_presentation()
"
```

Or run the full `python3 scripts/generate-assessment-images.py` to refresh every assessment WebP from bundled sources.