#!/usr/bin/env python3
"""One-off assets for /assessment; run from repo root."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parents[1] / "public" / "assessment"
OUT.mkdir(parents=True, exist_ok=True)

ASSETS = Path(__file__).resolve().parent / "assessment-assets"

HERO_SOURCE = ASSETS / "hero-source.jpg"
BAND_SOURCE = ASSETS / "band-office-source.jpg"
TRUST_SOURCE = ASSETS / "trust-desk-source.jpg"
PART_01_SOURCE = ASSETS / "part-01-interview-source.jpg"
PART_02_SOURCE = ASSETS / "part-02-report-desk-source.jpg"
PART_03_SOURCE = ASSETS / "part-03-presentation-source.jpg"

PAPER = (246, 244, 239)
INK = (26, 26, 26)
MUTED = (110, 106, 100)


def save_webp(img: Image.Image, name: str, quality: int = 82) -> None:
    path = OUT / name
    rgb = img.convert("RGB")
    rgb.save(path, "WEBP", quality=quality, method=6)
    size_kb = path.stat().st_size / 1024
    if size_kb > 200:
        rgb.save(path, "WEBP", quality=max(55, quality - 15), method=6)
    print(f"{path.name}: {path.stat().st_size / 1024:.1f} KB")


def _grade(img: Image.Image) -> Image.Image:
    img = ImageEnhance.Color(img.convert("RGB")).enhance(0.15)
    return ImageEnhance.Contrast(img).enhance(1.08)


def _cover_crop(img: Image.Image, w: int, h: int) -> Image.Image:
    target = w / h
    src_w, src_h = img.size
    src_aspect = src_w / src_h
    if src_aspect > target:
        new_w = int(src_h * target)
        left = (src_w - new_w) // 2
        img = img.crop((left, 0, left + new_w, src_h))
    elif src_aspect < target:
        new_h = int(src_w / target)
        top = (src_h - new_h) // 2
        img = img.crop((0, top, src_w, top + new_h))
    return img.resize((w, h), Image.Resampling.LANCZOS)


def _process_editorial(img: Image.Image, w: int, h: int) -> Image.Image:
    return _grade(_cover_crop(img, w, h))


def _open_source(path: Path, label: str) -> Image.Image:
    if not path.is_file():
        raise FileNotFoundError(f"Missing {path}; see assessment-assets README ({label}).")
    return Image.open(path)


def hero() -> None:
    img = _open_source(HERO_SOURCE, "hero")
    img = _process_editorial(img, 1920, 1080)
    save_webp(img, "hero.webp", quality=78)


def band_office() -> None:
    img = _open_source(BAND_SOURCE, "band office")
    img = _process_editorial(img, 1920, 720)
    save_webp(img, "band-office.webp", quality=78)


def trust_desk() -> None:
    img = _open_source(TRUST_SOURCE, "trust desk")
    img = _process_editorial(img, 1920, 900)
    save_webp(img, "trust-desk.webp", quality=78)


def part_interview() -> None:
    img = _open_source(PART_01_SOURCE, "part 01 interview")
    img = _process_editorial(img, 1200, 800)
    save_webp(img, "part-01-interview.webp", quality=78)


def part_report_desk() -> None:
    img = _open_source(PART_02_SOURCE, "part 02")
    img = _process_editorial(img, 1200, 800)
    save_webp(img, "part-02-report-desk.webp", quality=78)


def part_presentation() -> None:
    img = _open_source(PART_03_SOURCE, "part 03")
    img = _process_editorial(img, 1200, 800)
    save_webp(img, "part-03-presentation.webp", quality=78)


def mock_report() -> None:
    w, h = 1200, 900
    img = Image.new("RGB", (w, h), PAPER)
    draw = ImageDraw.Draw(img)
    draw.rectangle([60, 60, w - 60, h - 60], outline=INK, width=2)
    draw.rectangle([60, 60, w - 60, 160], fill=INK)
    try:
        font_lg = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36)
        font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
        font_mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 18)
    except OSError:
        font_lg = font_sm = font_mono = ImageFont.load_default()

    draw.text((90, 95), "Ranked findings (sample layout)", fill=PAPER, font=font_lg)

    rows = [
        ("1", "Invoice data entry", "$42k / yr", "High pain"),
        ("2", "Client intake forms", "$28k / yr", "Medium pain"),
        ("3", "Appointment reminders", "$12k / yr", "Quick win"),
    ]
    y = 200
    for rank, task, cost, tag in rows:
        draw.rectangle([90, y, w - 90, y + 120], outline=MUTED, width=1)
        draw.text((110, y + 20), rank, fill=INK, font=font_lg)
        draw.text((160, y + 18), task, fill=INK, font=font_sm)
        draw.text((160, y + 58), cost, fill=MUTED, font=font_mono)
        draw.text((w - 280, y + 42), tag, fill=INK, font=font_mono)
        y += 140

    draw.rectangle([90, h - 220, w - 90, h - 100], outline=INK, width=2)
    draw.text((110, h - 190), "Demo: paperwork flow (wireframe)", fill=MUTED, font=font_sm)
    draw.line([(110, h - 150), (w - 110, h - 150)], fill=MUTED, width=1)
    draw.line([(110, h - 120), (w - 400, h - 120)], fill=MUTED, width=1)

    img = img.filter(ImageFilter.SHARPEN)
    save_webp(img, "mock-report.webp", quality=85)


if __name__ == "__main__":
    hero()
    band_office()
    trust_desk()
    mock_report()
    part_interview()
    part_report_desk()
    part_presentation()