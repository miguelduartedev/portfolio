"""Conventional depth mattes for Hans Gude's Norwegian Highlands.
Coordinates refer to a 1000 x 680 study of the original painting.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

root = Path(__file__).resolve().parents[1]
out = root / 'public/scene'
source = Image.open(root / 'source-assets/fells/NG.M.03063.jpg').convert('RGB')
width, height = 1944, 1322
im = source.resize((width,height), Image.Resampling.LANCZOS)
pixels = np.asarray(im).astype(np.float32)
y, x = np.mgrid[0:height,0:width].astype(np.float32)
x *= 1000 / width
y *= 680 / height

def line(points, positions=x):
    points = np.asarray(points)
    return np.interp(positions, points[:,0], points[:,1])

def sample(u,v):
    # Bilinear sampling remains within the museum photograph.
    U = np.clip(u * width/1000, 0, width-1.001)
    V = np.clip(v * height/680, 0, height-1.001)
    a = U.astype(int); b = V.astype(int)
    u1=(U-a)[...,None]; v1=(V-b)[...,None]
    return ((pixels[b,a]*(1-u1)+pixels[b,a+1]*u1)*(1-v1)
            +(pixels[b+1,a]*(1-u1)+pixels[b+1,a+1]*u1)*v1)

def plate(name, rgb, alpha=None):
    image=Image.fromarray(np.uint8(np.clip(rgb,0,255)))
    if alpha is not None:
        image.putalpha(Image.fromarray(np.uint8(np.clip(alpha,0,1)*255)))
    image.save(out/f'fells-{name}.webp',quality=88,method=6)
    mobile=image.copy()
    mobile.thumbnail((1050,1050),Image.Resampling.LANCZOS)
    mobile.save(out/f'fells-{name}-small.webp',quality=83,method=6)

# Reflect a strip of original cloud inside the concealed sky margin.
sky_line=line([(0,264),(35,235),(65,224),(140,255),(250,254),(335,284),(410,273),(485,279),(550,297),(625,324),(700,343),(740,341),(805,282),(865,282),(930,260),(1000,258)])
v=np.where(y<sky_line,y,sky_line-np.abs((np.maximum(y-sky_line,0)+180)%360-180))
plate('sky',sample(x,v))

# Take a wider unobstructed portion of the distant snowy range. Paint from
# behind the foreground rocks was never recorded; the concealed underlap
# repeats a narrow strip from inside the mountains themselves.
u=148+x*.55
v=265+(y-218)*.55
ridge=line([(148,288),(162,282),(179,276),(188,267),(199,269),(212,277),(225,279),(239,278),(257,277),(278,279),(293,288),(315,287),(337,281),(355,281),(380,290),(400,298),(422,297),(438,294),(458,292),(473,292),(490,289),(510,294),(530,300),(553,308),(570,310),(590,333),(609,339),(628,345),(653,359),(686,372),(700,377)],u)
far_floor=line([(148,287),(165,297),(182,317),(204,335),(239,363),(285,386),(320,396),(364,396),(432,399),(490,400),(520,399),(550,393),(578,380),(599,359),(623,369),(650,388),(700,389)],u)
v1=np.minimum(v,far_floor)+np.where(v>far_floor,-np.minimum(v-far_floor,np.maximum(1,far_floor-ridge-3))*.7,0)
far_over = np.maximum(0, v-far_floor)
# Underpaint with a contiguous sample of the distant valley. The original
# source contains real hills throughout this bounded sample.
valley_u = 310 + np.abs(((x*.36 + 120) % 240)-120)
valley_v = 350 + np.abs(((y*.24 + 40) % 80)-40)
mix = np.clip(far_over/23,0,1)[...,None]
far_colour = sample(u,v1)*(1-mix) + sample(valley_u,valley_v)*mix
plate('summits',far_colour,np.clip((v-ridge+1.2)/3,0,1))

slope=line([(0,283),(7,279),(19,273),(24,265),(32,259),(39,245),(45,238),(53,236),(65,238),(81,246),(95,254),(102,260),(111,269),(125,272),(140,285),(156,302),(164,313),(177,320),(190,328),(201,342),(216,358),(228,372),(249,381),(268,393),(291,404),(312,416),(333,421),(359,422),(393,419),(421,422),(449,424),(477,418),(501,421),(526,418),(553,419),(584,432),(619,453),(683,497),(744,555),(811,617),(869,690),(1000,750)])
fore=line([(0,480),(14,479),(21,469),(28,478),(39,479),(50,485),(58,481),(63,476),(73,486),(84,489),(96,492),(106,484),(117,492),(128,500),(141,502),(146,491),(151,500),(161,495),(169,500),(178,498),(188,502),(197,493),(206,501),(215,493),(221,496),(233,494),(246,497),(258,493),(270,491),(280,485),(294,484),(303,480),(315,478),(321,467),(330,464),(343,467),(350,469),(363,463),(374,463),(387,457),(399,455),(408,448),(413,439),(425,436),(429,425),(436,422),(443,424),(444,434),(448,428),(449,419),(454,416),(460,421),(461,426),(476,426),(488,423),(494,425),(507,427),(518,423),(530,416),(539,406),(548,401),(555,393),(567,397),(573,393),(577,383),(585,378),(591,370),(600,365),(609,366),(622,370),(629,378),(635,391),(644,399),(655,400),(660,396),(670,395),(680,397),(688,397),(702,393),(712,392),(724,385),(736,389),(745,384),(747,375),(759,368),(761,359),(766,355),(770,345),(775,341),(779,330),(790,321),(796,317),(802,309),(810,305),(816,302),(829,301),(837,305),(845,300),(855,304),(864,305),(879,309),(889,308),(898,304),(907,300),(915,291),(924,282),(937,280),(946,277),(962,276),(971,275),(982,277),(993,281),(1000,281)])
sv=np.where(y<fore,y,fore-2-np.minimum(np.maximum(y-fore,0),np.maximum(2,fore-slope-2))*.67)
slope_over = np.maximum(0, y-fore)
# Carry the exposed shoulder under the rock using grass and scree sampled
# from the same hillside. Cross-dissolve over 24 source-study pixels.
moor_u = 25+np.abs(((x*.55 + 180) % 360)-180)
moor_v = 360+np.abs(((y*.36 + 78) % 156)-78)
mix = np.clip(slope_over/24,0,1)[...,None]
slope_colour = sample(x,sv)*(1-mix) + sample(moor_u,moor_v)*mix
plate('slope',slope_colour,np.clip((y-slope+.25)/.85,0,1))
plate('rock',pixels,np.clip((y-fore+.1)/.90,0,1))
