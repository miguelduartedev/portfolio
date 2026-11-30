"""Prepare the Cassini print specimen and paper sample from the archived LOC reproduction."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path(__file__).resolve().parents[1]
sheet = Image.open(root / "docs/source-assets/cassini-1790-sheet-a.jpg").convert("RGB")

# Box coordinates measured on a 700 x 929 inspection image.
def crop(box):
    return sheet.crop(tuple(round(value * sheet.width / 700) for value in box))

out = root / "public/archive"
out.mkdir(exist_ok=True)
specimen = crop((125, 139, 414, 325))
specimen.thumbnail((1024, 690), Image.Resampling.LANCZOS)
specimen.save(out / "cassini-detail.webp", quality=87, method=6)

# A real unprinted margin. Reflect the edges for a seamless repeat, and retain only
# monochrome paper grain so that background colour can be set by the exhibition.
sample = crop((34, 119, 79, 164)).convert("L").resize((112, 112), Image.Resampling.LANCZOS)
sample = ImageOps.autocontrast(sample, cutoff=2).point(lambda v: 206 + int(43 * v / 255))
tile = Image.new("L", (224, 224))
tile.paste(sample, (0, 0))
tile.paste(ImageOps.mirror(sample), (112, 0))
tile.paste(ImageOps.flip(tile.crop((0, 0, 224, 112))), (0, 112))
tile.save(out / "cassini-paper.webp", quality=90, method=6)

proof = Image.new("RGB", (1260, 790), "#f3f0e5")
draw = ImageDraw.Draw(proof)
def font(size, serif=False):
    for name in (("Georgia.ttf" if serif else "Arial.ttf"), "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            try:
                return ImageFont.truetype("/System/Library/Fonts/Supplemental/" + name, size)
            except OSError:
                continue
    return ImageFont.load_default()
ink = "#2c4338"
draw.text((36, 24), "Giovanni Maria Cassini, Globo terrestre", font=font(36, True), fill=ink)
draw.text((37, 77), "Rome, 1790   /   Library of Congress, Geography and Map Division   /   Sheet ct001065a", font=font(18), fill=ink)
left = ImageOps.contain(sheet, (415, 553))
proof.paste(left, (36, 129))
x0,y0,x1,y1 = (125,139,414,325)
draw.rectangle((36+x0*left.width/700,129+y0*left.width/700,36+x1*left.width/700,129+y1*left.width/700),outline="#a65232",width=3)
large = ImageOps.contain(specimen, (680, 440))
proof.paste(large, (486, 129))
draw.text((486, 137+large.height), "Gore detail · northern Atlantic and Europe",font=font(21, True),fill=ink)
proof.paste(tile.resize((120,120)),(486, 612))
draw.text((624, 632), "Paper grain from the unprinted left margin", font=font(17),fill=ink)
draw.text((624, 666), "Grayscale, range compressed, edges mirrored for tiling.", font=font(15),fill=ink)
draw.text((36, 696), "Uncropped source sheet with detail marked", font=font(18),fill=ink)
(root / "evidence").mkdir(exist_ok=True)
proof.save(root / "evidence/archival-sources.jpg", quality=88)
