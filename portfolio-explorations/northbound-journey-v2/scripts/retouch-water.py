"""Rebuild the vacated water beneath the islands using intact strokes from the same oil painting."""
from pathlib import Path
import io

import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageFont

root = Path(__file__).resolve().parents[1]
v1 = root.parent / 'northbound-journey'
runtime = root / 'public/scene'
base = Image.open(v1 / 'public/scene/lake-atmosphere.webp').convert('RGB')
original = Image.open(v1 / 'source-assets/lake/1652612.jpg')
original = ImageCms.profileToProfile(original, ImageCms.ImageCmsProfile(io.BytesIO(original.info['icc_profile'])), ImageCms.createProfile('sRGB'), outputMode='RGB')
master = original.resize((1800, round(original.height * 1800 / original.width)), Image.Resampling.LANCZOS)
reference = master.crop((16,322,1784,1427))
width, height = base.size
water = np.array(base, dtype=np.float32)
y, x = np.indices((height,width))
# Isolate the whole scanned-out area, including the shallow feather around each reflection.
islands = [Image.open(v1 / f'public/scene/lake-{side}-island.webp').getchannel('A') for side in ('west','east')]
footprints = []
for island in islands:
    coarse = island.point(lambda a: 255 if a > 2 else 0).resize((442,276),Image.Resampling.BOX)
    coarse = coarse.filter(ImageFilter.MaxFilter(15))
    mask = coarse.resize(base.size, Image.Resampling.BILINEAR).filter(ImageFilter.GaussianBlur(7))
    footprints.append(np.asarray(mask,dtype=np.float32)/255)

# Preserve local horizontal bands of colour, suppressing the stretched one-dimensional marks.
# The replacement detail has original brush scale. Two translated swatches from lower down
# on the same canvas supply the western and eastern water; no rotations or repeated tiles.
for mask, shift_x, shift_y in zip(footprints, (58,-136), (217,178)):
    swatch = np.asarray(reference)[np.clip(y+shift_y,0,height-1), np.clip(x+shift_x,0,width-1)]
    low = np.asarray(Image.fromarray(swatch).filter(ImageFilter.GaussianBlur(16)),dtype=float)
    detail = swatch.astype(float) - low
    # Low-frequency colour from the neighbouring lake is feathered into the replacement.
    tone = np.asarray(base.filter(ImageFilter.GaussianBlur(10)),dtype=float)
    fill = np.clip(tone + detail * .91,0,255)
    # Protect the thin painted horizon and the sky plate, retaining full registered overlap.
    amount = mask * np.clip((y-598)/13,0,1)
    water += (fill-water)*amount[:,:,None]

repaired = Image.fromarray(np.uint8(np.clip(water,0,255)))
for size, suffix in ((base.size,''),((884,553),'-small')):
    repaired.resize(size,Image.Resampling.LANCZOS).save(runtime/f'lake-atmosphere{suffix}.webp',quality=87,method=6)

# The same levels and the same crop on both sides make the brushwork comparable.
board=Image.new('RGB',(1416,562),'#f1eddf')
draw=ImageDraw.Draw(board)
def text_font(size):
    try: return ImageFont.truetype('Helvetica.ttc',size)
    except OSError: return ImageFont.load_default(size=size)
draw.text((25,19),'Lake View  /  water beneath the western island',font=text_font(30),fill='#253c37')
draw.text((25,62),'Matched detail of the exposed water plate  ·  the foreground island is removed for inspection',font=text_font(18),fill='#50665d')
for idx, (im,label) in enumerate(((base,'V1   /   scanline reconstruction'),(repaired,'V2   /   transferred paint strokes'))):
    left=25+idx*695
    detail=im.crop((380,625,1010,802)).resize((670,189),Image.Resampling.LANCZOS)
    draw.text((left,109),label,font=text_font(21),fill='#253c37')
    board.paste(detail,(left,146))
    # Compare the completed registered image with the islands advanced into the lake.
    composite=im.convert('RGBA')
    for layer,offset in [('lake-ridge',(-8,-3)),('lake-east-island',(34,0)),('lake-west-island',(-68,5))]:
        plate=Image.open(v1/f'public/scene/{layer}.webp').convert('RGBA')
        composite.alpha_composite(plate,offset)
    board.paste(composite.crop((295,565,1120,795)).resize((670,187),Image.Resampling.LANCZOS).convert('RGB'),(left,345))
board.save(root/'docs/water-comparison.jpg',quality=94)
