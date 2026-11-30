"""Separate painted pines and granite with row-sampled chroma mattes and hand outlines."""
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageCms, ImageFilter, ImageFont

root = Path(__file__).resolve().parents[1]
src = Image.open(root/'source-assets/forest/240342.jpg')
src = ImageCms.profileToProfile(src, ImageCms.ImageCmsProfile(BytesIO(src.info['icc_profile'])), ImageCms.createProfile('sRGB'),outputMode='RGB')
rgb = np.array(src,dtype=float)
h,w=rgb.shape[:2]
y,x=np.mgrid[0:h,0:w]*945/w
scale=w/945
def outline(points,blur=.65):
    im=Image.new('L',(w,h));ImageDraw.Draw(im).polygon([(round(a*scale),round(b*scale)) for a,b in points],fill=255)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(blur)))/255.
def ramp(a,b,v):return np.clip((v-a)/(b-a),0,1)
def tree_matte(cols, path, warm):
    sample=rgb[:,int(cols[0]*scale):int(cols[1]*scale)]
    background=np.median(sample,axis=1)[:,None,:]
    chroma=(rgb[:,:,0]-rgb[:,:,2])-(background[:,:,0]-background[:,:,2])
    dark=(background-rgb) @ np.array([.27,.55,.18])
    score=np.maximum(dark, chroma*warm)
    return ramp(18,53,score)*outline(path),background
west,bg=tree_matte((550,580),[(350,0),(409,0),(429,46),(430,65),(405,60),(405,78),(456,96),(450,115),(416,109),(403,113),(414,132),(437,149),(453,156),(458,176),(479,186),(503,210),(486,245),(464,255),(480,276),(495,295),(511,301),(512,320),(535,337),(531,383),(552,436),(551,454),(529,457),(503,440),(517,470),(498,484),(481,458),(462,434),(462,418),(452,416),(459,433),(447,449),(436,455),(436,439),(424,441),(411,458),(412,490),(395,487),(367,472),(364,446),(359,427),(358,417),(341,414),(318,407),(297,395),(282,387),(273,377),(255,375),(250,363),(231,360),(222,352),(214,349),(212,338),(204,335),(198,322),(190,320),(187,308),(183,305),(179,295),(177,276),(180,252),(196,234),(192,218),(216,202),(212,193),(225,177),(232,146),(245,126),(267,118),(292,120),(306,131),(327,133),(345,110),(321,112),(301,125),(296,109),(278,112),(277,104),(264,92),(261,78),(256,60),(270,47),(295,36),(335,22),(353,19)],1.1)
east,ebg=tree_matte((632,652),[(717,270),(729,273),(738,289),(749,297),(750,311),(739,320),(755,325),(760,339),(754,347),(776,367),(779,389),(787,410),(765,409),(755,400),(743,407),(770,419),(770,440),(749,436),(740,451),(754,460),(742,473),(738,486),(750,485),(756,501),(741,507),(744,524),(755,536),(743,548),(731,541),(730,606),(718,606),(718,545),(696,534),(701,515),(675,523),(671,502),(687,478),(696,469),(674,457),(666,438),(668,419),(686,407),(660,409),(651,387),(660,373),(678,368),(673,354),(686,354),(678,337),(687,335),(687,319),(699,317),(689,304),(697,298),(711,302),(707,287),(714,286)],.7)
# Where foliage and rocks meet, manually follow the visible painted trunk.
east*=1-ramp(437,458,y)
east=np.maximum(east,outline([(722,422),(727,423),(728,468),(728,487),(725,508),(726,530),(723,548),(725,579),(729,605),(721,605),(717,575),(718,543),(720,519),(720,494),(722,475)]))
granite=outline([(0,415),(23,416),(42,416),(58,421),(76,428),(95,425),(118,421),(137,421),(155,429),(173,432),(196,428),(213,422),(231,418),(248,418),(264,422),(282,425),(302,434),(323,446),(345,454),(356,464),(376,481),(394,490),(415,501),(439,513),(458,520),(473,536),(488,546),(505,563),(529,573),(542,593),(553,607),(0,607)])
cuts={}
def save(name,alpha,bg=None):
    col=rgb.copy()
    if bg is not None:
        a=np.maximum(alpha[:,:,None],.38)
        col=np.clip((col-(1-a)*bg)/a,0,255)
    im=Image.fromarray(np.uint8(col)); im.putalpha(Image.fromarray(np.uint8(alpha*255)))
    im=im.crop(im.getchannel('A').getbbox())
    cuts[name]=im
    for size,small in [(2048,''),(570,'-small')]:
        out=im.copy();out.thumbnail((size,size),Image.Resampling.LANCZOS);out.save(root/f'public/scene/{name}{small}.webp',quality=91,method=6)
    print(name,im.size)
# Preserve airy lower boughs where the painter's woodland and foreground rock overlap.
# A local pigment contrast matte follows brushwork around the hand-defined silhouette.
density=np.asarray(Image.fromarray(np.uint8(west*255)).filter(ImageFilter.GaussianBlur(7)),dtype=float)/255
grey=rgb @ np.array([.26,.54,.20])
average=np.asarray(Image.fromarray(np.uint8(grey)).filter(ImageFilter.GaussianBlur(8)),dtype=float)
edge=np.clip((density + np.clip((average-grey)/70,-.4,.4)*.9 - .5)*10,0,1)
refine=ramp(285,345,y)*(1-ramp(335,369,x))
west=west*(1-refine)+edge*refine
save('pine-west',west,bg);save('pine-east',east,ebg);save('granite',granite)
board=Image.new('RGB',(1110,666),'#ede8d8');d=ImageDraw.Draw(board)
for n,(name,im) in enumerate(cuts.items()):
    for j,colour in enumerate(['#f3efdf','#142724']):
        tile=Image.new('RGB',(360,298),colour);detail=im.copy();detail.thumbnail((345,287));tile.paste(detail,((360-detail.width)//2,298-detail.height),detail);board.paste(tile,(5+n*370,20+j*303))
    d.text((8+n*370,635),name,fill='#142724')
board.save(root/'docs/forest-alpha.jpg',quality=88)
