"""Build the Lyngen survey plate. Usage: python scripts/prepare_terrain.py CACHE_DIRECTORY."""
import argparse
import hashlib
import json
import shutil
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.merge import merge
from rasterio.windows import Window

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'public/data'
SIZE = 513
EXTENT = 48000
WEST, NORTH = 449000, 7745000
S3 = 'https://copernicus-dem-30m.s3.amazonaws.com'
NAMES = [
    ('Lyngseidet', 503944, 'settlement'), ('Olderdalen', 80657, 'settlement'),
    ('Jiehkkevárri', 807012, 'mountain'), ('Lyngen', 200243, 'fjord'),
    ('Kåfjorden', 868547, 'fjord'), ('Jægervatnet', 321088, 'lake'),
    ('Rottenvikvatnet', 19962, 'lake'), ('Koppangen', 928016, 'settlement'),
]


def fetch(url, filepath):
    if filepath.is_file():
        return filepath
    with tempfile.NamedTemporaryFile(dir=filepath.parent, delete=False) as dest:
        partial = Path(dest.name)
        try:
            with urllib.request.urlopen(url, timeout=90) as src:
                shutil.copyfileobj(src, dest)
            dest.flush()
            partial.replace(filepath)
        finally:
            partial.unlink(missing_ok=True)
    return filepath


def digest(filename):
    return hashlib.sha256(filename.read_bytes()).hexdigest()


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    DATA.mkdir(parents=True, exist_ok=True)
    provenance = []
    to_lonlat = Transformer.from_crs(32634, 4326, always_xy=True)
    to_utm = Transformer.from_crs(4258, 32634, always_xy=True)
    x, y = np.meshgrid(np.linspace(WEST, WEST + EXTENT, SIZE), np.linspace(NORTH, NORTH - EXTENT, SIZE))
    lon, lat = to_lonlat.transform(x, y)

    def grid(kind):
        files = []
        for tile in ('019', '020'):
            stem = f'Copernicus_DSM_COG_10_N69_00_E{tile}_00'
            name = f'{stem}_{kind}.tif'
            url = f'{S3}/{stem}_DEM/' + ('AUXFILES/' if kind == 'WBM' else '') + name
            file = fetch(url, cache / name)
            provenance.append(dict(file=name, url=url, sha256=digest(file)))
            files.append(file)
        # The two source tiles have identical sampling and abut without rescaling.
        raster, transform = merge(files, indexes=[1])
        source = raster[0]
        u = (lon - transform.c) / transform.a - 0.5
        v = (lat - transform.f) / transform.e - 0.5
        if u.min() < 0 or v.min() < 0 or u.max() >= source.shape[1]-1 or v.max() >= source.shape[0]-1:
            raise ValueError('An output node is outside the source mosaic')
        if kind == 'WBM':
            return source[np.rint(v).astype(int), np.rint(u).astype(int)]
        col, row = np.floor(u).astype(int), np.floor(v).astype(int)
        fx, fy = u - col, v - row
        top = (1-fx)*source[row, col] + fx*source[row, col+1]
        bottom = (1-fx)*source[row+1, col] + fx*source[row+1, col+1]
        return (1-fy)*top + fy*bottom

    height = grid('DEM')
    water = grid('WBM').astype('uint8')
    height[water == 1] = 0
    height = np.rint(np.maximum(0, height)).astype('<u2')
    height.tofile(DATA/'height.u16')
    water.tofile(DATA/'water.u8')
    cover_name = 'ESA_WorldCover_10m_2021_v200_N69E018_Map.tif'
    cover_url = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/' + cover_name
    cover_file = fetch(cover_url, cache / cover_name)
    with rasterio.open(cover_file) as source:
        col = np.floor((lon - source.transform.c) / source.transform.a).astype(int)
        row = np.floor((lat - source.transform.f) / source.transform.e).astype(int)
        x0, x1, y0, y1 = col.min(), col.max(), row.min(), row.max()
        crop = source.read(1, window=Window(x0, y0, x1-x0+1, y1-y0+1))
        landcover = crop[row-y0, col-x0]
        landcover.astype('uint8').tofile(DATA/'cover.u8')
    provenance.append(dict(file=cover_name, url=cover_url, sha256=digest(cover_file)))
    landmarks = []
    for name, key, kind in NAMES:
        encoded = urllib.parse.quote(name)
        url = f'https://ws.geonorge.no/stedsnavn/v1/navn?sok={encoded}&utkoordsys=4258&treffPerSide=100'
        source = json.loads(fetch(url, cache / (encoded + '.json')).read_text())
        feature = next(f for f in source['navn'] if f['stedsnummer'] == key)
        lon0 = feature['representasjonspunkt']['øst']
        lat0 = feature['representasjonspunkt']['nord']
        px, py = to_utm.transform(lon0, lat0)
        u, v = (px-WEST)/EXTENT, (NORTH-py)/EXTENT
        if not 0 <= u <= 1 or not 0 <= v <= 1:
            raise ValueError(name + ' falls outside the atlas')
        row, col = round(v * (SIZE-1)), round(u * (SIZE-1))
        landmarks.append(dict(name=name, id=key, kind=kind, lon=lon0, lat=lat0,
                              u=round(u,8), v=round(v,8), nearestHeightM=int(height[row,col]),
                              nearestWaterClass=int(water[row,col]), source=url))
    corners = [to_lonlat.transform(px, py) for px,py in
               [(WEST,NORTH),(WEST+EXTENT,NORTH),(WEST+EXTENT,NORTH-EXTENT),(WEST,NORTH-EXTENT)]]
    manifest = dict(width=SIZE,height=SIZE,crs='EPSG:32634',verticalDatum='EGM2008',
                    xmin=WEST,xmax=WEST+EXTENT,ymin=NORTH-EXTENT,ymax=NORTH,spacingM=EXTENT/(SIZE-1),
                    cornersLonLat=corners,heights='height.u16',water='water.u8',landcover='cover.u8',
                    waterClasses=['land','ocean','lake','river'],elevationRangeM=[int(height.min()),int(height.max())],
                    landmarks=landmarks,sources=provenance)
    (DATA/'terrain.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
    url = f'{S3}/Copernicus_DSM_COG_10_N69_00_E020_00_DEM/INFO/eula_F.pdf'
    shutil.copyfile(fetch(url,cache/'copdem-licence.pdf'),DATA/'copdem-licence.pdf')
    print('Elevation range',manifest['elevationRangeM'],'water classes',np.unique(water,return_counts=True))
    for mark in landmarks:
        print(mark['name'], mark['u'],mark['v'],mark['nearestHeightM'],mark['nearestWaterClass'])


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache',type=Path)
    main(parser.parse_args().cache)
