"""Make a deterministic luminance tracing, paper grain and a soft water mask."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

root = Path(__file__).resolve().parents[1]
art = root / 'public/art'
ink = np.array([54, 75, 59], dtype=float)
paper = np.array([233, 230, 211], dtype=float)
for name in ('koli', 'koli-study', 'pielisjarvi'):
    image = Image.open(art / f'{name}-1600.webp')
    image.thumbnail((1150, 1150))
    grey = ImageOps.grayscale(image)
    fine = np.asarray(grey.filter(ImageFilter.GaussianBlur(1.15)), dtype=float)
    broad = np.asarray(grey.filter(ImageFilter.GaussianBlur(4.3)), dtype=float)
    edge = np.clip((broad-fine-1) / 21, 0, 1)
    bands = np.asarray(grey.filter(ImageFilter.GaussianBlur(3)), dtype=float) / 22
    distance = np.minimum(bands % 1, 1 - bands % 1)
    contour = np.maximum(0, 1 - distance / .09)
    alpha = np.clip(.81 * edge + .28 * contour + .13 * (1-fine/255), 0, 1)[...,None]
    colour = paper * (1-alpha) + ink * alpha
    Image.fromarray(np.uint8(colour)).save(art / f'{name}-lines.webp', quality=82, method=6)
# Draw inside the lake, away from the foreground pine and islands. The broad
# feather keeps a subpixel animated displacement continuous at the shoreline.
mask = Image.new('L', (800,514))
draw = ImageDraw.Draw(mask)
draw.polygon([(425,214),(735,214),(773,226),(721,222),(650,240),(631,244),(611,238),(581,249),(575,291),(543,301),(532,359),(495,373),(470,365),(452,315)],fill=240)
mask = mask.filter(ImageFilter.GaussianBlur(10))
rgba = Image.new('RGBA', mask.size, (255,255,255,0)); rgba.putalpha(mask)
rgba.save(art / 'koli-water.png',optimize=True)
# Small seamless micrograin. Alpha alone changes; no scan or external texture.
rng=np.random.default_rng(408)
texture=np.zeros((160,160,4),dtype=np.uint8)
sample=rng.normal(0,2.25,(160,160))
texture[:,:,:3]=np.where(sample<0,0,255)[:,:,None]
texture[:,:,3]=np.clip(abs(sample),0,15).astype('uint8')
Image.fromarray(texture).save(root/'public/grain.png',optimize=True)
