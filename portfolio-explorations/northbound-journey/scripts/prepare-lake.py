"""Prepare registered 16:10 plates from the collection photograph, preserving original pigments."""
from pathlib import Path
import io
import numpy as np
from PIL import Image, ImageCms, ImageDraw, ImageFilter, ImageOps

root = Path(__file__).resolve().parents[1]
out = root / 'public/scene'
source = Image.open(root/'source-assets/lake/1652612.jpg')
if source.info.get('icc_profile'):
    source = ImageCms.profileToProfile(source, ImageCms.ImageCmsProfile(io.BytesIO(source.info['icc_profile'])), ImageCms.createProfile('sRGB'), outputMode='RGB')
# The reconstruction chart has width 900, origin 93 chart units below the original top.
scale = 2
source = source.resize((900*scale, round(900*scale*source.height/source.width)), Image.Resampling.LANCZOS)
reference = np.array(source.crop((0,93*scale,900*scale,781*scale)))
height,width=reference.shape[:2]
y,x=np.indices((height,width),dtype=float)/scale
def blend(a,b,t):
    return np.uint8(np.clip(a.astype(float)*(1-t[...,None])+b.astype(float)*t[...,None],0,255))
def matte(a):
    return Image.fromarray(np.uint8(np.clip(a,0,1)*255))
def blurred(a,r):
    return np.asarray(matte(a).filter(ImageFilter.GaussianBlur(r*scale)),float)/255
def line(points):
    return np.interp(x[0],*[np.array(v) for v in zip(*points)])
def ramp(t):
    t=np.clip(t,0,1)
    return t*t*(3-2*t)
def mask_island(left,right,profile,floor):
    rgb=reference.astype(float)
    # The trees are neutral dark pigment against blue hills or bright water.
    search=(x>left)&(x<right)&(y>line(profile)-7)&(y<line(profile)+12)
    tree=(rgb[:,:,2]-rgb[:,:,0]<33)&(rgb[:,:,2]<108)&(rgb[:,:,0]<115)
    valid=search&tree
    edge=np.where(valid.any(axis=0),valid.argmax(axis=0)/scale,1000)
    reliable = (edge<900) & (x[0]>left+3) & (x[0]<right-4)
    edge = np.interp(x[0],x[0,reliable],edge[reliable])
    edge = np.median(np.stack([np.roll(edge,k) for k in range(-3,4)]),axis=0)
    neutral = ramp((35-(rgb[:,:,2]-rgb[:,:,0]))/27)*ramp((108-rgb[:,:,2])/46)
    core=ramp((y-edge+1.15)/1.5)*np.maximum(neutral,ramp((y-edge-3)/5))
    flank=ramp((x-left)/10)*ramp((right-x)/8)
    core *= np.maximum(neutral,flank * ramp((y-edge-7)/7))
    foot=line(floor)
    return core*ramp((foot-y)/8)*ramp((x-left)/3)*ramp((right-x)/3)
west=mask_island(180,541,[(180,387),(190,365),(210,345),(255,337),(275,330),(315,331),(348,335),(383,348),(413,355),(451,359),(485,355),(520,372),(535,383),(541,390)],[(180,407),(194,417),(300,431),(432,445),(541,452)])
east=mask_island(683,915,[(683,372),(700,355),(709,343),(739,339),(760,344),(788,342),(827,349),(895,350)],[(683,383),(702,407),(840,422),(914,425)])
def clear_island(canvas,mask,eastern=False):
    # Use the adjacent exposed pigment on this scanline to bridge the occlusion.
    # A dilation provides a clean sampling margin around antialiased brush edges.
    expanded=matte(mask>.03).resize((900,344),Image.Resampling.BOX)
    expanded=expanded.filter(ImageFilter.MaxFilter(19)).resize((width,height),Image.Resampling.BILINEAR)
    footprint=np.asarray(expanded)>18
    opacity=blurred(footprint,3)
    clean=canvas.copy()
    for j in range(height):
        hits=np.flatnonzero(footprint[j])
        if len(hits)==0:continue
        a,b=hits[0],hits[-1]
        sample=np.arange(width)
        t=ramp((sample-a)/max(b-a,1))
        L=canvas[j,np.clip(a-3-(121*(1-np.exp(-1.3*t))).astype(int),2,width-2)]
        R=canvas[j,np.clip(b+3+(83*(1-np.exp(-1.4*(1-t)))).astype(int),2,width-2)]
        fill=L if eastern else blend(L,R,t)
        clean[j]=blend(canvas[j],fill,opacity[j])
    return clean
clean=clear_island(reference,west)
clean=clear_island(clean,east,True)
col=np.arange(width)[None,:]
# Map the painted sky below the actual ridge behind its alpha boundary.
ridgeline=line([(0,335),(75,340),(150,338),(218,334),(288,325),(354,323),(407,330),(455,333),(507,329),(547,324),(597,314),(633,315),(690,319),(760,322),(823,321),(899,321)])
# Extend a short stretch of visible blue headland behind the tree bodies.
# Map the occupied portion of each column between the same painted skyline
# and waterline as its nearest clear donor, keeping sunrise pigments in the sky.
horizon=line([(0,365),(120,368),(300,368),(490,367),(636,365),(900,365)])
donor_x=(573+86*ramp(x[0]/900))*scale
donor_ix=np.clip(donor_x.astype(int),0,width-1)
hy=np.clip((y-ridgeline)/(horizon-ridgeline),0,1)
donor_y=(ridgeline[donor_ix]+3+hy*(horizon[donor_ix]-ridgeline[donor_ix]-5))*scale
donor=reference[np.clip(donor_y.astype(int),0,height-1),donor_ix]
far_patch=blurred(np.maximum(west,east)>.015,3)
clean=blend(clean,donor,far_patch*ramp((horizon+1-y)/3))
# Regularise the contour across portions of the original skyline occluded by
# the forest. The visible surface retains the gallery photograph's own pigment.
ridge_top=np.convolve(np.pad(ridgeline,(11,11),mode='edge'),np.ones(23)/23,mode='valid')
shade=reference.astype(float)
blue=ramp((shade[:,:,2]-shade[:,:,0]-24)/25)*ramp((110-shade[:,:,0])/28)
far_pigment=blend(donor,reference,blue*(1-far_patch))
ridge=ramp((y-ridge_top)/1.5)*ramp((horizon+1-y)/3)
# Extend the sky into the narrow hidden zone by vertical coordinate resampling.
# Below the horizon keep the recovered lake surface.
sky_start=185
mapped_y=sky_start+(y-sky_start)*(ridge_top-15-sky_start)/(horizon-sky_start)
mapped_y=np.where(y<sky_start,y,mapped_y)
base=blend(reference[np.clip((mapped_y*scale).astype(int),0,height-1),col],clean,ramp((y-horizon+1)/3))
rect=(8*scale,68*scale,892*scale,(68*scale)+1105)
def save(name,arr,alpha=None):
    im=Image.fromarray(arr)
    if alpha is not None:im.putalpha(matte(alpha))
    im=im.crop(rect)
    for size,suffix in ((1768,''),(884,'-small')):
        out_image=im if size==im.width else im.resize((size,round(size*im.height/im.width)),Image.Resampling.LANCZOS)
        out_image.save(out/(name+suffix+'.webp'), quality=88, method=6,alpha_quality=95)
    return im
imgs=[save('lake-atmosphere',base),save('lake-ridge',far_pigment,ridge),save('lake-east-island',reference,east),save('lake-west-island',reference,west)]
full=imgs[0].convert('RGBA')
for im in imgs[1:]:full=Image.alpha_composite(full,im)
full.thumbnail((884,553));full.convert('RGB').save(root/'docs/lake-composite.jpg',quality=91)
sheet=Image.new('RGB',(1050,770),'#e8e4d9');d=ImageDraw.Draw(sheet)
for i,(im,label) in enumerate(zip(imgs,['Sky and water underpainting','Far ridge','Eastern island and its reflection','Western island and its reflection'])):
    thumb=im.copy().convert('RGBA')
    if i:thumb=thumb.crop(thumb.getbbox())
    thumb.thumbnail((494,140))
    for j,bg in enumerate(('#242826','#faf7ed')):
        x0=10+j*520;y0=12+i*190
        d.rectangle((x0,y0,x0+509,y0+152),fill=bg)
        sheet.paste(thumb,(x0+(510-thumb.width)//2,y0+(152-thumb.height)//2),thumb)
        d.text((x0,y0+159),label,fill='#21352c')
sheet.save(root/'docs/lake-mask-proof.jpg',quality=90)
