#!/usr/bin/env python3
"""One-off assets for /assessment; run from repo root."""

from __future__ import annotations

import urllib.request
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

OUT = Path(__file__).resolve().parents[1] / "public" / "assessment"
OUT.mkdir(parents=True, exist_ok=True)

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


def fetch_photo(url: str, w: int, h: int) -> Image.Image:
    req = urllib.request.Request(url, headers={"User-Agent": "botnist-asset-gen/1.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    img = Image.open(BytesIO(data)).convert("RGB")
    img = ImageEnhance.Color(img).enhance(0.15)
    img = ImageEnhance.Contrast(img).enhance(1.08)
    img = img.resize((w, h), Image.Resampling.LANCZOS)
    return img


def hero() -> None:
    img = fetch_photo(
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80",
        1920,
        1080,
    )
    overlay = Image.new("RGBA", img.size, (246, 244, 239, 0))
    draw = ImageDraw.Draw(overlay)
    for y in range(img.height):
        alpha = int(140 * (y / img.height))
        draw.line([(0, y), (img.width, y)], fill=(246, 244, 239, min(alpha, 200)))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    save_webp(img, "hero.webp", quality=78)


def band_office() -> None:
    img = fetch_photo(
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80",
        1920,
        720,
    )
    save_webp(img, "band-office.webp", quality=78)


def trust_desk() -> None:
    img = fetch_photo(
        "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1920&q=80",
        1920,
        900,
    )
    save_webp(img, "trust-desk.webp", quality=78)


def part_interview() -> None:
    img = fetch_photo(
        "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
        1200,
        800,
    )
    save_webp(img, "part-01-interview.webp", quality=78)


ASSETS = Path(__file__).resolve().parent / "assessment-assets"

# Part 02/03: candid iPhone-style AI sources (see assessment-assets README); bundled for reproducible reruns.
PART_02_SOURCE = ASSETS / "part-02-report-desk-source.jpg"
PART_03_SOURCE = ASSETS / "part-03-presentation-source.jpg"


def _process_part_photo(img: Image.Image, w: int, h: int) -> Image.Image:
    img = ImageEnhance.Color(img.convert("RGB")).enhance(0.15)
    img = ImageEnhance.Contrast(img).enhance(1.08)
    return img.resize((w, h), Image.Resampling.LANCZOS)


def part_report_desk() -> None:
    if not PART_02_SOURCE.is_file():
        raise FileNotFoundError(
            f"Missing {PART_02_SOURCE}; regenerate part-02 source (see assessment-assets README)."
        )
    img = Image.open(PART_02_SOURCE)
    img = _process_part_photo(img, 1200, 800)
    save_webp(img, "part-02-report-desk.webp", quality=78)


def part_presentation() -> None:
    if not PART_03_SOURCE.is_file():
        raise FileNotFoundError(
            f"Missing {PART_03_SOURCE}; regenerate part-03 source (see assessment-assets README)."
        )
    img = Image.open(PART_03_SOURCE)
    img = _process_part_photo(img, 1200, 800)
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