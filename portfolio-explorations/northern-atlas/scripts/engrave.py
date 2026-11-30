"""Pack illumination, contour ink and surveyed water into a registered material texture."""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, distance_transform_edt, gaussian_filter
from PIL import Image

directory = Path(__file__).resolve().parents[1] / 'public/data'
size = 513
height = np.fromfile(directory/'height.u16', dtype='<u2').reshape(size, size).astype('f')
water = np.fromfile(directory/'water.u8', dtype='u1').reshape(size, size)
# Four material samples per terrain interval. Both fields include the outer nodes.
v, u = np.mgrid[0:size-1:2049j, 0:size-1:2049j].astype('f')
def field(a, order):
    return map_coordinates(a.astype('f'), (v, u), order=order, mode='nearest')
h = field(height, 1)
wet = field((water > 0), 1)
ocean = field(water == 1, 1)
dy, dx = np.gradient(gaussian_filter(h, 1.5), 48000 / 2048)
slope = np.hypot(dx,dy)
light = np.clip((0.55*dx + 0.52*dy + 0.68) / np.sqrt(1+slope*slope), -0.6,1)
fine = np.maximum(0, 1 - np.abs((h+25)%50-25)/np.clip(slope*22, 2, 11))
index = np.maximum(0, 1 - np.abs((h+125)%250-125)/np.clip(slope*37, 4, 16))
line = np.maximum(fine*.65, index)
# Offshore lines mark distance from the surveyed water edge, not water depth.
dist = field(distance_transform_edt(water>0)*93.75,1)
wash = np.maximum(0, 1-np.abs((dist+110)%220-110)/22)*np.exp(-dist/1900)
line = np.where(wet>.5, wash*.59, line * np.clip(h/14,0,1))
edge = np.maximum(0, 1 - np.abs(wet-.5)*2)
line = np.maximum(line,edge)
# Material classes are encoded as a smooth tone to avoid block boundaries at distance.
cover = np.fromfile(directory/'cover.u8',dtype='u1').reshape(size,size)
material = np.full(cover.shape,.44,dtype='f')
for code, value in [(10,.06),(20,.24),(30,.37),(60,.65),(70,1.),(90,.26),(100,.58)]:
    material[cover==code] = value
texture = np.stack((light*.5+.5,line,wet*.58+ocean*.42,field(gaussian_filter(material,.85),1)),axis=-1)
Image.fromarray((np.clip(texture,0,1)*255).astype('u1')).save(directory/'engraving.webp',quality=93,method=6,exact=True)
