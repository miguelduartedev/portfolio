"""Isolate von Wright's foreground pine and its rooted mound for the near field."""
from pathlib import Path
from io import BytesIO
import numpy as np
from PIL import Image, ImageOps, ImageDraw, ImageFilter, ImageCms
root = Path(__file__).resolve().parents[1]
im = Image.open(root/'source-assets/forest/haminalahti.jpg')
if im.info.get('icc_profile'):
    im = ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(BytesIO(im.info['icc_profile'])),ImageCms.createProfile('sRGB'),outputMode='RGB')
# Work at 2.4 pixels per tracing coordinate to retain small clusters of needles.
im=im.resize((2400,1514),Image.Resampling.LANCZOS)
def polygon(points):
    mask=Image.new('L',im.size)
    ImageDraw.Draw(mask).polygon([(round(x*2.4),round(y*2.4)) for x,y in points],fill=255)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(.58)),dtype=float)/255
trunk=polygon([(190,9),(225,9),(226,34),(239,36),(253,25),(266,17),(270,24),(254,39),(238,51),(233,68),(239,89),(238,111),(243,129),(241,157),(239,172),(242,195),(241,223),(244,245),(245,274),(245,299),(248,328),(246,347),(248,379),(251,411),(253,433),(255,468),(255,491),(259,512),(264,535),(273,544),(282,548),(292,560),(301,564),(313,580),(334,589),(348,605),(367,617),(8,617),(8,484),(34,472),(55,470),(70,479),(84,483),(93,496),(111,501),(124,519),(139,525),(146,518),(158,524),(170,514),(176,512),(182,507),(194,504),(201,494),(207,487),(210,462),(211,436),(213,409),(213,382),(212,354),(212,324),(210,291),(211,264),(210,232),(212,211),(211,185),(216,166),(216,146),(210,137),(206,116),(201,99),(203,75),(197,53),(197,40),(187,33),(173,26),(159,17),(145,14),(146,9)])
crown=polygon([(8,8),(287,8),(300,24),(310,35),(298,49),(282,49),(277,60),(263,63),(258,76),(273,71),(278,85),(267,95),(280,107),(269,121),(254,115),(247,127),(237,132),(235,147),(218,160),(205,166),(198,173),(182,176),(177,184),(183,192),(192,185),(196,197),(181,209),(167,209),(158,218),(159,227),(172,222),(176,233),(163,246),(148,246),(145,250),(165,256),(169,280),(152,283),(141,287),(135,278),(123,280),(118,274),(101,277),(96,263),(81,268),(84,253),(72,259),(68,248),(56,251),(53,239),(41,245),(35,247),(33,235),(21,248),(15,236),(9,239)])
pix=np.array(im,dtype=float)
# Cool bright openings preserve the negative space between painted needle clusters.
luma=pix @ np.array([.28,.52,.2])
# Refine the hand-drawn crown envelope along actual dark needle clusters.
envelope=np.asarray(Image.fromarray(np.uint8(crown*255)).filter(ImageFilter.GaussianBlur(22)),dtype=float)/255
local=np.asarray(Image.fromarray(np.uint8(luma)).filter(ImageFilter.GaussianBlur(9)),dtype=float)
detail=np.clip((local-luma)/80,-.5,.5)
edge=np.clip((envelope + detail*.68 - .48)*10,0,1)
bounds=polygon([(9,9),(327,9),(327,310),(9,310)])
alpha=np.maximum(trunk,edge*np.clip((130-luma)/30,0,1)*bounds)
im.putalpha(Image.fromarray(np.uint8(alpha*255)))
im=ImageOps.mirror(im.crop(im.getchannel('A').getbbox()))
for size, suffix in [(1600,''),(650,'-small')]:
    out=im.copy();out.thumbnail((size,size),Image.Resampling.LANCZOS);out.save(root/f'public/scene/pine-near{suffix}.webp',quality=90,method=4)
print(im.size)
board=Image.new('RGB',(730,510),'#e8e3d4')
for i,color in enumerate(['#f7f4ea','#152824']):
    plate=Image.new('RGB',(359,455),color);x=im.copy();x.thumbnail((352,455))
    plate.paste(x,(359-x.width,455-x.height),x);board.paste(plate,(5+i*363,8))
ImageDraw.Draw(board).text((12,478),'Near pine / exposed silicate rocks and roots / transparent WebP',fill='#27392d')
board.save(root/'docs/near-pine-alpha.jpg',quality=89)
