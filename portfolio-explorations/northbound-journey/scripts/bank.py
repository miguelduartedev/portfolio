"""Cut the wooded shoreline at its painted boundary; input is an sRGB reproduction."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import sys
root=Path(__file__).resolve().parents[1]
im=Image.open(sys.argv[1]).convert('RGB')
edge=[(0,55),(46,49),(86,56),(105,40),(143,35),(181,34),(240,35),(256,49),(279,50),(306,56),(331,68),(348,72),(367,80),(380,80),(405,88),(431,99),(453,105),(473,110),(494,114),(526,116),(542,129),(530,136),(552,143),(576,153),(608,157),(635,169),(655,175),(686,185),(696,201),(720,213),(747,215),(753,204),(757,204),(763,215),(777,214),(781,205),(787,215),(812,218),(825,202),(813,193),(782,188),(753,185),(747,179),(755,177),(782,178),(808,184),(838,182),(861,182),(882,186),(909,198),(937,202),(966,213),(999,222)]
mask=Image.new('L',im.size)
pts=[(round(x*im.width/1000),round(y*im.height/300)) for x,y in edge]
ImageDraw.Draw(mask).polygon(pts+[(im.width,im.height),(0,im.height)],fill=255)
im=ImageEnhance.Color(im).enhance(.68)
im.putalpha(mask.filter(ImageFilter.GaussianBlur(.65)))
for width,tag in [(1600,''),(850,'-small')]:
 im.resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS).save(root/('public/scene/wooded-bank'+tag+'.webp'),quality=86)
