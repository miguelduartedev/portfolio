"""Rebuild Sohlberg's registered plates from the archived Commons original.

Run from the journey directory using Pillow, NumPy and OpenCV.
"""
from pathlib import Path
import hashlib

import cv2
import numpy as np
from PIL import Image

archive = Path('artwork/horizon')
runtime = Path('public/horizon')
runtime.mkdir(exist_ok=True)
original = archive / 'original.jpg'
assert hashlib.sha1(original.read_bytes()).hexdigest() == '958404948f6f36ea9d2e3dbbd18f226f153e3f19'
painting = Image.open(original).convert('RGB')
width = 2400
height = round(width * painting.height / painting.width)
plate = painting.resize((width, height), Image.Resampling.LANCZOS)
rgb = np.asarray(plate)
# Mark the two tree masses in source coordinates. Inside those loose envelopes,
# the branches are almost neutral in colour against the distinctly blue snow.
y, x = np.ogrid[:height, :width]
study_y = y * 720 / width
study_x = x * 720 / width
left_edge = np.interp(study_y, [238, 280, 365, 435, 535, 634], [104, 130, 165, 165, 230, 294])
right_edge = np.interp(study_y, [269, 305, 385, 484, 634], [690, 658, 550, 540, 493])
chroma = rgb[:, :, 2].astype(float) - rgb[:, :, 0]
# The valley becomes darker towards the lower edge. Follow that change rather
# than thresholding shadow detail in the blue distant woods.
limit = np.interp(study_y, [240, 385, 535, 634], [60, 53, 38, 33])
coverage = np.clip((limit + 10 - chroma) / 17, 0, 1)
left = coverage * (study_y > 238) * (study_x < left_edge)
right = coverage * (study_y > 270) * (study_x > right_edge)
alpha = np.maximum(left, right)
repair = cv2.dilate(np.uint8(alpha > .03), np.ones((3, 3), np.uint8))
distance = cv2.inpaint(rgb, repair, 6, cv2.INPAINT_NS)
# Unmix partially covered pixels against their repaired backing. At rest the
# registered edges recover the paint colour rather than a blue outline.
a = alpha[:, :, None]
ink = np.uint8(np.clip((rgb - (1 - a) * distance) / np.maximum(a, .01), 0, 255))

def webp(image, name, size, quality=93):
    scaled = image.resize(size, Image.Resampling.LANCZOS)
    scaled.save(runtime / (name + '.webp'), quality=quality, method=6)

for name, coverage, box in [
    ('western-trees', left, (0, height // 3, width * 42 // 100, height)),
    ('eastern-trees', right, (width * 66 // 100, height // 3, width, height)),
]:
    layer = Image.fromarray(ink)
    layer.putalpha(Image.fromarray(np.uint8(255 * coverage)))
    layer = layer.crop(box)
    layer.save(archive / (name + '.png'), optimize=True)
    for scale, suffix in [(1, ''), (.45, '-small')]:
        webp(layer, name + suffix, tuple(round(v * scale) for v in layer.size))

for scale, suffix in [(1, ''), (.45, '-small')]:
    webp(Image.fromarray(distance), 'rondane' + suffix, (round(width * scale), round(height * scale)), quality=90)

# Portrait needs more sky above the inscription. This quiet, star-free patch
# of the original upper sky fills the backing above the full-width painting.
webp(painting.crop((2450, 15, 4340, 1050)), 'upper-sky', (900, 493))
webp(painting, 'still', (1200, round(height / 2)))
