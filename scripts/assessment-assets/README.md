# Assessment part image sources

Bundled DSLR-style sources for the **Three parts** section on `/assessment`. WebPs in `public/assessment/` are produced by `scripts/generate-assessment-images.py` via `_process_part_photo` (saturation ~0.15, contrast ~1.08, 1200×800, WebP quality ~78, target &lt;200 KB).

## Part 02 — `part-02-report-desk-source.jpg`

**Winner:** `variants/part-02-variant-a.jpg` (2025-12-04)

**Model:** Cursor `GenerateImage` (Composer image generation), 16:9, with references:

- `public/assessment/part-01-interview.webp` (colour / editorial grade)
- previous `part-02-report-desk-source.jpg` (composition)

**Locked prompt:**

> Hyperrealistic DSLR photograph, editorial office scene. Top-down 45-degree flat lay on pale marble desk in neutral modern office. Hero: clip-bound stack of white paper reports, top sheet clearly titled Assessment Report in clean black sans-serif print. Partial silver laptop in frame showing keyboard and trackpad edge only. Optional black fountain pen. Natural mixed window and ceiling light, soft documentary shadows, desaturated muted tones, shallow depth. Quiet moment like someone just left the desk. NOT stock photo polish, NOT studio sweep, NO resume text, NO fake UI mockups, NO logos. Photoreal paper texture and print.

**Alternates (not shipped):** `variants/part-02-variant-b.jpg` (cord-bound stack, light wood desk).

**QC:** Title reads Assessment Report; no résumé; laptop edge present; no glossy stock lighting.

## Part 03 — `part-03-presentation-source.jpg`

**Winner:** `variants/part-03-variant-a.jpg` (2025-12-04)

**Model:** Cursor `GenerateImage`, 16:9, reference `public/assessment/part-01-interview.webp`.

**Locked prompt:**

> Hyperrealistic DSLR candid photograph, small modern conference room with 8 seats max. One presenter at front gesturing with hand toward large wall display showing soft-focus abstract bar charts and pie graphics blurred with no readable dollar amounts or task names. Four to six staff seated, mixed ages, watching slides not camera, natural skin pores and realistic hair texture, fabric chair texture. Mid-meeting documentary moment, natural mixed window and ceiling light, desaturated editorial color, NOT posed team applause, NOT plastic AI skin, NOT extra fingers, correct human hands. No logos on screen.

**Alternates (not shipped):** `variants/part-03-variant-b.jpg` (larger table, more corporate).

**QC:** Small room; presenter pointing; audience not facing camera; slide content abstract/soft; hands and faces acceptable.

## Regenerate WebPs

From repo root (venv with Pillow if needed):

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