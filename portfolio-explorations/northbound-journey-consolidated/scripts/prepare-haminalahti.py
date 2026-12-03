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


def render(source):
    raw = Image.open(source)
    profile = ImageCms.ImageCmsProfile(io.BytesIO(raw.info["icc_profile"]))
    original = ImageCms.profileToProfile(raw, profile, ImageCms.createProfile("sRGB"), outputMode="RGB")
    size = original.size
    # Colour-key only the crown against the daylight sky. The trunk against woods
    # requires a hand-traced outline to exclude branches and water behind it.
    crown_outline = [(547,254),(546,222),(555,207),(555,188),(552,180),(557,165),(578,157),
                     (588,148),(575,147),(576,129),(590,123),(599,114),(589,114),(588,97),
                     (596,87),(625,82),(644,89),(671,90),(682,101),(696,113),(699,144),
                     (695,151),(712,159),(720,181),(713,192),(724,210),(742,211),(751,223),
                     (746,238),(722,241),(712,248),(721,251),(727,262),(747,266),(744,286),
                     (729,295),(733,306),(715,308),(702,294),(684,301),(676,314),(653,319),
                     (620,321),(606,305),(579,310),(563,302),(566,292),(554,289),(557,272),
                     (568,261),(573,251),(563,252)]
    area = np.asarray(mask(size, crown_outline,.35), dtype=np.float32)/255
    arr = np.asarray(original, dtype=np.float32)
    row = np.arange(size[1])[:,None] / (size[0]/900)
    scale = size[0] / 900
    col = np.arange(size[0])[None,:] / scale
    # Open sky immediately west of the tree gives a local blue-channel reference.
    # Brown and ochre needles remain distinguishable from the blue-grey sky
    # even where a distant cloud is darker than a sunlit branch.
    west = np.median(arr[:,round(521*scale):round(542*scale),2],axis=1)[:,None]
    sky_blue = west - np.clip((col-535)*.08,0,18)
    edge = np.clip((sky_blue-arr[:,:,2]-17)/30,0,1)
    pigment = np.clip((arr[:,:,1]-arr[:,:,2]+4)/13,0,1)
    upper = edge * pigment
    crown = np.uint8(255*area*upper)
    trunk_outline = [(620,301),(642,299),(649,306),(661,302),(675,304),(684,310),
                     (663,311),(653,319),(651,327),(646,333),(644,341),(644,374),
                     (643,408),(642,439),(642,458),(642,488),(643,505),(648,514),
                     (657,519),(635,523),(620,522),(610,526),(601,525),(613,519),
                     (620,512),(623,500),(625,462),(626,416),(627,365),(628,334),
                     (625,327),(617,329),(610,342),(606,341),(609,330),(607,325),
                     (598,322),(588,325),(591,321),(597,315),(610,310)]
    trunk = mask(size,trunk_outline,.28)
    pine_mask = Image.fromarray(np.maximum(crown,np.asarray(trunk)))
    pine = alpha_image(original,pine_mask)
    # The upper crown conceals a broad patch of sky. Use the same height from
    # the cloud bank immediately west. At the trunk use a close lateral sample
    # so the distant shore and its reflections stay at their own elevations.
    # Reconstruct only the hidden sky from unobstructed paint at the same
    # height. Borrow the fine canvas grain from a nearby band of open sky.
    left = np.median(arr[:,round(516*scale):round(536*scale)],axis=1)[:,None,:]
    right = np.quantile(arr[:,round(756*scale):round(809*scale)],.90,axis=1)[:,None,:]
    open_sky = np.clip((row-204)/37,0,1)[:,:,None]
    right = (1-open_sky)*right + open_sky*(left-np.array([28,25,14]))
    t = np.clip((col-525)/255,0,1)[:,:,None]
    sky_base = left*(1-t) + right*t
    grain_col = np.round((470 + 42*(1-np.cos((col-540)/42)))*scale).astype(int).ravel()
    source = arr[:,grain_col,:]
    blurred = np.asarray(original.filter(ImageFilter.GaussianBlur(2.2*scale)),dtype=np.float32)[:,grain_col,:]
    sky_repair = Image.fromarray(np.uint8(np.clip(sky_base+source-blurred,0,255)))
    shore_clone = clone(original,28,0)
    mix = np.broadcast_to(np.uint8(255*np.clip((row-302)/20,0,1)),(size[1],size[0]))
    replacement = Image.composite(shore_clone,sky_repair,Image.fromarray(mix))
    broad = np.asarray(mask(size,crown_outline,2.4),dtype=np.float32)
    broad *= np.clip((301-row)/8,0,1)
    repair = Image.fromarray(np.uint8(np.maximum(broad,np.asarray(pine_mask))))
    repair = repair.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2.2))
    clean = Image.composite(replacement,original,repair)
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
