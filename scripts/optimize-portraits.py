#!/usr/bin/env python3
"""Build responsive, alpha-preserving WebP derivatives for HORUS founder portraits.

Original PNGs are kept unchanged. These generated variants are build artifacts only.
"""
from pathlib import Path
from PIL import Image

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
    print(f"Generated {len(report)} transparent WebP variants; original PNG files remain unchanged.")

if __name__ == "__main__":
    main()
