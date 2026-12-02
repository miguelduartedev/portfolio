"""Separate Ateneum photograph 229826 into four registered environmental plates.

Usage: python scripts/prepare-haminalahti.py /path/to/229826.jpg
The path coordinates were traced on a 900-pixel-wide study of the full photograph.
"""
import argparse
import hashlib
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/geography/haminalahti"
CAPTURES = ROOT / "captures"
PAPER = "#efe9dc"
INK = "#263a37"
LANCZOS = Image.Resampling.LANCZOS


def mask(shape, points, blur=0):
    matte = Image.new("L", shape)
    scale = shape[0] / 900
    ImageDraw.Draw(matte).polygon([(round(x*scale), round(y*scale)) for x, y in points], fill=255)
    return matte.filter(ImageFilter.GaussianBlur(blur*scale)) if blur else matte


def alpha_image(rgb, matte):
    result = rgb.convert("RGBA")
    result.putalpha(matte)
    return result


def height_matte(rgb, boundary, sky_tops):
    """Cut along a traced ridge, with pigment-based matting where trees meet sky."""
    size = rgb.size
    ground = mask(size, boundary + [(910, 610), (-2, 610)], .3)
    pigment = np.asarray(rgb, dtype=np.float32)
    light = pigment.mean(axis=2)
    for outline, high, low in sky_tops:
        roi = np.asarray(mask(size, outline, .35)) / 255
        coverage = np.clip((high-light)/(high-low), 0, 1)
        foliage = Image.fromarray(np.uint8(255 * roi * coverage))
        ground = Image.fromarray(np.maximum(np.asarray(ground), np.asarray(foliage)))
    return ground


def clone(rgb, dx, dy):
    # Reflect at the digital photograph edge. The working crop excludes the narrow frame.
    w, h = rgb.size
    sx = w / 900
    return rgb.transform((w, h), Image.Transform.AFFINE,
                         (1, 0, dx*sx, 0, 1, dy*sx), Image.Resampling.BICUBIC)


def plate_underlap(rgb, boundary, depth):
    """Reflect the original visible pigment into the hidden margin just below the contour."""
    width, height = rgb.size
    scale = width / 900
    xs, ys = np.array(boundary).T
    signed = np.arange(height)[:, None] - np.interp(np.arange(width)/scale, xs, ys) * scale
    source_rows = np.arange(height)[:, None] - np.clip(2*signed, 0, depth*scale)
    source_rows = np.clip(np.round(source_rows).astype(np.int32), 0, height-1)
    return Image.fromarray(np.asarray(rgb)[source_rows, np.arange(width)])


def ramp(start, end, value):
    t = np.clip((value - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def separate_pine(original):
    """Separate the foreground pine from its own sky, shore and woodland."""
    size = original.size
    scale = size[0] / 900
    rgb = np.asarray(original, dtype=np.float32)
    rows = np.arange(size[1])[:, None] / scale
    cols = np.arange(size[0])[None, :] / scale
    canopy = [
        (543,254),(542,220),(552,205),(552,186),(548,180),(554,164),(577,155),
        (585,149),(572,149),(573,127),(588,121),(595,115),(586,115),(585,95),
        (594,85),(624,80),(645,87),(672,88),(685,99),(699,112),(702,144),
        (698,151),(715,158),(723,180),(716,192),(726,207),(743,209),(754,222),
        (749,239),(733,242),(721,243),(711,249),(716,256),(726,259),(734,265),
        (740,271),(744,283),(736,293),(737,301),(746,307),(743,318),(739,327),
        (736,337),(727,340),(719,336),(716,331),(707,328),(695,322),(687,319),
        (675,324),(669,320),(659,317),(651,325),(645,343),(634,351),(619,351),
        (612,342),(606,337),(607,329),(600,323),(590,325),(578,326),(577,321),
        (583,313),(588,306),(587,298),(590,291),(582,287),(578,296),(569,294),
        (559,291),(553,282),(553,271),(564,262),(569,258),(563,260),(556,256),
        (560,246),(554,250),
    ]
    edges = np.asarray(mask(size, canopy, .65), dtype=np.float32) / 255
    # Compare against nearby open sky above the traced distant ridge. In the
    # foreground boughs below it, use warm pigment to retain individual needles
    # and branches without picking up the blue-grey shoreline through the gaps.
    west = np.median(rgb[:, round(514 * scale):round(539 * scale), 2], axis=1)
    sky_blue = west[:, None] - np.clip((cols - 535) * .087, 0, 19)
    red, green, blue = rgb.transpose(2, 0, 1)
    sky_key = ramp(7.5, 46, sky_blue - blue) * ramp(-7, 8, green - blue)
    warm_key = (
        ramp(5.5, 18, .42 * red + .58 * green - blue)
        * (1 - ramp(97, 122, blue))
    )
    ridge = np.interp(cols, [550, 595, 650, 735, 750], [306, 305, 301, 299, 298])
    ground = ramp(-3, 5, rows - ridge)
    veil = edges * ((1 - ground) * sky_key + ground * warm_key)
    trunk = [
        (629,320),(635,316),(646,322),(650,331),(646,343),(645,362),(644,390),
        (643,414),(642,442),(642,469),(643,495),(645,508),(649,515),(654,519),
        (637,522),(620,522),(608,525),(602,524),(615,518),(620,511),(623,495),
        (624,472),(626,445),(626,416),(627,389),(627,362),(629,340),
    ]
    bark = np.asarray(mask(size, trunk, .48), dtype=np.float32) / 255
    alpha = np.maximum(veil, bark)

    # Rebuild the exposed paint from the nearest clear samples along each row.
    # Work horizontally so sky, shoreline and water retain their elevations.
    # The patch follows the actual coverage, never the outer tracing polygon.
    replacement = rgb.copy()
    columns = np.arange(size[0])
    for y in range(round(79 * scale), round(528 * scale)):
        hidden = alpha[y] > .02
        if not hidden.any():
            continue
        clear = ~hidden
        for channel in range(3):
            replacement[y, hidden, channel] = np.interp(
                columns[hidden], columns[clear], rgb[y, clear, channel],
            )
    # Smooth interpolation endpoints to avoid thin colour streaks. Borrow
    # the brush and canvas texture from undisturbed paint at the same height.
    soft = Image.fromarray(np.uint8(replacement)).filter(ImageFilter.GaussianBlur(1.3 * scale))
    grain = rgb - np.asarray(original.filter(ImageFilter.GaussianBlur(2.0 * scale)), dtype=np.float32)
    sample_x = np.round((494 + 16 * np.cos(cols.ravel() / 14)) * scale).astype(int)
    replacement = np.asarray(soft, dtype=np.float32)
    # Constrain the row repair to open-sky colours where a neighbouring tree
    # sits right against the mask. The lower shore keeps its own source samples.
    sky_left = np.median(rgb[:, round(516 * scale):round(542 * scale)], axis=1)
    sky_shift = np.array([
        np.interp(rows.ravel(), [85, 145, 200, 245, 285, 303], values)
        for values in (
            [-8, -16, -5, -31, -27, -22],
            [-7, -13, -7, -28, -25, -25],
            [-4, -12, -9, -23, -20, -16],
        )
    ]).T
    sky = sky_left[:, None, :] + np.clip((cols - 528) / 220, 0, 1)[:, :, None] * sky_shift[:, None, :]
    sky_limit = (1 - ground)[:, :, None]
    replacement += sky_limit * np.clip(sky - 9 - replacement, 0, 255)
    replacement += .75 * grain[:, sample_x]
    a = alpha[:, :, None]
    repair = ramp(.01, .12 + .16 * ground[:, :, None], a) * (replacement - rgb)

    # Unmix the old background colour out of the fractional edge pixels.
    # Keep the decomposition in gamut so the registered layers recombine to
    # the museum colours, including transparent branch gaps.
    carry = repair * (1 - a) / np.maximum(a, 1 / 255)
    room = np.where(carry > 0, rgb, 255 - rgb)
    safe = np.minimum(1, np.min(room / np.maximum(np.abs(carry), .01), axis=2, keepdims=True))
    background = np.clip(rgb + repair * safe, 0, 255)
    # Transfer isolated dark needle remnants out of the clear sky plate.
    # Only small dark deviations inside the canopy search area qualify.
    top, bottom = round(79 * scale), round(309 * scale)
    left, right = round(540 * scale), round(755 * scale)
    crown_box = np.s_[top:bottom, left:right]
    sky_patch = background[crown_box]
    median = np.asarray(
        Image.fromarray(np.uint8(sky_patch)).filter(ImageFilter.MedianFilter(9)),
        dtype=np.float32,
    )
    deviation = (median - sky_patch).mean(axis=2)
    specks = edges[crown_box] * (1 - ground[crown_box]) * ramp(3, 10, deviation)
    background[crown_box] += (median - sky_patch) * specks[:, :, None]
    difference = background - rgb
    # Reserve enough alpha to carry any transferred pigment in gamut.
    minimum_alpha = np.max(
        np.where(
            difference > 0,
            difference / np.maximum(background, 1),
            -difference / np.maximum(255 - background, 1),
        ),
        axis=2,
    )
    alpha = np.maximum(alpha, minimum_alpha)
    a = alpha[:, :, None]
    foreground = rgb - difference * (1 - a) / np.maximum(a, 1 / 255)
    return (
        alpha_image(
            Image.fromarray(np.uint8(np.round(np.clip(foreground, 0, 255)))),
            Image.fromarray(np.uint8(np.round(alpha * 255))),
        ),
        Image.fromarray(np.uint8(np.round(background))),
    )


def render(source):
    raw = Image.open(source)
    profile = ImageCms.ImageCmsProfile(io.BytesIO(raw.info["icc_profile"]))
    original = ImageCms.profileToProfile(raw, profile, ImageCms.createProfile("sRGB"), outputMode="RGB")
    size = original.size
    pine, clean = separate_pine(original)
    # Keep a generous overlap below the terrace. The ridge crest winds among the
    # original sheep, blueberry scrub and granite, which move as one foreground.
    terrace_edge = [(0,476),(17,478),(34,479),(55,472),(89,472),(121,478),(140,494),
                    (153,512),(150,539),(161,540),(183,533),(207,530),(220,523),
                    (244,520),(271,507),(302,504),(330,501),(356,501),(380,500),
                    (391,497),(408,501),(425,509),(449,513),(470,520),(488,512),
                    (508,504),(531,497),(550,496),(568,490),(584,488),(605,486),
                    (622,471),(642,470),(663,467),(683,468),(705,462),(722,464),
                    (738,463),(757,468),(777,480),(795,478),(814,477),(830,474),
                    (851,480),(869,483),(886,483),(901,478)]
    terrace_alpha = height_matte(clean, terrace_edge, [])
    terrace = alpha_image(clean,terrace_alpha)
    middle = plate_underlap(clean,terrace_edge,132)
    middle_edge = [(0,350),(18,349),(38,348),(62,350),(96,346),(115,347),(137,345),
                   (156,343),(172,342),(187,338),(202,329),(216,327),(244,326),
                   (258,318),(271,306),(291,301),(300,296),(322,299),(341,300),
                   (365,299),(385,299),(401,300),(418,302),(439,307),(457,315),
                   (481,316),(501,320),(517,329),(532,342),(553,347),(576,350),
                   (594,344),(612,335),(636,330),(659,331),(681,334),(702,336),
                   (722,343),(745,356),(765,362),(787,367),(811,369),(834,371),
                   (856,374),(884,374),(901,372)]
    tree = [(256,327),(263,305),(273,290),(279,274),(275,263),(279,252),(275,245),
            (278,228),(288,222),(284,217),(291,201),(303,196),(322,198),(335,210),
            (337,229),(339,250),(347,269),(344,287),(353,300),(355,322)]
    wood_mask = height_matte(clean,middle_edge,[(tree,155,100)])
    woodland = alpha_image(middle,wood_mask)
    far = plate_underlap(clean,middle_edge,125)
    tree_repair = mask(size,tree,2.2)
    far = Image.composite(clone(far,-100,0),far,tree_repair)
    return original, {"distance":far,"woodland":woodland,"terrace":terrace,"pine":pine}


def write_assets(original, plates):
    scale=original.width/900
    # Remove the slim photographed frame. The portrait crop holds open lake,
    # sheep, and the foreground pine instead of cutting through the crown.
    for suffix,bounds,width in [("",(8,6,888,598),1800),("-mobile",(446,7,720,598),608)]:
        box=tuple(round(x*scale) for x in bounds)
        for name,img in {**plates,"still":original}.items():
            crop=img.crop(box)
            target=(width,round(width*crop.height/crop.width))
            crop.resize(target,LANCZOS).save(OUT/(name+suffix+".webp"),quality=89,method=5)


def proofs(original,plates):
    def font(n):
        for path in ("/System/Library/Fonts/Helvetica.ttc","DejaVuSans.ttf"):
            try:return ImageFont.truetype(path,n)
            except OSError:pass
        return ImageFont.load_default()
    def sheet(title,rows,path):
        w,h=446,314
        canv=Image.new("RGB",(w*3+48,88+len(rows)*(h+48)+28),PAPER)
        draw=ImageDraw.Draw(canv)
        draw.text((24,16),title,font=font(31),fill=INK)
        draw.text((24,56),"Ferdinand von Wright, 1853  /  Finnish National Gallery · Hannu Pakarinen  /  CC0",font=font(15),fill=INK)
        for i,row_items in enumerate(rows):
            for j,(label,img,bg) in enumerate(row_items):
                x,y=24+j*w,88+i*(h+48)
                tile=Image.new("RGB",(w-8,h),bg)
                small=img.copy()
                small.thumbnail((tile.width,tile.height),LANCZOS)
                tile.paste(small,((tile.width-small.width)//2,(tile.height-small.height)//2),small if small.mode=="RGBA" else None)
                canv.paste(tile,(x,y));draw.text((x,y+h+8),label,font=font(15),fill=INK)
        canv.save(CAPTURES/path,quality=91)
    registered=Image.open(OUT/"distance.webp").convert("RGBA")
    for name in ("woodland","terrace","pine"):
        registered.alpha_composite(Image.open(OUT/(name+".webp")).convert("RGBA"))
    sheet("Haminalahti  /  original and transparent plates", [
        [("Museum photograph",original,"#ddd8c9"),("Distant hills and water",plates["distance"],"#ddd8c9"),("Registered composite",registered,"#ddd8c9")],
        [(name.capitalize()+" · ivory",plates[name],"#f5f0e2") for name in ("woodland","terrace","pine")],
        [(name.capitalize()+" · spruce",plates[name],"#253637") for name in ("woodland","terrace","pine")],
    ],"haminalahti-layers.jpg")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original",type=Path)
    src=parser.parse_args().original
    assert hashlib.sha256(src.read_bytes()).hexdigest()=="fa49cb49656ef9ea570e91e36aa9df5df470ac2f68c7d0d2109493645bbbd910"
    OUT.mkdir(parents=True,exist_ok=True)
    CAPTURES.mkdir(parents=True,exist_ok=True)
    museum,layers=render(src)
    write_assets(museum,layers)
    proofs(museum,layers)
