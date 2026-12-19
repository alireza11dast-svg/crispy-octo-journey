#!/usr/bin/env python3
"""Build responsive, alpha-preserving WebP derivatives for HORUS founder portraits.

Original PNGs are kept unchanged. These generated variants are build artifacts only.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "optimized"
OUT.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "founder-blue": ROOT / "assets/incoming/Blue Japan Football Jersey Portrait.png",
    "founder-green": ROOT / "assets/incoming/Slicked-Back Bearded Man in Green Polo.png",
    "founder-black": ROOT / "assets/incoming/Bearded Man Portrait Cutout.png",
    "founder-mirror": ROOT / "assets/founder/portrait-mirror.png",
}
WIDTHS = (480, 800, 1086)

def build_social_card() -> None:
    """Create a 1200x630 social preview using the original transparent portrait pixels."""
    width, height = 1200, 630
    base = Image.new("RGB", (width, height))
    pixels = base.load()
    for y in range(height):
        for x in range(width):
            t = x / max(1, width - 1)
            glow = max(0.0, 1.0 - (((x - 930) / 520) ** 2 + ((y - 310) / 440) ** 2) ** 0.5)
            copper = max(0.0, 1.0 - (((x - 1040) / 440) ** 2 + ((y - 360) / 360) ** 2) ** 0.5)
            r = int(7 + 7 * t + 6 * copper)
            g = int(13 + 13 * glow + 3 * t)
            b = int(21 + 18 * glow + 5 * t)
            pixels[x, y] = (min(255, r), min(255, g), min(255, b))

    draw = ImageDraw.Draw(base, "RGBA")
    # Layered portal lines echo the live 3D metal ring without simulating a fake 3D render.
    draw.ellipse((704, 38, 1184, 622), outline=(169, 210, 207, 105), width=3)
    draw.ellipse((737, 72, 1150, 592), outline=(196, 125, 93, 120), width=2)
    draw.ellipse((770, 105, 1118, 558), outline=(185, 212, 217, 46), width=2)
    draw.line((84, 150, 500, 150), fill=(196, 125, 93, 155), width=2)
    draw.line((84, 506, 550, 506), fill=(185, 212, 217, 65), width=1)

    regular = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    try:
        font_brand = ImageFont.truetype(bold, 72)
        font_name = ImageFont.truetype(bold, 31)
        font_label = ImageFont.truetype(regular, 20)
        font_small = ImageFont.truetype(regular, 14)
    except OSError:
        font_brand = font_name = font_label = font_small = ImageFont.load_default()

    draw.text((86, 190), "HORUS", font=font_brand, fill=(242, 238, 229, 255), stroke_width=0)
    draw.ellipse((364, 212, 378, 226), fill=(196, 125, 93, 255))
    draw.text((90, 296), "FOUNDER PROFILE", font=font_label, fill=(185, 212, 217, 255))
    draw.text((90, 362), "ALIREZA DASTMALBAFI", font=font_name, fill=(242, 238, 229, 255))
    draw.text((90, 424), "CREATIVE TECHNOLOGY  /  DIGITAL PRODUCTS", font=font_small, fill=(196, 125, 93, 255))
    draw.text((90, 552), "HORUS.IR  ·  FOUNDER BIOGRAPHY", font=font_small, fill=(145, 171, 174, 235))

    portrait_path = ROOT / "assets/incoming/Bearded Man Portrait Cutout.png"
    with Image.open(portrait_path) as source:
        portrait = source.convert("RGBA")
    target_height = 590
    target_width = round(portrait.width * target_height / portrait.height)
    portrait = portrait.resize((target_width, target_height), Image.Resampling.LANCZOS)
    px = 735
    py = 20
    alpha = portrait.getchannel("A")
    shadow = Image.new("RGBA", portrait.size, (0, 0, 0, 0))
    shadow.putalpha(alpha.filter(ImageFilter.GaussianBlur(18)).point(lambda value: int(value * 0.62)))
    base_rgba = base.convert("RGBA")
    base_rgba.alpha_composite(shadow, (px + 8, py + 8))
    base_rgba.alpha_composite(portrait, (px, py))
    card = base_rgba.convert("RGB")
    out = OUT / "horus-founder-card.png"
    card.save(out, "PNG", optimize=True, compress_level=9)
    print(f"Generated social preview: {out.relative_to(ROOT)} ({out.stat().st_size:,} bytes)")
    portrait.close()
    shadow.close()
    base_rgba.close()
    card.close()

def main() -> None:
    report = []
    for prefix, path in SOURCES.items():
        if not path.is_file():
            raise SystemExit(f"Missing original portrait: {path}")
        with Image.open(path) as source:
            image = source.convert("RGBA")
            original_size = image.size
            for width in WIDTHS:
                if width >= image.width:
                    resized = image.copy()
                else:
                    height = round(image.height * width / image.width)
                    resized = image.resize((width, height), Image.Resampling.LANCZOS)
                target = OUT / f"{prefix}-{width}.webp"
                resized.save(
                    target,
                    "WEBP",
                    quality=92,
                    method=6,
                    alpha_quality=100,
                    exact=True,
                )
                report.append((target.relative_to(ROOT).as_posix(), target.stat().st_size, resized.size))
                resized.close()
            image.close()
        print(f"Optimized {prefix}: {original_size[0]}x{original_size[1]} RGBA")
    if len(report) != len(SOURCES) * len(WIDTHS):
        raise SystemExit("Unexpected number of WebP variants.")
    for name, size, dims in report:
        print(f"  {name}: {dims[0]}x{dims[1]}, {size:,} bytes")
    build_social_card()
    print(f"Generated {len(report)} transparent WebP variants; original PNG files remain unchanged.")

if __name__ == "__main__":
    main()
