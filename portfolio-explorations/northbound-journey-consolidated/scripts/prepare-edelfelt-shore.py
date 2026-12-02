"""Re-register the Edelfelt figure master over its original shoreline.

Usage: python scripts/prepare-edelfelt-shore.py /path/to/1231336.jpg [project-root]
"""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageFilter, ImageFont

SOURCE_SIZE = (3543, 2960)
SOURCE_SHA256 = "b023a273595a4607f8f58be0f2de3163fcce5ca9f4ff983d1dd703f910b2bbcf"
STUDY_SIZE = (1200, 1003)
# Source-pixel coordinates. The crop excludes the signed corner and keeps the
# original extraction at its measured offset from prepare-edelfelt.py.
BOX = (5, 377, 3494, 2861)
FIGURE_ORIGIN = (366, 387)
RUNTIME_WIDTH = 1536

# The pebble bank meets the standing boy's feet at the original painted edge.
BANK = [
    (0, 743), (24, 745), (43, 754), (64, 750), (82, 757), (91, 771),
    (106, 768), (117, 780), (133, 792), (138, 802), (133, 812),
    (119, 820), (107, 816), (96, 825), (102, 835), (108, 840),
    (128, 840), (141, 844), (151, 839), (162, 846), (156, 854),
    (141, 866), (156, 873), (143, 886), (146, 897), (169, 904),
    (167, 914), (189, 919), (210, 914), (219, 907), (231, 905),
    (244, 898), (262, 900), (279, 902), (302, 913), (319, 913),
    (326, 924), (347, 929), (351, 920), (362, 915), (380, 916),
    (404, 920), (421, 923), (439, 928), (470, 931), (493, 928),
    (510, 926), (527, 921), (550, 923), (568, 920), (579, 911),
    (602, 905), (628, 909), (647, 917), (652, 923), (669, 920),
    (694, 923), (707, 933), (694, 946), (687, 949), (704, 957),
    (714, 965), (721, 980), (737, 992), (739, 1003), (0, 1003),
]
BOULDER = [
    (876, 889), (883, 874), (891, 860), (900, 853), (901, 841),
    (908, 832), (916, 830), (922, 818), (933, 813), (944, 813),
    (949, 806), (954, 801), (970, 802), (987, 807), (1003, 814),
    (1026, 816), (1047, 822), (1061, 827), (1075, 837), (1093, 846),
    (1111, 854), (1125, 863), (1136, 877), (1139, 889), (1147, 900),
    (1151, 909), (1150, 917), (1142, 925), (1128, 934), (1106, 939),
    (1083, 946), (1059, 951), (1034, 953), (1005, 955),
    (983, 953), (960, 945), (938, 939), (916, 928), (895, 913), (881, 901),
]
SMALL_ROCK = [
    (668, 858), (678, 839), (687, 831), (702, 824), (714, 815),
    (729, 811), (741, 813), (759, 820), (776, 831), (784, 844),
    (787, 858), (782, 871), (767, 881), (739, 885),
    (716, 885), (692, 881), (675, 871),
]
# Soft patches only retain paint where a rock, a foot or the boat actually
# touches the water. Their outer edges feather into the existing lake.
CONTACTS = [
    ([(457, 688), (539, 677), (589, 677), (631, 669), (729, 668),
      (776, 674), (795, 685), (791, 702), (745, 708), (709, 720),
      (662, 716), (625, 722), (578, 721), (540, 710), (497, 709),
      (467, 703)], 232, 10),
    ([(353, 873), (386, 864), (421, 867), (449, 875), (463, 884),
      (417, 892), (378, 894), (354, 883)], 177, 11),
    ([(927, 693), (951, 686), (1007, 687), (1028, 693), (1021, 705),
      (995, 712), (958, 712), (933, 705)], 229, 8),
    ([(663, 864), (728, 865), (792, 865), (812, 879), (793, 898),
      (744, 909), (714, 912), (684, 899), (668, 884)], 196, 16),
    ([(879, 897), (901, 891), (1024, 903), (1128, 900), (1150, 914),
      (1144, 936), (1113, 948), (1076, 961), (1028, 974), (990, 978),
      (952, 975), (926, 961), (892, 941)], 217, 14),
]


def mask_for(size, contours, fill, feather):
    scale_x = SOURCE_SIZE[0] / STUDY_SIZE[0]
    scale_y = SOURCE_SIZE[1] / STUDY_SIZE[1]
    left, top, _, _ = BOX
    mask = Image.new("L", (size[0] * 2, size[1] * 2))
    draw = ImageDraw.Draw(mask)
    for outline in contours:
        draw.polygon(
            [((x * scale_x - left) * 2, (y * scale_y - top) * 2) for x, y in outline],
            fill=fill,
        )
    return mask.resize(size, Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(feather))


def shoreline(source, figures):
    crop = source.crop(BOX)
    bank = mask_for(crop.size, [BANK], 255, 4)
    # Ease the incoming edge as the bank meets open water. The crop's lower
    # edge continues into the offscreen part of the foreground plane.
    edge = Image.linear_gradient("L").rotate(90).resize((156, 1))
    fade = Image.new("L", crop.size, 255)
    fade.paste(edge.resize((edge.width, crop.height)), (0, 0))
    bank = ImageChops.multiply(bank, fade)
    alpha = ImageChops.lighter(bank, mask_for(crop.size, [BOULDER, SMALL_ROCK], 255, 2))
    for outline, opacity, feather in CONTACTS:
        alpha = ImageChops.lighter(alpha, mask_for(crop.size, [outline], opacity, feather))
    crop.putalpha(alpha)
    left, top, _, _ = BOX
    crop.alpha_composite(figures, dest=(FIGURE_ORIGIN[0] - left, FIGURE_ORIGIN[1] - top))
    return crop


def contact_sheet(source, figures, foreground):
    sheet = Image.new("RGB", (1480, 1092), "#eae4d7")
    draw = ImageDraw.Draw(sheet)
    title = ImageFont.load_default(size=28)
    label = ImageFont.load_default(size=17)
    ink = "#2a3a34"
    draw.text((34, 18), "Boys Playing on the Shore · Albert Edelfelt, 1884", fill=ink, font=title)
    draw.text((34, 53), "Ateneum Art Museum / Finnish National Gallery · Photograph Hannu Aaltonen · CC0", fill=ink, font=label)
    source.thumbnail((720, 425), Image.Resampling.LANCZOS)
    figures.thumbnail((560, 405), Image.Resampling.LANCZOS)
    sheet.paste(source, (72, 86))
    sheet.paste(figures, (854, 90), figures)
    draw.text((72, 518), "Original museum photograph", fill=ink, font=label)
    draw.text((854, 518), "Existing figure extraction", fill=ink, font=label)
    foreground = foreground.copy()
    foreground.thumbnail((676, 461), Image.Resampling.LANCZOS)
    for x, background, caption in [
        (34, "#eae4d7", "Foreground on warm ivory"),
        (757, "#233934", "Foreground on deep spruce"),
    ]:
        draw.rectangle((x, 553, x + 689, 1064), fill=background, outline="#adab9c")
        sheet.paste(foreground, (x + (690 - foreground.width) // 2, 562), foreground)
        draw.text((x + 16, 1035), caption, fill=ink if x == 34 else "#eae4d7", font=label)
    return sheet


def main():
    source_file = Path(sys.argv[1])
    root = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parents[1]
    if sha256(source_file.read_bytes()).hexdigest() != SOURCE_SHA256:
        raise SystemExit("Expected the gallery's original 3543 × 2960 photograph 1231336.jpg")
    with Image.open(source_file) as photograph:
        with BytesIO(photograph.info["icc_profile"]) as profile:
            source = ImageCms.profileToProfile(
                photograph,
                ImageCms.ImageCmsProfile(profile),
                ImageCms.createProfile("sRGB"),
                outputMode="RGB",
            )
    with Image.open(root / "artwork/edelfelt/boys.png") as master:
        figures = master.convert("RGBA")
    if figures.size != (2633, 2410):
        raise SystemExit("Expected the registered 2633 × 2410 figure master")
    foreground = shoreline(source, figures)
    runtime = foreground.resize(
        (RUNTIME_WIDTH, round(foreground.height * RUNTIME_WIDTH / foreground.width)),
        Image.Resampling.LANCZOS,
    )
    runtime.save(root / "public/scene/edelfelt-shore.webp", quality=88, method=6)
    contact_sheet(source, figures, foreground).save(root / "captures/edelfelt-layers.jpg", quality=92, optimize=True)


if __name__ == "__main__":
    main()
