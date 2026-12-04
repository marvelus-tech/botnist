# Assessment part image sources

Bundled sources for the **Three parts** section on `/assessment`. WebPs in `public/assessment/` are produced by `scripts/generate-assessment-images.py` via `_process_part_photo` (saturation ~0.15, contrast ~1.08, 1200×800, WebP quality ~78, target &lt;200 KB).

## Anti-stock rubric (accept / reject)

| Reject (stock tells) | Accept (documentary / iPhone tells) |
|----------------------|-------------------------------------|
| Symmetric hero framing, subjects facing camera | Off-center crop, partial foreground (shoulder, finger edge) OK |
| Marble flat lay, teal/orange grade, glossy polish | Ordinary laminate/wood desk, clutter, cables, mugs |
| Presenter smiling at lens | Presenter mid-gesture toward screen; audience backs/sides |
| Beauty-filter skin, plastic hair | Natural texture; fluorescent + window mix; mild noise |
| Hotel ballroom, posed applause | Small room (~8–12 chairs), quiet listening |

**RAW look targets:** Handheld tilt, mild grain, imperfect focus, desaturated after pipeline—not sharpened into ad creative.

**Cover slogan (Part 02, shipped):** *Know where to start.* (generic BOTNIST-safe line on the printed cover.)

---

## Part 02 — `part-02-report-desk-source.jpg`

**Winner:** `variants/part-02-candid-2.jpg` (2025-12-04, candid iPhone v2)

**Model:** Cursor `GenerateImage`, 16:9. Tonal reference only: `public/assessment/part-01-interview.webp` (not composition).

**Locked prompt:**

> Raw iPhone photo taken while standing at a messy working desk, candid documentary style. Hero subject: paper report bundle bound with black clip, top sheet clearly says Assessment Report in large letters and tagline Know where to start. Laptop partially visible with worn trackpad, papers and highlighter nearby, ordinary laminate desk not luxury. Crooked framing, someone's thumb shadow barely at edge OK, desaturated office colors, ceiling fluorescent glare, slight motion softness, NOT stock photo NOT DSLR editorial NOT flat lay marble, no logos.

**Variants (2025-12-04):** `part-02-candid-1.jpg` … `part-02-candid-4.jpg` (rejected stock/glossy or hero team-at-desk). Legacy: `part-02-variant-a.jpg`, `part-02-variant-b.jpg` (DSLR flat lay, superseded).

**QC:** Title reads Assessment Report; slogan on cover; laptop edge present; phone-candid cues (tilt, finger, clutter); no résumé text or fake UI hero.

---

## Part 03 — `part-03-presentation-source.jpg`

**Winner:** `variants/part-03-candid-3.jpg` (2025-12-04, candid iPhone v2)

**Model:** Cursor `GenerateImage`, 16:9. Tonal reference: `public/assessment/part-01-interview.webp`.

**Locked prompt:**

> Handheld iPhone snapshot from audience seat back of compact office training room. Mostly backs of heads and sides of profiles, people seated in rows of simple chairs toward front. Designer-type presenter in grey sweater standing by desk gesturing at projected slide on wall—slide content out of focus abstract bars and circles. Slight dutch tilt, mild noise, ordinary clutter water bottles on floor, cables visible, no symmetric rows, presenter not smiling at lens, documentary workshop NOT stock corporate photography.

**Variants (2025-12-04):** `part-03-candid-1.jpg` … `part-03-candid-5.jpg` (candid-4 was B&W, rejected for grade mismatch). Legacy: `part-03-variant-a.jpg`, `part-03-variant-b.jpg` (DSLR small room, superseded).

**QC:** Back-of-room POV; presenter sweater, pointing at soft/abstract projection; no readable methodology on slides; backs of heads preferred over face close-ups.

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

Or run the full `generate-assessment-images.py` (also refreshes hero/band/trust from Unsplash).