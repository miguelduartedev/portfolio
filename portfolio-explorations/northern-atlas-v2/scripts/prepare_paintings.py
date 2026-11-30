"""Rebuild registered WebP plates from the two museum JPEGs in docs/paintings.md.

Usage: python scripts/prepare_paintings.py /path/to/shore.jpg /path/to/night.jpg
Requires Pillow, numpy, scipy. Existing pine cutout has a separate source record.
"""
import argparse
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image, ImageCms, ImageFilter
from scipy.ndimage import median_filter, gaussian_filter1d, minimum_filter1d, maximum_filter1d

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'paint'

def original(path):
    im = Image.open(path)
    if im.info.get('icc_profile'):
        return ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(BytesIO(im.info['icc_profile'])),
                                         ImageCms.createProfile('sRGB'), outputMode='RGB')
    return im.convert('RGB')

def save(name, im):
    if name.startswith('night-'):
        im=im.crop((4,9,im.width-6,im.height-4))
    for suffix, width in [('', im.width), ('-mobile', min(im.width, 760))]:
        size = (width, round(im.height * width / im.width))
        scaled = im.resize(size,Image.Resampling.LANCZOS)
        scaled.save(OUT / f'{name}{suffix}.webp', quality=88, method=5)

def mask_from_edge(rgb, edge, axis, softness=1.2):
    yy, xx = np.indices(rgb.shape[:2])
    signed = (yy-edge[None,:]) if axis=='below' else (edge[:,None]-xx)
    return np.clip(.5+signed/softness,0,1)

def layer(rgb, mask):
    out = Image.fromarray(rgb)
    out.putalpha(Image.fromarray(np.uint8(mask*255)))
    return out

def mix(base, overlay, alpha):
    return np.uint8(np.round(base*(1-alpha[...,None])+overlay*alpha[...,None]))

def lake(path):
    im = original(path).crop((227,229,1184,1106))
    rgb = np.asarray(im)
    h,w=rgb.shape[:2]
    y,x=np.indices((h,w))
    luminance=rgb@np.array([.3,.57,.13])
    # Detect the skyline on the original pale sky. The short running median
    # discards isolated varnish nicks while retaining the painted branches.
    dark=(luminance<126) & ((rgb[:,:,0].astype(float)-rgb[:,:,1]<10) | (x<w*.34) | (luminance<88))
    search=dark[int(h*.15):int(h*.50)]
    edge=median_filter(np.argmax(search,axis=0)+int(h*.15),size=3)
    edge=gaussian_filter1d(edge.astype(float),.5)
    bank=mask_from_edge(rgb,edge,'below',1.45)
    # Backfill exposed sky from actual upper-sky brushwork, reflected for
    # continuity, then return to the original reflected lake under the bank.
    guide=gaussian_filter1d(minimum_filter1d(edge,size=71),12)
    limit=np.maximum(3,guide.astype(int)-int(.04*h))
    # Clone unobstructed sky well above the roof and treetops. A broad seam
    # falls in cloud brushwork and avoids carrying tree-edge paint into sky.
    travel=np.maximum(0,y-int(.15*h))%(2*limit)
    src=np.minimum(travel,2*limit-travel)
    borrowed=rgb[src,x]
    sky=mix(rgb,borrowed,np.clip((y-guide+.045*h)/(.055*h),0,1))
    # Below the distant bank, use only genuine lake paint for hidden overscan.
    anchor=int(h*.74)
    src=anchor+np.minimum(np.abs(y-anchor),h-anchor-1)
    water=rgb[src,x]
    plate=mix(sky,water,np.clip((y-h*.53)/(h*.18),0,1))
    save('lake-base',Image.fromarray(plate))
    save('lake-bank',layer(rgb,bank))

def night(path):
    # The source has a narrow unpainted edge. Coordinates below are in an
    # 810x682 registration study; keep the same reference for each layer.
    source=original(path)
    im=source.resize((1700,round(1700*source.height/source.width)),Image.Resampling.LANCZOS)
    rgb=np.asarray(im)
    h,w=rgb.shape[:2]; y,x=np.indices((h,w))
    # Continuous x(y) outline, drawn along eave, doorjamb and flowerbox.
    rail=[(223,0),(204,88),(196,160),(188,262),(181,347),(174,418),
          (173,425),(106,427),(106,478),(112,479),(124,482),(140,478),
          (153,481),(164,478),(178,479),(194,480),(210,479),(222,482),
          (239,477),(254,474),(265,472),(281,474),(295,480),(306,489),
          (320,491),(335,497),(350,501),(366,516),(379,529),(392,529),
          (405,542),(410,550),(425,548),(435,546),(445,554),(452,561),
          (462,574),(478,575),(491,584),(505,597),(521,605),(536,610),
          (552,616),(565,619),(575,629),(590,625),(601,635),(613,644),
          (620,650),(635,659),(646,671),(660,682)]
    # For rows shared by several branches, the rightmost flower silhouette
    # bounds the rail and its dark backing.
    from PIL import ImageDraw
    drawing=Image.new('L',(w,h))
    points=[(round(a*w/810),round(b*h/682)) for a,b in rail]
    ImageDraw.Draw(drawing).polygon([(0,0),*points,(0,h)],fill=255)
    matte=np.asarray(drawing.filter(ImageFilter.GaussianBlur(.9)))/255.
    rim=np.max(np.where(np.asarray(drawing)>0,x,0),axis=1)
    # A smooth sampling curve keeps the unseen forest brushwork continuous
    # across jagged flower tips as the railing moves out of view.
    smooth=gaussian_filter1d(maximum_filter1d(rim,size=39).astype(float),15)
    limit=np.minimum(w-2,np.maximum(rim,smooth.astype(int))[:,None]+round(w*.008))
    # Use fixed source patches for the sky and trees, preventing a jagged
    # flower-box outline from imprinting itself onto the borrowed brushwork.
    sky_ref=np.clip((w*.68-x).astype(int),0,w-1)
    sky_clone=rgb[y,sky_ref]
    width=int(w*.19)
    travel=(x+int(w*.04))%(2*width)
    wood_ref=int(w*.78)+np.minimum(travel,2*width-travel)
    wood_clone=rgb[y,wood_ref]
    borrowed=mix(sky_clone,wood_clone,np.clip((y/h-.645)/.055,0,1))
    clean=mix(rgb,borrowed,np.clip((limit+w*.023-x)/(w*.026),0,1))
    # Find woodland edges locally in the sky-independent fjord corridor.
    # A hand traced guide restricts selection to the nearer wooded shoreline.
    guide=[(0,429),(110,432),(165,423),(190,418),(208,416),(240,420),
           (262,415),(282,397),(300,404),(312,388),(322,403),(338,417),
           (356,423),(371,405),(386,425),(418,440),(455,438),(480,432),
           (496,402),(505,423),(526,439),(545,434),(569,436),(589,435),
           (606,407),(614,395),(624,418),(637,406),(655,391),(670,402),
           (687,404),(705,391),(719,384),(736,386),(750,376),(767,375),
           (781,357),(791,352),(809,325)]
    guide=np.interp(np.arange(w)*810/w,*zip(*guide))*h/682
    lum=clean@np.array([.3,.57,.13])
    for_band=(y>=guide-6*h/682)&(y<=guide+17*h/682)&(lum<51)
    hits=for_band.any(axis=0)
    edge=np.where(hits,np.argmax(for_band,axis=0),guide)
    edge=gaussian_filter1d(median_filter(edge,size=3).astype(float),.55)
    canopy=mask_from_edge(clean,edge,'below',1.5)
    # Exposed lower fjord is sampled from the adjacent unoccluded water.
    # Sample the open, unbroken water between two trees, carrying the far
    # ridge into the upper-right margin at its actual local height.
    donor_w=round(w*78/810)
    travel=(x//2)%(2*donor_w)
    sx=round(w*393/810)+np.minimum(travel,2*donor_w-travel)
    ridge=np.interp(np.arange(w)*810/w,[0,175,245,325,430,515,600,700,745,775,810],
                     [370,369,367,371,369,364,369,359,357,341,335])*h/682
    sy=np.round(y-ridge+369*h/682).astype(int)
    water_top=round(406*h/682); band=round(22*h/682)
    travel=(sy-water_top)%(2*band)
    sy=np.where(sy>water_top,water_top+np.minimum(travel,2*band-travel),sy)
    water=rgb[np.clip(sy,0,h-1),sx]
    skywater=mix(clean,water,np.clip((y-edge+9)/12,0,1))
    save('night-base',Image.fromarray(skywater))
    save('night-trees',layer(clean,canopy))
    save('night-rail',layer(rgb,matte))

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('lake_source')
    args.add_argument('night_source')
    inputs=args.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    lake(inputs.lake_source)
    night(inputs.night_source)
