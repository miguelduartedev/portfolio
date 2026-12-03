"""Prepare the registered KMS993 plates. Run from the journey directory with
Pillow, NumPy and OpenCV, passing the original KMS993 and KMS412 Commons JPEGs, in that order.
"""
import hashlib
import io
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageCms

source = Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest() == '3c980787e6496f0d50166a254b1ee9b2ad7d4fe2fae38e46b482061a2694b592'
Image.MAX_IMAGE_PIXELS = 150_000_000
original = Image.open(source)
assert original.size == (14566, 9388)
original.draft('RGB', (3100, 1998))
# Discard only the photograph's narrow canvas border. Convert the embedded
# Adobe RGB profile before exporting for the browser derivatives.
w, h = original.size
plate = original.crop((round(.005*w), round(.007*h), round(.995*w), round(.993*h)))
plate = plate.resize((2520, 1617), Image.Resampling.LANCZOS)
plate = ImageCms.profileToProfile(plate, ImageCms.ImageCmsProfile(io.BytesIO(original.info['icc_profile'])), ImageCms.createProfile('sRGB'))
rgb = np.asarray(plate)
h, w = rgb.shape[:2]
masters = Path('artwork/greenland')
runtime = Path('public/greenland')
for folder in [masters, runtime]:
    folder.mkdir(exist_ok=True)

# Mask coordinates are traced on the uncropped 1000-pixel study.
def point(x, y):
    return [round((x-5)/990*w), round((y-4.515)/635.97*h)]


def mask(points, band):
    polygon = np.asarray([point(x,y) for x,y in points], np.int32)
    region = np.zeros((h,w),np.uint8)
    cv2.fillPoly(region,[polygon],255)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(band,band))
    labels = np.where(region,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8)
    labels[cv2.erode(region,kernel)>0] = cv2.GC_FGD
    labels[cv2.dilate(region,kernel)==0] = cv2.GC_BGD
    cv2.setRNGSeed(11)
    cv2.grabCut(rgb, labels, None, np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK)
    return cv2.GaussianBlur((labels%2 * 255).astype(np.uint8),(5,5),.85)


def write_pair(im, name):
    im.save(runtime/(name+'.webp'),method=5,quality=91)
    size = tuple(round(n*.50) for n in im.size)
    im.resize(size,Image.Resampling.LANCZOS).save(runtime/(name+'-small.webp'),method=5,quality=90)

ice = mask([
    (0,438), (36,437), (54,413), (81,414), (48,402), (48,382), (55,367), (51,352), (70,340),
    (85,339), (96,345), (123,337), (124,311), (146,289), (148,274), (138,263), (136,242),
    (139,230), (175,221), (193,229), (228,258), (267,260), (298,266), (329,267), (353,274),
    (385,284), (389,299), (377,312), (370,351), (385,389), (388,415), (401,426), (377,441),
    (367,458), (354,478), (350,513), (342,553), (325,579), (290,590), (150,609), (0,600)
], 19)
# The reflection dissolves into the surrounding painted water. Its right edge
# stays west of the boats so their hulls and reflections remain on one plate.
y, x = np.ogrid[:h,:w]
study_y = y/h*635.97 + 4.515
study_x = x/w*990 + 5
reflection = np.clip((605-study_y)/78,0,1)*np.clip((365-study_x)/21,0,1)
ice = np.minimum(ice, np.uint8(255*np.where(study_y>459,reflection,1)))
rocks = mask([
    (-10,660), (30,648), (76,642), (139,641), (204,630), (249,622), (283,617), (307,617),
    (333,607), (365,610), (390,596), (418,603), (435,597), (471,594), (502,598), (534,595),
    (550,589), (583,595), (599,580), (615,577), (633,582), (655,570), (696,563), (723,560),
    (741,570), (764,554), (801,544), (814,535), (850,529), (876,520), (895,523), (908,507),
    (940,505), (962,497), (1005,484), (1010,660)
], 23)
outline = np.maximum(ice,rocks)
# Fill just the registration margin under the opaque edge with adjacent
# brushwork. The maximum runtime displacement fits within this margin.
solid = np.uint8(outline>20)
kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(53,53))
margin = solid - cv2.erode(solid,kernel)
_, labels = cv2.distanceTransformWithLabels(solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
sy, sx = np.where(solid==0)
ry, rx = np.where(margin!=0)
edge = labels[ry,rx]-1
back = rgb.copy()
back[ry,rx]=rgb[np.clip(2*sy[edge]-ry,0,h-1),np.clip(2*sx[edge]-rx,0,w-1)]
write_pair(Image.fromarray(back),'distance')
for name,alpha,box in [('ice',ice,(0, h//3, w*43//100, h)), ('rocks',rocks,(0,h*74//100,w,h))]:
    layer = Image.fromarray(rgb)
    layer.putalpha(Image.fromarray(alpha))
    layer = layer.crop(box)
    layer.save(masters/(name+'.png'),optimize=True)
    write_pair(layer,name)

# KMS412's far-left edge contains a complete offshore view, including its
# own painted sky, distant headland and water. Use a single photographic crop
# as the intermediate vista so brushstrokes remain continuous at the horizon.
coast_source = Path(sys.argv[2])
assert hashlib.sha256(coast_source.read_bytes()).hexdigest() == '8794211a34c286f6c0f1f6d98d14065496bff95a160e72ce8d26a0ea9058f8de'
coast = Image.open(coast_source)
assert coast.size == (7292, 5329)
unit = coast.width / 900
offshore = coast.crop(tuple(round(n*unit) for n in (5,375,145,516)))
offshore.save(runtime/'offshore.webp',quality=92,method=5)
plate.resize((1250,802),Image.Resampling.LANCZOS).save(runtime/'still.webp',quality=91)
plate.crop((int(w*.30),0,int(w*.7),int(h*.32))).resize((720,375),Image.Resampling.LANCZOS).save(runtime/'upper-sky.webp',quality=88)

# Extend only the lower edge beneath the portrait footer, using the matching
# painted rock texture. The boats are above this strip.
bank = plate.crop((0,int(.934*h),w,h)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
bank.resize((900,90),Image.Resampling.LANCZOS).save(runtime/'lower-bank.webp',quality=90)
