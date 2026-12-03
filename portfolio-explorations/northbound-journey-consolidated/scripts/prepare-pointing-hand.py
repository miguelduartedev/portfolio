"""Recover the pointing hand from Nasjonalmuseet photograph NG.M.03063.

Usage: python3 scripts/prepare-pointing-hand.py /path/to/NG.M.03063.jpg
The patch registers with the existing fells foreground at both resolutions.
"""
from pathlib import Path
import sys

from PIL import Image, ImageDraw

OUTPUT = Path(__file__).resolve().parents[1] / "public/scene"
SIZE = (1944, 1322)
STUDY_SIZE = (1000, 680)
SUPERSAMPLE = 4

# Trace the hand and overlap a small part of the existing cuff. Coordinates
# use the same normalized painting study as the original foreground matte.
HAND = [
    (481.5, 425.15), (484.87, 424.38), (485.70, 423.17), (486.51, 422.78),
    (487.29, 422.60), (489.65, 422.66), (491.70, 422.84), (493.77, 423.07),
    (494.28, 423.36), (494.11, 423.89), (492.98, 424.00), (491.69, 423.89),
    (491.60, 424.64), (492.10, 425.46), (492.14, 426.41), (491.67, 426.23),
    (491.20, 425.36), (489.88, 425.29), (488.65, 425.17), (487.82, 425.74),
    (487.21, 426.57), (487.42, 427.30), (485.25, 428.44), (482.12, 429.38),
]


def create_patch(source):
    width, height = SIZE
    left, top, right, bottom = (932, 816, 965, 841)
    crop_size = (right - left, bottom - top)
    matte = Image.new("L", tuple(n * SUPERSAMPLE for n in crop_size))
    points = [
        (
            round((x * width / STUDY_SIZE[0] - left) * SUPERSAMPLE),
            round((y * height / STUDY_SIZE[1] - top) * SUPERSAMPLE),
        )
        for x, y in HAND
    ]
    ImageDraw.Draw(matte).polygon(points, fill=255)
    pigment = source.convert("RGB").resize(SIZE, Image.Resampling.LANCZOS)
    crop = pigment.crop((left, top, right, bottom))
    crop.putalpha(matte.resize(crop_size, Image.Resampling.LANCZOS))
    registered = Image.new("RGBA", SIZE)
    registered.paste(crop, (left, top))
    return registered


if __name__ == "__main__":
    with Image.open(sys.argv[1]) as source:
        patch = create_patch(source)
    patch.save(OUTPUT / "fells-pointing-hand.webp", lossless=True, method=6)
    patch.resize((1050, 714), Image.Resampling.LANCZOS).save(
        OUTPUT / "fells-pointing-hand-small.webp", lossless=True, method=6
    )
