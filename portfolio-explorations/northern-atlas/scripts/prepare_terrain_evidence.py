"""Inspect the geographic inputs and derived grid. Run after prepare_terrain.py."""
import argparse
import json
from pathlib import Path

import numpy as np
import rasterio
from PIL import Image, ImageDraw, ImageFont
from rasterio.windows import from_bounds

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'public/data'
PAPER = '#f2f0e7'
INK = '#2e423b'
SECONDARY = '#627064'


def font(size):
    try:
        return ImageFont.truetype('Arial.ttf', size)
    except OSError:
        return ImageFont.load_default(size=size)


def hillshade(heights, sx, sy):
    dy, dx = np.gradient(heights.astype(float), sy, sx)
    intensity = (0.66 - 0.57 * dx + 0.48 * dy) / np.sqrt(1 + dx * dx + dy * dy)
    return np.uint8(np.clip(190 + 65 * intensity, 80, 245))


def render(cache):
    meta = json.loads((DATA/'terrain.json').read_text())
    size = meta['width']
    z = np.fromfile(DATA/'height.u16', '<u2').reshape(size,size)
    water = np.fromfile(DATA/'water.u8','u1').reshape(size,size)
    cover = np.fromfile(DATA/'cover.u8','u1').reshape(size,size)
    topo = hillshade(z,meta['spacingM'],meta['spacingM'])
    topo_rgb = np.stack([topo,topo,np.uint8(topo-12)],axis=2)
    topo_rgb[water==1] = [117,157,158]
    topo_rgb[water==2] = [150,185,185]
    cover_rgb = np.full((size,size,3),128,dtype=np.uint8)
    for code,color in {
        10:[77,107,83],20:[145,161,121],30:[169,172,122],40:[187,164,111],
        50:[170,105,87],60:[154,154,141],70:[241,244,237],80:[114,155,161],
        90:[120,146,124],100:[194,190,163],
    }.items():
        cover_rgb[cover==code] = color

    w,h = 1400,1100
    sheet = Image.new('RGB',(w,h),PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((44,24),'Lyngen · geographic source study',font=font(41),fill=INK)
    d.text((45,85),'Two Copernicus DSM cells, the co-registered water mask, and ESA WorldCover 2021.',font=font(21),fill=SECONDARY)
    d.line((45,126,w-45,126),fill='#a2aca0')
    xy = [(45,155),(497,155),(949,155)]
    items = []
    # Render the actual native eastern tile window about Lyngseidet and Olderdalen.
    path = cache/'Copernicus_DSM_COG_10_N69_00_E020_00_DEM.tif'
    with rasterio.open(path) as f:
        window = from_bounds(20.0,69.44,20.77,69.71,f.transform)
        raw = f.read(1,window=window)
    items.append((Image.fromarray(hillshade(raw,21.6,31)), '01   Native DSM detail', 'Eastern tile · native point spacing 2″ × 1″'))
    items.append((Image.fromarray(topo_rgb), '02   Registered relief and water', '48 × 48 km · 93.75 m node spacing'))
    items.append((Image.fromarray(cover_rgb), '03   Land-cover classes', 'Green woodland · ivory snow / ice · grey rock'))
    for (px,py),(im,title,note) in zip(xy,items):
        sheet.paste(im.resize((405,405),Image.Resampling.LANCZOS),(px,py))
        d.text((px,py+421),title,font=font(22),fill=INK)
        d.text((px,py+455),note,font=font(15),fill=SECONDARY)

    d.line((45,662,w-45,662),fill='#a2aca0')
    d.text((45,684),'Across the fjord',font=font(33),fill=INK)
    row = 250
    north = meta['ymax']-row*meta['spacingM']
    d.text((45,733),f'West to east section at UTM northing {north:,.1f} m · elevations relative to EGM2008',font=font(18),fill=SECONDARY)
    chart = (90,790,1315,994)
    x0,y0,x1,y1 = chart
    f = (y1-y0)/1800
    for elev in [0,500,1000,1500]:
        y=y1-elev*f
        d.line((x0,y,x1,y),fill='#d3d6cb')
        d.text((45,y-8),str(elev),fill=SECONDARY,font=font(13))
    points=[(x0+i/(size-1)*(x1-x0),y1-f*elev) for i,elev in enumerate(z[row])]
    d.polygon([(x0,y1),*points,(x1,y1)],fill='#bcc9af',outline='#657865')
    for i,kind in enumerate(water[row]):
        if kind==1:
            x=points[i][0]
            d.line((x,y1+1,x+(x1-x0)/(size-1),y1+1),fill='#619292',width=4)
    for dist in range(0,49,8):
        x=x0+(x1-x0)*dist/48
        d.text((x-8,y1+12),str(dist)+' km',font=font(14),fill=SECONDARY)
    for x in [497,902]:
        d.line((x,155+row/(size-1)*405,x+12*(1 if x==497 else -1),155+row/(size-1)*405),fill='#a35b40',width=3)
    d.text((45,1060),'Adapted Copernicus WorldDEM-30 and ESA WorldCover. Geographic source notices accompany this plate.',fill=SECONDARY,font=font(15))
    dest=ROOT/'evidence'/'geographic-preparation.jpg'
    dest.parent.mkdir(parents=True,exist_ok=True)
    sheet.save(dest,quality=92,optimize=True,subsampling=0)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path)
    render(parser.parse_args().cache)
