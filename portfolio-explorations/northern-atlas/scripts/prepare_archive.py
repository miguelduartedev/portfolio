"""Rebuild the two exhibition materials and visual proof from two archival reproductions.

Usage: python scripts/prepare_archive.py /path/to/372_Betula_nana.jpg /path/to/ct001065a.jpg
Dependencies: Pillow and NumPy. Acquisition links and hashes are in docs/archive.md.
"""
import argparse
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/archive"
EVIDENCE = ROOT / "evidence"


def read_scan(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Source fingerprint differs from the documented edition: {path}")
    return Image.open(path).convert("RGB")


def birch(scan):
    # Isolate the long shoot (figure 2). The short shoot overlaps the end of
    # its trunk in the reproduction. Follow the visible bark across that overlap.
    points = [
        (51, 2), (431, 2), (431, 401), (329, 418), (310, 493),
        (270, 531), (257, 541), (253, 545), (253, 550), (255, 558),
        (258, 562), (256, 566), (251, 568), (245, 567), (243, 563),
        (241, 554), (240, 545), (237, 539), (236, 530), (229, 521),
        (230, 508), (235, 495), (236, 486), (237, 471), (237, 451),
        (236, 437), (229, 426), (220, 416), (209, 411), (202, 415),
        (181, 412), (163, 414), (151, 411), (142, 405), (119, 391),
        (69, 322), (54, 239),
    ]
    scale = 4
    boundary = Image.new("L", (scan.width * scale, scan.height * scale))
    ImageDraw.Draw(boundary).polygon([(x * scale, y * scale) for x, y in points], fill=255)
    selection = np.asarray(boundary.resize(scan.size, Image.Resampling.LANCZOS)) / 255
    paper = np.array([255, 254, 239], dtype=float)
    rgb = np.asarray(scan).astype(float)
    separation = (paper - rgb).max(axis=2)
    alpha = np.clip((separation - 15) / 47, 0, 1)
    # Empty the printed paper out of the fractional boundary pixels.
    clean = np.clip((rgb - (1 - alpha[:, :, None]) * paper) /
                    np.maximum(alpha[:, :, None], 0.001), 0, 255)
    luma = clean @ [0.2126, 0.7152, 0.0722]
    # Restrained olive ink, preserving the original stipple and leaf venation.
    duotone = np.stack([19 + luma * 0.84, 34 + luma * 0.78, 28 + luma * 0.55], axis=2)
    toned = np.clip(duotone * 0.84 + clean * 0.16, 0, 255)
    opacity = (alpha * selection * 255).astype(np.uint8)
    # Keep stipple contiguous with the drawn shoot, removing detached figure
    # numerals and dust without filling the small spaces between leaflets.
    outline = Image.fromarray(opacity).point(lambda value: 255 if value else 0)
    outline = outline.filter(ImageFilter.MaxFilter(3))
    ImageDraw.floodfill(outline, (245, 420), 100)
    opacity[np.asarray(outline) != 100] = 0
    rgba = Image.fromarray(np.dstack((toned, opacity)).astype(np.uint8))
    return rgba.crop(rgba.getchannel("A").getbbox())


def grain(sheet):
    box = tuple(round(v * sheet.width / 700) for v in (34, 119, 79, 164))
    square = sheet.crop(box).convert("L").resize((112, 112), Image.Resampling.LANCZOS)
    square = ImageOps.autocontrast(square, cutoff=2).point(lambda x: 206 + int(43 * x / 255))
    tile = Image.new("L", (224, 224))
    tile.paste(square, (0, 0))
    tile.paste(ImageOps.mirror(square), (112, 0))
    tile.paste(ImageOps.flip(tile.crop((0, 0, 224, 112))), (0, 112))
    return tile


def font(size):
    for name in ("DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def proof(scan, sprig, tile):
    page = Image.new("RGB", (1350, 800), "#eeece2")
    draw = ImageDraw.Draw(page)
    draw.text((38, 30), "Dwarf birch  /  Betula nana", fill="#273e34", font=font(35))
    draw.text((40, 84), "C. A. M. Lindman · Bilder ur Nordens flora · plate 372", fill="#3e5144", font=font(19))
    for i, (caption, background) in enumerate([
        ("Source plate · figures 1–4", "#f4f0e6"),
        ("Cutout on paper", "#eae6d7"),
        ("Cutout on dark water", "#223b43"),
    ]):
        x, y = 40 + 430 * i, 141
        draw.rectangle((x, y, x + 410, y + 466), fill=background)
        pic = ImageOps.contain(scan if i == 0 else sprig, (377, 440))
        page.paste(pic, (x + (410 - pic.width) // 2, y + (466 - pic.height) // 2),
                   pic if i else None)
        draw.text((x, 625), caption, fill="#293e34", font=font(19))
    page.paste(tile.resize((130, 100)), (40, 678))
    draw.text((194, 684), "Paper grain · Giovanni Maria Cassini, Globo terrestre, 1790", font=font(18), fill="#293e34")
    draw.text((194, 721), "Library of Congress, Geography and Map Division · unprinted sheet margin", font=font(16), fill="#445950")
    page.save(EVIDENCE / "archive-materials.jpg", quality=89, optimize=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("plate", type=Path)
    p.add_argument("sheet", type=Path)
    args = p.parse_args()
    scan = read_scan(args.plate, "23b887b33a87177bce6daf715ef223c32ede2d5ebc62ba8bf21f8ede91c55003")
    sheet = read_scan(args.sheet, "ec4222ab47ce001dba558139705c2e52b125731c10eedb64bdddd4c7f075d40d")
    OUT.mkdir(parents=True, exist_ok=True)
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    specimen, paper = birch(scan), grain(sheet)
    specimen.save(OUT / "birch.webp", quality=92, method=6)
    paper.save(OUT / "paper.webp", quality=90, method=6)
    with Image.open(OUT / "birch.webp") as decoded:
        proof(scan, decoded.convert("RGBA"), paper)


if __name__ == "__main__":
    main()
