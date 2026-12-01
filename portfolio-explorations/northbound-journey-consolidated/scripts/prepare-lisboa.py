"""Reproduce the Lisbon WebPs and inspection sheet from the three credited JPEGs.

Usage: python scripts/prepare-lisboa.py /path/to/baixa.jpg /path/to/rua.jpg /path/to/escadas.jpg
Requires Pillow and NumPy. Coordinates use the original reproductions' pixels.
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/geography/lisboa'
EVIDENCE = ROOT / 'captures'
MASTERS = ROOT / 'artwork/lisboa/masters'

# Traced against the city skyline, including the river, bell towers and the
# apartment roof at the right. Small pigment irregularities belong to the edge.
HORIZON = [
    (0,275),(19,276),(31,280),(35,277),(35,272),(41,272),(43,264),(48,265),
    (50,253),(55,254),(61,246),(66,248),(68,254),(78,254),(80,257),(85,256),
    (87,254),(90,259),(96,267),(100,268),(103,257),(108,260),(112,257),
    (116,263),(121,259),(125,260),(129,255),(136,253),(142,259),(145,264),
    (150,263),(156,266),(160,264),(163,278),(172,280),(176,283),(182,282),
    (187,289),(194,293),(201,306),(205,301),(207,266),(213,263),(218,265),
    (221,260),(226,260),(229,256),(234,258),(238,267),(246,268),(249,277),
    (258,278),(263,282),(268,283),(271,280),(278,284),(287,283),(291,280),
    (295,289),(306,289),(311,286),(320,288),(327,290),(335,290),(343,292),
    (350,291),(359,294),(368,292),(371,298),(378,298),(384,302),(390,303),
    (394,318),(402,317),(405,298),(412,297),(422,296),(429,291),(435,289),
    (443,296),(451,302),(459,308),(470,315),(474,317),(476,346),(483,343),
    (488,339),(494,339),(497,334),(504,337),(509,331),(515,331),(520,327),
    (528,330),(531,326),(536,330),(540,336),(549,332),(555,335),(562,340),
    (572,341),(578,344),(582,361),(590,364),(598,371),(604,374),(614,381),
    (624,387),(631,384),(638,385),(642,390),(650,383),(656,375),(665,373),
    (674,365),(679,364),(687,367),(693,369),(699,376),(705,378),(711,383),
    (712,353),(716,350),(716,342),(721,340),(723,327),(728,322),(731,311),
    (734,321),(739,324),(742,334),(740,343),(744,347),(748,352),(751,354),
    (755,353),(759,350),(766,353),(769,345),(772,345),(775,352),(779,351),
    (783,353),(789,353),(792,359),(794,407),(799,417),(808,414),(817,418),
    (826,422),(837,427),(846,430),(853,433),(866,439),(874,438),(884,444),
    (895,441),(907,438),(916,433),(922,431),(933,433),(939,422),(943,421),
    (950,424),(951,391),(958,386),(968,386),(977,384),(987,383),(997,380),
    (1007,375),(1015,371),(1031,364),(1048,355),(1063,350),(1065,342),
    (1070,337),(1073,346),(1090,343),(1099,342),(1108,343),(1116,339),(1119,341),
]

COLONNADE = [
    (334,0),(328,8),(322,13),(318,23),(313,29),(308,38),(302,44),(298,57),
    (291,65),(281,84),(276,89),(269,104),(262,116),(257,124),(254,128),
    (249,139),(248,144),(252,146),(256,143),(260,143),(264,139),(263,147),
    (258,151),(259,159),(265,159),(267,151),(274,148),(285,146),(287,153),
    (291,156),(293,164),(289,170),(294,175),(294,183),(298,186),(301,194),
    (300,207),(296,209),(296,215),(300,219),(302,227),(307,230),(306,235),
    (311,238),(312,248),(315,251),(321,252),(323,257),(322,263),(324,267),
    (325,286),(323,301),(324,332),(323,364),(322,389),(324,409),(323,440),
    (323,466),(322,489),(322,513),(323,535),(320,540),(313,542),(310,546),
    (311,551),(319,555),(332,558),(352,558),(369,555),(381,551),(386,547),
    (386,543),(380,539),(382,535),(391,536),(399,539),(406,545),(415,550),
    (421,554),(427,556),(433,563),(431,575),(426,582),(427,587),(433,589),
    (443,587),(446,591),(447,599),(452,603),(461,610),(468,614),(468,618),
    (465,620),(461,631),(460,639),(462,650),(465,658),(470,665),(478,673),
    (495,682),(499,684),(499,0),
]
STAIRS = [
    (110,1028),(113,950),(113,909),(127,891),(129,879),(133,856),(138,835),
    (146,816),(147,799),(151,772),(150,755),(153,733),(151,717),(151,684),
    (152,662),(150,638),(152,611),(151,585),(149,561),(149,530),(152,512),
    (153,490),(153,465),(155,452),(164,451),(173,461),(180,466),(187,469),
    (197,474),(205,480),(213,486),(226,491),(234,493),(240,492),(249,488),
    (264,484),(278,477),(288,473),(300,468),(316,459),(329,453),(338,449),
    (351,443),(362,438),(375,435),(386,430),(387,358),(381,356),(375,356),
    (368,353),(375,346),(381,342),(386,338),(389,334),(389,313),(395,305),
    (397,295),(402,294),(409,298),(424,297),(434,299),(446,299),(448,284),
    (455,282),(454,277),(464,275),(476,274),(491,269),(506,265),(522,262),
    (535,260),(551,255),(558,253),(570,255),(584,257),(600,261),(611,264),
    (614,267),(623,269),(622,274),(619,275),(621,295),(636,296),(644,297),
    (652,300),(665,302),(678,302),(704,306),(704,1028),
]
BALCONY = [
    (0,0),(178,0),(177,16),(181,25),(179,39),(182,45),(184,51),(176,55),
    (178,66),(175,68),(176,83),(177,105),(176,126),(175,138),(182,143),
    (186,149),(178,154),(181,164),(181,177),(182,189),(177,198),(177,216),
    (181,217),(180,227),(176,231),(178,245),(176,255),(172,261),(173,281),
    (171,298),(174,323),(172,349),(167,354),(170,369),(167,401),(168,419),
    (166,440),(163,461),(155,467),(149,470),(142,472),(136,475),(129,477),
    (126,482),(122,493),(116,496),(103,496),(97,500),(86,501),(77,508),
    (68,510),(66,528),(61,541),(47,549),(41,547),(40,541),(35,540),
    (13,550),(0,554),
]


def cutout(image, path, crop=True):
    size = 4
    matte = Image.new('L', (image.width*size, image.height*size))
    ImageDraw.Draw(matte).polygon([(x*size,y*size) for x,y in path],fill=255)
    matte = matte.resize(image.size,Image.Resampling.LANCZOS)
    cut = image.convert('RGBA')
    cut.putalpha(matte)
    return cut.crop(matte.getbbox()) if crop else cut


def webp(name,image,mobile_width):
    image.save(OUT/f'{name}.webp',quality=91,method=6,alpha_quality=100)
    width=min(mobile_width,image.width)
    small=image.resize((width,round(width*image.height/image.width)),Image.Resampling.LANCZOS)
    small.save(OUT/f'{name}-mobile.webp',quality=88,method=6,alpha_quality=100)


def make_sheet(originals, cuts):
    proof=Image.new('RGB',(1400,920),'#eee8d8')
    d=ImageDraw.Draw(proof)
    try:
        body=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',17)
        title=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',27)
    except OSError:
        body=title=ImageFont.load_default()
    def tile(image,x,y,w,h,bg):
        pic=image.convert('RGBA')
        pic.thumbnail((w,h),Image.Resampling.LANCZOS)
        tile=Image.new('RGB',(w,h),bg)
        tile.paste(pic,((w-pic.width)//2,(h-pic.height)//2),pic)
        proof.paste(tile,(x,y))
    d.text((25,15),'Lisboa Velha · Architectural studies',fill='#244039',font=title)
    for i,(name,im) in enumerate(zip(['Baixa · plate 11','Rua de S. Pedro · plate 1','Escadinhas · plate 91'], originals)):
        x=25+i*456
        tile(im,x,62,440,267,'#e1ddcf')
        d.text((x,336),name,font=body,fill='#244039')
    for j,(name,im) in enumerate(cuts):
        x=25+338*j
        for i,bg in enumerate(('#233a37','#f7f1e8')):
            tile(im,x,390+i*225,326,215,bg)
        d.text((x,849),name,font=body,fill='#244039')
    d.text((25,890),'Alfredo Roque Gameiro · Lisboa Velha (1925) · public-domain reproductions via Wikimedia Commons',font=body,fill='#244039')
    proof.save(EVIDENCE/'lisboa-extractions.jpg',quality=91)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    for key in ('baixa','rua','escadas'):
        parser.add_argument(key,type=Path)
    args=parser.parse_args()
    baixa,rua,escadas=[Image.open(path).convert('RGB') for path in (args.baixa,args.rua,args.escadas)]
    assert [im.size for im in (baixa,rua,escadas)]==[(1120,756),(500,712),(705,1029)]
    roofs=cutout(baixa,HORIZON+[(1119,755),(0,755)],False)
    # Copy sky immediately over the skyline into its hidden area. Only a
    # narrow overscan strip of this plate is revealed during natural parallax.
    grid=np.array(baixa)
    ys,xs=np.indices((baixa.height,baixa.width))
    sky_edge=np.interp(xs[0],[x for x,_ in HORIZON],[y for _,y in HORIZON]).astype(int)[None,:]-2
    source_rows=np.where(ys>sky_edge,np.maximum(0,sky_edge-(ys-sky_edge)),ys)
    sky=Image.fromarray(grid[source_rows,xs])
    column=cutout(rua,COLONNADE)
    balcony=cutout(rua,BALCONY)
    stairs=cutout(escadas,STAIRS)
    OUT.mkdir(exist_ok=True,parents=True)
    EVIDENCE.mkdir(exist_ok=True,parents=True)
    MASTERS.mkdir(exist_ok=True,parents=True)
    for name,pic,width in [('panorama',sky,720),('rooftops',roofs,720),('colonnade',column,200),('stairs',stairs,370),('balcony',balcony,145)]:
        if pic.mode == "RGBA":
            pic.save(MASTERS/f"{name}.png", optimize=True)
        webp(name,pic,width)
    make_sheet([baixa,rua,escadas],[('Baixa · skyline',roofs),('Rua · column and awning',column),('Rua · balconies',balcony),('Escadinhas · steps and façades',stairs)])


if __name__=='__main__':
    main()
