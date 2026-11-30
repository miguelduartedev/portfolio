"""Prepare registered equirectangular cartographic plates from Natural Earth data.

Pass a directory containing the downloaded inputs listed in docs/geography.md.
"""
from pathlib import Path
import json
import math
import sys
import zipfile
from io import BytesIO
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

root = Path(__file__).resolve().parents[1]
inputs = Path(sys.argv[1])
out = root / 'public' / 'geography'
out.mkdir(exist_ok=True)
with zipfile.ZipFile(inputs/'living-ne-relief.zip') as archive:
    relief = Image.open(BytesIO(archive.read('NE2_50M_SR/NE2_50M_SR.tif'))).convert('RGB')
land, lakes, rivers = [json.loads((inputs/f'living-ne-{key}.json').read_text())['features'] for key in ('land', 'lakes', 'rivers')]

def polygon_rings(features):
    for f in features:
        geom = f['geometry']
        yield from (geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']])

def plate(name, extent, size):
    w,h=size
    west,south,east,north=extent
    def xy(point):
        lon,lat=point[:2]
        return ((lon-west)/(east-west)*w, (north-lat)/(north-south)*h)
    mask=Image.new('L',size)
    draw=ImageDraw.Draw(mask)
    for group in polygon_rings(land):
        for j, ring in enumerate(group):
            draw.polygon([xy(p) for p in ring], fill=0 if j else 255)
    box=((west+180)/360*relief.width,(90-north)/180*relief.height,
         (east+180)/360*relief.width,(90-south)/180*relief.height)
    relief_tile = relief.resize(size, Image.Resampling.LANCZOS, box=box)
    color = np.array(relief_tile, dtype=np.float32)
    lum = color[:,:,0]*.34 + color[:,:,1]*.52 + color[:,:,2]*.14
    # High-pass relief keeps the engraved mountain ridges visible after grading.
    smoothed=np.asarray(Image.fromarray(lum.astype('uint8')).filter(ImageFilter.GaussianBlur(3)))
    light = (lum-155)*.48 + (lum-smoothed)*1.4
    warmth=(color[:,:,0]-color[:,:,2])*.32
    ink=np.stack([178+light+warmth,177+light,142+light-warmth*.5],axis=2)
    earth=Image.fromarray(np.uint8(np.clip(ink,0,255)))
    ocean=Image.new('RGB',size,(185,202,188))
    # Offset lines follow genuine coastlines; graduating ink echoes plate engraving.
    for radius,c in [(7,(164,187,174)),(4,(169,186,169)),(2,(126,154,140))]:
        expanded=mask.filter(ImageFilter.MaxFilter(2*radius+1))
        coastline=expanded.filter(ImageFilter.FIND_EDGES)
        ocean.paste(c,(0,0,w,h),coastline)
    page=Image.composite(earth,ocean,mask)
    draw=ImageDraw.Draw(page,'RGBA')
    for group in polygon_rings(land):
        for ring in group:
            draw.line([xy(p) for p in ring],fill=(61,83,61,180),width=1)
    for group in polygon_rings(lakes):
        draw.polygon([xy(p) for p in group[0]],fill=(155,183,170,235))
    for f in rivers:
        g=f['geometry']
        for line in g['coordinates'] if g['type']=='MultiLineString' else [g['coordinates']]:
            draw.line([xy(p) for p in line],fill=(83,124,109,130),width=1)
    page.save(out/f'{name}.webp',quality=85,method=6)

plate('world',(-180,-90,180,90),(3072,1536))
plate('europe',(-28,30,61,78),(2492,1728))
# Simplify in angular coordinates; physical distances are shorter at high latitudes.
def simplify(points,tol=.015):
    if len(points)<4:return points
    a,b=points[0],points[-1]
    dx,dy=b[0]-a[0],b[1]-a[1]
    norm=dx*dx+dy*dy
    distances=[]
    for x,y in points[1:-1]:
        t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/norm)) if norm else 0
        distances.append((x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2)
    idx=max(range(len(distances)),key=distances.__getitem__)
    if distances[idx]<=tol*tol:return [a,b]
    i=idx+1
    return simplify(points[:i+1],tol)[:-1]+simplify(points[i:],tol)
regions=[]
for f in json.loads((inputs/'living-regions.geojson').read_text())['features']:
    polygons=[]
    for group in polygon_rings([f]):
        for raw in group:
            ring=simplify(raw)
            if len(ring)>=4: polygons.append([[round(x,3),round(y,3)] for x,y in ring])
    # Choose a printed locator inside the largest ring, away from its outline.
    def area(ring):
        return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ring,ring[1:])))
    ring=max(polygons,key=area)
    xmin,xmax=min(x for x,y in ring),max(x for x,y in ring)
    ymin,ymax=min(y for x,y in ring),max(y for x,y in ring)
    clearance=-1
    label=ring[0]
    for x in np.linspace(xmin,xmax,16):
        for y in np.linspace(ymin,ymax,16):
            inside=False; nearest=math.inf
            for a,b in zip(ring,ring[1:]):
                dx,dy=b[0]-a[0],b[1]-a[1]
                if (a[1]>y)!=(b[1]>y) and x<(y-a[1])*dx/dy+a[0]:inside=not inside
                t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/max(dx*dx+dy*dy,1e-12)))
                nearest=min(nearest,(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2)
            if inside and nearest>clearance:label=[round(x,3),round(y,3)]; clearance=nearest
    regions.append({'id':'FI-'+f['properties']['maakunta'],'rings':polygons,'label':label})
(root/'src'/'boundaries.json').write_text(json.dumps(regions,separators=(',',':')))
