"""
Re-encode the hero illustrations for email delivery.

    ./.venv/bin/python optimize_assets.py [--check]

The heroes come out of Figma as 600×400 RGBA PNGs at ~120 KB each. That is
~172 KB of images on every send once the logo and icons are counted, against
roughly 450 characters of text — a poor ratio, and needless bandwidth at volume.

JPEG is the right format here, for reasons specific to these images:

  * They are smooth gradients. Palette-reducing the PNG to 256 colours gets to
    8 KB but visibly bands the gradient, so that route is out.
  * They need no transparency. The hero sits on a flat #FFCFB3 field and the
    rounded left corners are already baked against white, so flattening onto
    white is lossless in practice.
  * JPEG handles exactly this kind of content well: q82 with 4:4:4 chroma is
    visually indistinguishable from the source at ~12 KB, an ~88% saving.

4:4:4 (`subsampling=0`) is not the default and matters: the illustrations carry
saturated orange and green against light peach, and chroma subsampling smears
those edges — most visibly on the status badge.

The small icons stay PNG. They are flat-colour with real transparency, they sit
on varying backgrounds, and all twelve together come to ~52 KB.

Reads the lossless masters in `assets/masters/hero/` (never published) and
writes the JPEGs into `cdn/hero/` (the upload folder). The masters are kept —
they are the only re-export source. A rewritten JPEG is a NEW asset for any
email already delivered: publish it under a new name, never in place
(cdn/README.md §4, "The versioning rule").
"""

from __future__ import annotations

import argparse
import pathlib
import sys

from PIL import Image

HERE = pathlib.Path(__file__).parent
MASTER_DIR = HERE / "assets" / "masters" / "hero"
OUTPUT_DIR = HERE / "cdn" / "hero"

QUALITY = 82
# The hero's flat field. Only shows through where the source is translucent,
# which is the corner radius and the soft shadow under the badge.
MATTE = (255, 255, 255)
# Above this, something is wrong with the source and a silent 200 KB JPEG would
# ship unnoticed.
SIZE_CEILING = 40 * 1024


def convert(src: pathlib.Path, *, dry_run: bool) -> tuple[int, int]:
    im = Image.open(src).convert("RGBA")
    flat = Image.new("RGB", im.size, MATTE)
    flat.paste(im, mask=im.split()[-1])

    dst = OUTPUT_DIR / f"{src.stem}.jpg"
    before = src.stat().st_size

    if dry_run:
        import io

        buf = io.BytesIO()
        flat.save(buf, "JPEG", quality=QUALITY, optimize=True,
                  progressive=True, subsampling=0)
        return before, buf.tell()

    flat.save(dst, "JPEG", quality=QUALITY, optimize=True,
              progressive=True, subsampling=0)
    return before, dst.stat().st_size


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true",
                    help="report sizes without writing anything")
    args = ap.parse_args()

    sources = sorted(MASTER_DIR.glob("*.png"))
    if not sources:
        print(f"no PNGs in {MASTER_DIR}", file=sys.stderr)
        return 1

    total_before = total_after = 0
    oversized = []

    for src in sources:
        before, after = convert(src, dry_run=args.check)
        total_before += before
        total_after += after
        if after > SIZE_CEILING:
            oversized.append((src.name, after))
        print(f"{src.stem:26} {before / 1024:6.1f} KB → {after / 1024:5.1f} KB"
              f"  ({after / before:.0%})")

    print(f"\n{'total':26} {total_before / 1024:6.1f} KB → {total_after / 1024:5.1f} KB"
          f"  ({total_after / total_before:.0%})")

    if oversized:
        print(f"\nover the {SIZE_CEILING // 1024} KB ceiling:", file=sys.stderr)
        for name, size in oversized:
            print(f"  {name}  {size / 1024:.1f} KB", file=sys.stderr)
        return 1

    if not args.check:
        print(f"\nwrote {len(sources)} JPEGs to {OUTPUT_DIR.relative_to(HERE)}/ — "
              "the masters are kept for the next re-export.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
