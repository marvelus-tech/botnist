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


def _load_fonts() -> tuple[ImageFont.FreeTypeFont, ImageFont.FreeTypeFont, ImageFont.FreeTypeFont]:
    try:
        return (
            ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36),
            ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22),
            ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 18),
        )
    except OSError:
        default = ImageFont.load_default()
        return default, default, default


def _desaturate(img: Image.Image) -> Image.Image:
    return ImageEnhance.Color(img.convert("RGB")).enhance(0.15)


def part_report_desk() -> None:
    """Programmatic desk + findings report (no stock resume/clipboard art)."""
    w, h = 1200, 800
    desk = (62, 58, 54)
    img = Image.new("RGB", (w, h), desk)
    draw = ImageDraw.Draw(img)
    for y in range(0, h, 6):
        tone = desk[0] + (y % 18) - 9
        draw.line([(0, y), (w, y)], fill=(tone, tone - 2, tone - 5))

    paper_w, paper_h = 700, 500
    px, py = (w - paper_w) // 2 + 30, (h - paper_h) // 2 - 10
    draw.rectangle([px + 10, py + 12, px + paper_w + 10, py + paper_h + 12], fill=(35, 33, 30))
    draw.rectangle([px, py, px + paper_w, py + paper_h], fill=PAPER, outline=MUTED, width=1)

    font_lg, font_sm, font_mono = _load_fonts()
    try:
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
    except OSError:
        font_title = font_lg
    header_y = py + 36
    draw.text((px + 40, header_y), "Assessment findings", fill=INK, font=font_title)
    draw.text((px + 40, header_y + 44), "Ranked repeat tasks · confidential", fill=MUTED, font=font_mono)
    draw.line([(px + 40, header_y + 78), (px + paper_w - 40, header_y + 78)], fill=MUTED, width=1)

    sections = [
        "Executive summary",
        "Tasks by role",
        "Annualized cost",
    ]
    sy = header_y + 100
    for label in sections:
        draw.text((px + 40, sy), label, fill=INK, font=font_sm)
        draw.line([(px + 40, sy + 30), (px + paper_w - 120, sy + 30)], fill=(200, 196, 188), width=2)
        sy += 52

    chart_x = px + paper_w - 200
    chart_y = py + paper_h - 200
    bar_heights = [120, 85, 55, 40]
    for i, bh in enumerate(bar_heights):
        bx = chart_x + i * 36
        draw.rectangle([bx, chart_y + 130 - bh, bx + 24, chart_y + 130], fill=INK if i == 0 else MUTED)

    pen_x, pen_y = px + paper_w - 90, py + paper_h - 70
    draw.rectangle([pen_x, pen_y, pen_x + 70, pen_y + 10], fill=(45, 45, 48))
    draw.polygon([(pen_x + 70, pen_y + 5), (pen_x + 95, pen_y + 5), (pen_x + 70, pen_y + 18)], fill=(55, 55, 58))

    img = _desaturate(img)
    img = ImageEnhance.Contrast(img).enhance(1.08)
    save_webp(img, "part-02-report-desk.webp", quality=78)


def part_presentation() -> None:
    img = fetch_photo(
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        1200,
        800,
    )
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