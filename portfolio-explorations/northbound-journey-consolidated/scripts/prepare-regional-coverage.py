"""Rasterize Natural Earth's ne_50m_land.geojson for the regional atlas."""
import json
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

# Match the European atlas grid (28 px/longitude degree, 36 px/latitude degree).
REGIONS = {
    "iberian": (-21, 33, 8, 47),
    "nordic": (5, 53, 47, 76),
}
region = sys.argv[2]
WEST, SOUTH, EAST, NORTH = REGIONS[region]
WIDTH, HEIGHT = (EAST - WEST) * 28, (NORTH - SOUTH) * 36
SAMPLES = 3

features = json.loads(Path(sys.argv[1]).read_text())["features"]
coverage = Image.new("L", (WIDTH * SAMPLES, HEIGHT * SAMPLES))
draw = ImageDraw.Draw(coverage)
for feature in features:
    geometry = feature["geometry"]
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        polygons = [polygons]
    for rings in polygons:
        for index, ring in enumerate(rings):
            draw.polygon(
                [
                    ((lon - WEST) * 28 * SAMPLES, (NORTH - lat) * 36 * SAMPLES)
                    for lon, lat in ring
                ],
                fill=0 if index else 255,
            )

land = coverage.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
shore = ImageChops.subtract(
    land.filter(ImageFilter.MaxFilter(3)), land.filter(ImageFilter.MinFilter(3))
)
target = Path(__file__).resolve().parents[1] / f"public/geography/{region}-coverage.png"
Image.merge("RGB", (land, shore, Image.new("L", land.size))).save(target, optimize=True)
