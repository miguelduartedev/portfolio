"""Rebuild Lundbye's registered plates from the KMS412 Commons reproduction.

Run from the chapter directory with Pillow, NumPy and OpenCV installed:
    python scripts/prepare-coast.py /path/to/KMS412.jpg
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

out = Path("public/coast")
masters = Path("artwork/coast")
out.mkdir(parents=True, exist_ok=True)
masters.mkdir(parents=True, exist_ok=True)
source = Image.open(sys.argv[1]).convert("RGB")
assert source.size == (7292, 5329)
width = 2200
height = round(width * source.height / source.width)
painting = source.resize((width, height), Image.Resampling.LANCZOS)
rgb = np.array(painting)
# Masks traced on a 900px-wide study. Refine the trees against the sky using colour.
def trace(points, band):
    polygon = np.asarray(points + [(901, 659), (-1, 659)]) * width / 900
    mask = np.zeros((height, width), np.uint8)
    cv2.fillPoly(mask, [polygon.astype(np.int32)], 255)
    labels = np.where(mask, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
    kernel = np.ones((band, band), np.uint8)
    labels[cv2.erode(mask, kernel) > 0] = cv2.GC_FGD
    labels[cv2.dilate(mask, kernel) == 0] = cv2.GC_BGD
    cv2.grabCut(rgb, labels, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    return Image.fromarray((labels % 2 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))

cliff = trace([(-1,483),(143,484),(175,463),(213,451),(237,448),(241,441),(254,434),(307,430),(318,435),(343,404),(366,380),(385,368),(401,340),(413,320),(423,320),(431,298),(451,292),(480,283),(527,253),(540,228),(539,210),(548,202),(550,180),(536,179),(540,160),(560,148),(571,134),(590,136),(600,129),(623,136),(626,119),(650,107),(678,110),(696,119),(685,92),(678,80),(701,73),(718,100),(721,78),(739,59),(757,66),(772,44),(794,30),(816,30),(837,41),(839,52),(821,68),(830,75),(850,65),(868,54),(891,58),(901,70)], 27)
# The entire littoral is one plane. People, cart, rocks and their contact shadows travel together.
shore = trace([(-1,530),(28,532),(39,526),(54,522),(61,524),(67,532),(100,525),(148,523),(177,515),(223,513),(267,512),(301,512),(331,516),(344,511),(356,514),(373,504),(390,501),(397,502),(404,499),(415,503),(421,513),(452,514),(503,511),(551,504),(587,495),(615,492),(646,484),(670,463),(692,450),(714,438),(744,434),(756,424),(796,432),(819,420),(844,412),(865,403),(890,408),(901,405)], 18)

def plate(alpha, hidden):
    data = rgb.copy()
    if hidden is not None:
        # Reflect the neighbouring brushwork into the concealed reveal margin.
        inside = np.asarray(hidden) > 100
        distance, nearest = cv2.distanceTransformWithLabels(inside.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        y, x = np.where(inside & (distance < 135))
        sy, sx = np.where(~inside)
        edge = nearest[y, x] - 1
        ry = np.clip(2 * sy[edge] - y, 0, height - 1)
        rx = np.clip(2 * sx[edge] - x, 0, width - 1)
        data[y, x] = rgb[ry, rx]
        data[inside & (distance >= 135)] = (125, 133, 129)
    result = Image.fromarray(data)
    if alpha is not None:
        result.putalpha(alpha)
    return result

painting.resize((1000, round(height*1000/width))).save(out / 'still.webp', quality=87)
sheet = Image.new("RGB", (900, 438))
for i, (name, alpha, hidden) in enumerate([("distance", None, cliff), ("cliff", cliff, shore), ("shore", shore, None)]):
    layer = plate(alpha, hidden)
    if alpha is not None:
        layer.save(masters / (name + ".png"), optimize=True)
    for size, suffix in [(width, ""), (1050, "-small")]:
        layer.resize((size, round(height * size / width)), Image.Resampling.LANCZOS).save(out / (name + suffix + ".webp"), quality=90, method=5)
    for row, colour in enumerate(["#f3eddf", "#142820"]):
        tile = Image.new("RGB", layer.size, colour)
        tile.paste(layer, mask=alpha)
        sheet.paste(tile.resize((300, 219)), (300*i, 219*row))
sheet.save("captures/coast/layers.jpg", quality=91)
