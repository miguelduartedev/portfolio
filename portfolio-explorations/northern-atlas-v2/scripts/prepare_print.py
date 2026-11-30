"""Reproduce the two printed image layers from the scans listed in docs/print.md.

Supply the Mitchell map and BHL plate JPEGs as positional arguments.
"""
import argparse
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/print'
EVIDENCE = ROOT / 'evidence'


def source(path, sha256):
    if hashlib.sha256(path.read_bytes()).hexdigest() != sha256:
        raise ValueError(f'Unexpected edition: {path}')
    return Image.open(path).convert('RGB')


def masked(poly, source_size, trace_size):
    mask = Image.new('L', source_size)
    sx, sy = source_size[0] / trace_size[0], source_size[1] / trace_size[1]
    ImageDraw.Draw(mask).polygon([(round(x*sx), round(y*sy)) for x,y in poly], fill=255)
    return mask


def print_map(scan):
    # Points on a 556 x 680 inspection proof. Broad washes are feathered;
    # all fine coastlines, letters, relief and boundary marks come from the original ink.
    sea_shapes = [
        [(0,0),(409,0),(390,74),(336,85),(294,100),(272,112),(247,136),
         (224,149),(215,176),(208,183),(207,195),(196,214),(186,242),
         (169,257),(151,276),(140,296),(122,314),(104,328),(84,351),
         (75,370),(65,389),(65,428),(73,457),(88,477),(107,477),
         (121,475),(137,459),(145,464),(141,485),(134,514),(141,526),
         (122,533),(106,524),(0,515)],
        [(237,622),(248,557),(238,536),(230,513),(240,504),(247,495),
         (264,479),(273,454),(272,432),(270,412),(275,383),(284,357),
         (301,329),(299,298),(319,289),(330,258),(345,250),(357,243),
         (366,245),(367,260),(357,278),(348,294),(339,318),(331,341),
         (332,368),(329,388),(328,413),(340,424),(361,431),(381,428),
         (402,422),(426,421),(438,415),(454,414),(466,429),(414,449),
         (368,449),(354,478),(337,512),(325,533),(322,568),(326,610)]
    ]
    wash = Image.new('L', scan.size)
    for polygon in sea_shapes:
        wash.paste(255,mask=masked(polygon,scan.size,(556,680)))
    wash = np.asarray(wash.filter(ImageFilter.GaussianBlur(12)), dtype=np.float32)[...,None]/255
    rgb=np.asarray(scan,dtype=np.float32)/255
    gray=rgb @ np.array([.30,.55,.15],dtype=np.float32)
    # Separate printing density from broad colour washes, retaining weak hachures.
    base=np.asarray(Image.fromarray(np.uint8(gray*255)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(5)),dtype=np.float32)/255
    density=np.clip((base-gray)*1.78 + (0.92-base)*.32,0,.92)[...,None]
    chroma = np.clip(np.maximum(rgb[:,:,0]-rgb[:,:,1],rgb[:,:,1]-rgb[:,:,2])-.035,0,.32)[...,None]
    land=np.array([239,236,215])-chroma*np.array([110,62,70])
    paper=land*(1-wash)+np.array([183,204,199])*wash
    restored=paper*(1-density)+np.array([44,68,64])*density
    master=Image.fromarray(np.uint8(np.clip(restored,0,255)))
    def crop(box):
        return master.crop(tuple(round(a*(scan.width/556 if i%2==0 else scan.height/680)) for i,a in enumerate(box)))
    desktop=crop((54,184,451,432))
    mobile=crop((221,179,379,521))
    desktop.save(OUT/'atlas.webp',quality=92,method=6)
    mobile.save(OUT/'atlas-mobile.webp',quality=89,method=6)
    return desktop,mobile


def pine(scan):
    border=[(56,585),(55,560),(91,530),(104,498),(104,460),(94,432),(87,397),
            (99,368),(106,352),(117,357),(119,341),(126,329),(132,322),
            (142,322),(152,306),(162,303),(167,284),(179,276),(187,261),
            (201,256),(202,236),(216,229),(220,199),(225,180),(229,151),
            (244,156),(248,130),(258,100),(275,105),(277,94),(295,113),
            (308,105),(325,111),(350,79),(364,49),(382,46),(380,75),(368,113),
            (388,116),(402,121),(405,138),(416,153),(421,170),(430,180),
            (433,198),(435,214),(423,236),(438,249),(435,273),(447,298),
            (450,328),(465,345),(466,376),(465,403),(461,419),(441,434),
            (421,454),(403,472),(376,490),(361,526),(352,561),(343,586),
            (310,592),(287,605),(271,616),(235,616),(204,600),(165,586),
            (127,569),(106,562),(81,585)]
    # Underlying tracing was inspected at 524 x 680; scale it to the original.
    roi=np.asarray(masked(border,scan.size,(524,680)),dtype=np.float32)/255
    arr=np.asarray(scan,dtype=np.float32)
    # Red channel discriminates warm printed paper from the green needles.
    # A softly varying paper estimate accounts for binding and exposure differences.
    small=scan.getchannel('R').resize((260,338)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(6))
    paper=np.asarray(small.resize(scan.size,Image.Resampling.BICUBIC),dtype=np.float32)
    alpha=np.clip((paper-arr[:,:,0]-13)/96,0,1)*roi
    # Keep only the connected shoot: exclude nearby numerals and floating diagrams.
    components,_=ndimage.label(alpha>.1)
    sizes=np.bincount(components.ravel()); sizes[0]=0
    connected=ndimage.binary_dilation(components==np.argmax(sizes),iterations=2)
    alpha*=connected
    # Highlights on the solid cones belong to the hand colouring. Enclose
    # their interiors while keeping the open spaces between the needles.
    for cone in [
        [(146,505),(162,474),(193,452),(217,449),(238,454),(248,468),(247,493),
         (231,511),(218,524),(189,546),(166,545),(164,531),(152,531)],
        [(268,226),(278,216),(291,215),(300,219),(301,240),(292,260),
         (279,266),(269,258)],
        [(316,225),(326,219),(344,214),(360,218),(359,232),(347,253),
         (331,261),(318,257)],
        [(384,331),(394,312),(408,296),(418,297),(422,308),(413,331),
         (408,352),(395,378),(384,383),(375,374),(376,352)]
    ]:
        local=np.asarray(masked(cone,scan.size,(524,680)),dtype=np.float32)/255
        closed=ndimage.binary_fill_holes((alpha>.23) | (local==0)) & (local>0)
        alpha=np.maximum(alpha, closed.astype(np.float32)*.92)
    # Remove warm matte from edges before conventional olive-ink toning.
    value=np.clip((arr[:,:,0]*.24+arr[:,:,1]*.62+arr[:,:,2]*.14)/204,0,1)
    ink=np.stack([37+value*80,48+value*82,37+value*57],axis=-1)
    # Cones retain a copper/umber component from the source chroma.
    umber=np.clip((arr[:,:,0]-arr[:,:,1])/70,0,1)
    ink[:,:,0]+=umber*26
    rgba=Image.fromarray(np.uint8(np.dstack((ink,alpha*255))))
    rgba=rgba.crop(rgba.getchannel('A').getbbox())
    rgba.thumbnail((1040,1330),Image.Resampling.LANCZOS)
    rgba.save(OUT/'pine-study.webp',quality=92,method=6)
    return rgba


def proof(scan, botanical, desktop, mobile, cut):
    paper='#f3f0e5'; ink='#29463c'
    proof=Image.new('RGB',(1400,780),paper)
    d=ImageDraw.Draw(proof)
    def select_font(candidates,size):
        for candidate in candidates:
            try:
                return ImageFont.truetype(candidate,size)
            except OSError:
                continue
        return ImageFont.load_default()
    font=select_font(['/System/Library/Fonts/Helvetica.ttc','DejaVuSans.ttf'],18)
    title=select_font(['/System/Library/Fonts/Times.ttc','DejaVuSerif.ttf'],36)
    def fit(img,box,back):
        tile=Image.new('RGBA',(box[2],box[3]),back)
        img=ImageOps.contain(img,(box[2]-16,box[3]-16)).convert('RGBA')
        tile.alpha_composite(img,((tile.width-img.width)//2,(tile.height-img.height)//2))
        proof.paste(tile.convert('RGB'),(box[0],box[1]))
    d.text((24,16),'The printed atlas and the Scots pine',font=title,fill=ink)
    d.text((24,67),'Source sheets, edited cartographic fields and matte inspection',font=font,fill=ink)
    for img,x,w,text in [(scan,24,239,'Mitchell · 1850'),(desktop,280,589,'Restored desktop field'),(mobile,886,170,'Portrait field'),(botanical,1076,295,'Köhler · pl. VII')]:
        fit(img,(x,111,w,290),'#dfdfd1');d.text((x,411),text,font=font,fill=ink)
    for bg,x,text in [('#f7f5e9',24,'Ivory paper'),('#233b32',479,'Spruce ink'),('#99b2b1',934,'Faded water')]:
        fit(cut,(x,465,438,261),bg); d.text((x,735),text,font=font,fill=ink)
    proof.save(EVIDENCE/'print-sources.jpg',quality=90,optimize=True)


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('map',type=Path); args.add_argument('pine',type=Path)
    opt=args.parse_args()
    map_scan=source(opt.map,'3838670c8d1a416931449a9eb27a8d2266debcaa190487f09c18031a03a1e78d')
    pine_scan=source(opt.pine,'e746eef4a0863b352f2de55c2499f604354b72ffb93306ab2dfba28642e1425f')
    OUT.mkdir(parents=True,exist_ok=True); EVIDENCE.mkdir(parents=True,exist_ok=True)
    desktop,mobile=print_map(map_scan)
    cut=pine(pine_scan)
    proof(map_scan,pine_scan,desktop,mobile,cut)

    cut.resize((415,573),Image.Resampling.LANCZOS).save(OUT/'pine-study-mobile.webp',quality=84,method=6)
