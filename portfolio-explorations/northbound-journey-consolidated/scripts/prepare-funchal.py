"""Separate Nasjonalmuseet reproduction NG.M.03396 into registered parallax plates.

Run with Pillow and NumPy:
    python scripts/prepare-funchal.py /path/to/commons-original.jpg
The paths follow the reproduction in a 1200 by 909 coordinate study.
"""

import argparse
import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

from funchal_garden import garden_alpha

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/geography/funchal"
MASTERS = ROOT / "artwork/funchal/masters"
CAPTURES = ROOT / "captures"
SOURCE_HASH = "de710560e0b5f5f38935bb0cbaf20bf268ed91ae0fe3179d75771b8f5719a66b"
CROP = (18, 19, 3983, 3009)
PORTRAIT = (1566, 19, 3061, 3009)
SCALE = 4000 / 1200

RIDGE = [
    (0, 473), (14, 470), (24, 468), (43, 468), (62, 466), (77, 461),
    (102, 458), (124, 452), (147, 443), (170, 436), (193, 434),
    (204, 440), (222, 451), (239, 455), (255, 446), (273, 438),
    (300, 428), (311, 427), (329, 430), (351, 439), (371, 443),
    (383, 444), (404, 435), (432, 429), (447, 429), (469, 438),
    (477, 439), (489, 431), (508, 426), (520, 421), (526, 426),
    (539, 426), (558, 415), (580, 398), (603, 388), (626, 381),
    (653, 371), (673, 362), (692, 350), (704, 351), (715, 350),
    (724, 346), (742, 351), (757, 359), (764, 364), (794, 351),
    (825, 338), (849, 328), (877, 318), (908, 310), (928, 306),
    (951, 296), (984, 280), (1017, 269), (1044, 258), (1068, 251),
    (1090, 240), (1111, 232), (1144, 224), (1168, 220), (1200, 220),
]

VILLAGES = [
    (0, 638), (37, 631), (62, 629), (81, 617), (95, 605), (111, 599),
    (124, 596), (143, 597), (158, 603), (174, 600), (193, 592),
    (207, 582), (223, 573), (235, 578), (248, 584), (259, 581),
    (278, 570), (296, 557), (316, 555), (328, 548), (342, 553),
    (354, 550), (363, 543), (379, 550), (391, 549), (397, 540),
    (412, 533), (429, 537), (440, 536), (457, 529), (473, 526),
    (487, 532), (498, 529), (504, 510), (509, 485), (512, 485),
    (518, 513), (523, 524), (534, 518), (538, 477), (544, 448),
    (549, 455), (553, 488), (554, 526), (569, 526), (577, 498),
    (589, 489), (608, 481), (627, 478), (646, 480), (667, 469),
    (673, 447), (697, 439), (708, 432), (732, 431), (757, 439),
    (765, 444), (771, 437), (774, 413), (778, 405), (782, 442),
    (794, 436), (807, 441), (818, 449), (837, 452), (861, 450),
    (879, 457), (899, 455), (922, 462), (944, 471), (962, 476),
    (991, 478), (1012, 486), (1039, 487), (1060, 492), (1083, 493),
    (1104, 491), (1129, 490), (1150, 491), (1180, 489), (1200, 488),
]

WALL = [
    (493, 909), (497, 856), (498, 844), (505, 842), (520, 841),
    (539, 826), (558, 814), (576, 804), (592, 792), (598, 775), (622, 773),
    (639, 763), (651, 750), (653, 737), (659, 731), (648, 687),
    (647, 679), (657, 674), (687, 675), (696, 682), (688, 706),
    (692, 726), (701, 716), (706, 695), (730, 691), (740, 686),
    (742, 655), (744, 618), (750, 610), (783, 606), (788, 632),
    (789, 656), (801, 654), (823, 654), (849, 657), (873, 657),
    (897, 654), (924, 656), (952, 656), (981, 652), (1006, 652),
    (1006, 624), (1014, 616), (1054, 619), (1058, 653),
    (1200, 653), (1200, 909),
]

AGAVE = [
    (495, 851), (493, 829), (491, 810), (493, 792), (474, 791),
    (466, 799), (456, 802), (470, 792), (483, 781), (488, 771),
    (478, 773), (472, 782), (459, 786), (472, 774), (485, 767),
    (476, 763), (466, 759), (451, 743), (460, 746), (476, 754),
    (497, 758), (493, 740), (489, 716), (499, 734), (505, 749),
    (505, 726), (509, 702), (512, 703), (513, 728), (513, 747),
    (520, 729), (527, 707), (529, 710), (532, 733), (528, 754),
    (537, 745), (548, 738), (556, 739), (550, 744), (541, 753),
    (535, 760), (550, 753), (562, 753), (565, 760), (556, 760),
    (541, 769), (544, 774), (555, 776), (545, 779), (532, 779),
    (527, 787), (519, 800), (523, 788), (517, 783), (516, 813),
    (522, 833), (511, 847),
]

ROSES = [
    (655, 682), (652, 662), (652, 646), (643, 650), (633, 648),
    (625, 642), (627, 635), (635, 636), (641, 646), (650, 638),
    (646, 626), (655, 623), (654, 615), (654, 607), (660, 602),
    (668, 602), (673, 607), (671, 615), (681, 614), (681, 609),
    (690, 616), (692, 627), (700, 634), (702, 644), (694, 648),
    (685, 641), (684, 655), (681, 666), (682, 678),
]

LEFT_BLOOMS = [
    (713, 690), (715, 668), (711, 656), (718, 641), (718, 625),
    (711, 614), (711, 602), (705, 598), (708, 588), (715, 584),
    (716, 570), (721, 563), (727, 565), (725, 555), (733, 548),
    (742, 548), (748, 555), (753, 551), (760, 550), (770, 552),
    (779, 561), (787, 566), (791, 575), (791, 589), (799, 601),
    (799, 610), (792, 607), (793, 623), (780, 619), (773, 626),
    (760, 623), (752, 642), (743, 647), (742, 667), (730, 690),
]

RIGHT_BLOOMS = [
    (1005, 654), (992, 644), (983, 649), (972, 653), (958, 655),
    (954, 650), (963, 644), (975, 646), (981, 637), (990, 634),
    (988, 626), (989, 613), (985, 618), (984, 605), (975, 602),
    (976, 590), (981, 581), (994, 579), (999, 566), (1006, 562),
    (1013, 565), (1019, 558), (1024, 562), (1033, 564), (1035, 571),
    (1047, 570), (1055, 578), (1053, 586), (1061, 594), (1057, 602),
    (1054, 608), (1063, 614), (1058, 620), (1042, 623), (1046, 636),
    (1058, 648), (1056, 658),
]

MUSICIAN = [
    (1052, 656), (1057, 642), (1065, 632), (1075, 632), (1077, 626),
    (1080, 621), (1079, 610), (1084, 606), (1080, 600), (1075, 595),
    (1085, 599), (1093, 604), (1104, 610), (1108, 617), (1105, 625),
    (1108, 633), (1115, 638), (1121, 644), (1130, 647), (1132, 654),
    (1142, 650), (1141, 656), (1134, 663), (1127, 674), (1060, 679),
]


def contour_mask(size, points, fade=0.62):
    matte = Image.new("L", size)
    vertices = [(round(x * SCALE), round(y * SCALE)) for x, y in points]
    ImageDraw.Draw(matte).polygon(vertices, fill=255)
    return matte.filter(ImageFilter.GaussianBlur(fade * SCALE))


def bottom_mask(size, edge):
    return contour_mask(size, edge + [(1200, 909), (0, 909)])


def trace_rows(width, edge):
    x, y = np.array(edge).T
    return np.interp(np.arange(width) / SCALE, x, y).astype(np.float32) * SCALE


def beneath_ridge(original, edge, sky=False):
    """Clone a narrow source-pixel underlap beyond the observed contours."""
    pigment = np.asarray(original)
    width, height = original.size
    rows = np.arange(height, dtype=np.float32)[:, None]
    edge_rows = trace_rows(width, edge)
    # Smooth the sampling trace independently of the visible alpha. A cypress
    # tip changes the cutout silhouette, but must not warp the cloned hillside.
    window = 85 if sky else 181
    local_rows = np.convolve(
        np.pad(edge_rows, window // 2, mode="edge"),
        np.ones(window) / window,
        mode="valid",
    ).astype(np.float32)
    offset = rows - edge_rows
    if sky:
        # Start far enough above the original ridge to remove residual pigment
        # along every crest. Only original, clear sky pixels feed the repair.
        reach = np.clip(offset / SCALE + 26, 0, None)
        source_rows = local_rows - SCALE * (30 + 137 * reach / (reach + 100))
        source_rows = np.minimum(source_rows, edge_rows - 20 * SCALE)
        alpha = np.clip((offset / SCALE + 17) / 9, 0, 1)
    else:
        reach = np.clip((rows - local_rows) / SCALE, 0, None)
        ridge_floor = trace_rows(width, RIDGE) + 10 * SCALE
        source_rows = np.maximum(local_rows - (21 + reach * .43) * SCALE, ridge_floor)
        alpha = np.clip((offset / SCALE + 5) / 9, 0, 1)
    source_rows = np.rint(np.clip(source_rows, 0, height - 1)).astype(np.int32)
    sampled = Image.fromarray(pigment[source_rows, np.arange(width)])
    return Image.composite(sampled, original, Image.fromarray(np.uint8(255 * alpha)))


def clear_garden(original, matte):
    """Repeat an authentic shaded hillside patch beneath the moving terrace."""
    # The patch starts beneath the villa row at the left of the original.
    # Uniformly scale it to preserve the shape of the existing brushwork.
    pasture = original.transform(
        original.size, Image.Transform.AFFINE, (.53, 0, -233 * SCALE, 0, .53, 419 * SCALE),
        Image.Resampling.BICUBIC,
    )
    repair = matte.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(2.4))
    return Image.composite(pasture, original, repair)


def distant_matte(size):
    ground = bottom_mask(size, RIDGE)
    width, height = size
    depth = np.arange(height, dtype=np.float32)[:, None] - trace_rows(width, VILLAGES)
    fade = np.clip((115 * SCALE - depth) / (20 * SCALE), 0, 1)
    return ImageChops.multiply(ground, Image.fromarray(np.uint8(fade * 255)))


def apply_alpha(canvas, matte):
    # Zero unneeded hidden pixels so lossless editing masters stay small.
    canvas = Image.composite(canvas, Image.new("RGB", canvas.size), matte.point(lambda a: 255 if a else 0))
    result = canvas.convert("RGBA")
    result.putalpha(matte)
    return result


def foreground_planes(original):
    garden = garden_alpha(original.size, SCALE)
    # Keep the existing hillside underlap and extend it only behind recovered edges.
    repair = ImageChops.lighter(garden, contour_mask(original.size, WALL))
    for outline in [AGAVE, ROSES, LEFT_BLOOMS, RIGHT_BLOOMS, MUSICIAN]:
        repair = ImageChops.lighter(repair, contour_mask(original.size, outline, 0.48))
    middle = clear_garden(original, repair)
    return {
        "villas": apply_alpha(middle, bottom_mask(original.size, VILLAGES)),
        "garden": apply_alpha(original, garden),
    }


def make_study(original):
    distant = beneath_ridge(original, VILLAGES)
    sky = beneath_ridge(original, RIDGE, sky=True)
    return {
        "sky": sky,
        "hills": apply_alpha(distant, distant_matte(original.size)),
        **foreground_planes(original),
        "still": original,
    }


def save_runtime(planes):
    desktop_specs = {"sky": (2450, 79), "hills": (2400, 82), "villas": (2450, 82), "garden": (2800, 83), "still": (2550, 84)}
    for name, image in planes.items():
        desktop = image.crop(CROP)
        desktop_width, desktop_quality = desktop_specs[name]
        for suffix, crop, width, quality in [("", CROP, desktop_width, desktop_quality), ("-mobile", PORTRAIT, 780, 81)]:
            region = image.crop(crop)
            height = round(width * region.height / region.width)
            region.resize((width, height), Image.Resampling.LANCZOS).save(
                OUT / f"{name}{suffix}.webp", quality=quality, method=5,
            )
        if desktop.mode == "RGBA":
            desktop.save(MASTERS / f"{name}.png", optimize=True)


def save_sheet(planes):
    charcoal, paper, ink = "#263834", "#efe8d8", "#253c32"
    sheet = Image.new("RGB", (1480, 1260), paper)
    draw = ImageDraw.Draw(sheet)
    title = ImageFont.load_default(size=30)
    text = ImageFont.load_default(size=16)
    draw.text((20, 17), "View of Funchal, Madeira", ink, font=title)
    draw.text((20, 56), "Johan Fredrik Eckersberg · 1854 · Børre Høstland / Nasjonalmuseet · CC BY 4.0", ink, font=text)

    def paste(image, col, row, background, label):
        x, y = 20 + 485 * col, 93 + 385 * row
        thumbnail = image.crop(CROP)
        thumbnail.thumbnail((470, 354), Image.Resampling.LANCZOS)
        panel = Image.new("RGB", (470, 354), background)
        panel.paste(thumbnail, (0, 0), thumbnail.getchannel("A") if thumbnail.mode == "RGBA" else None)
        sheet.paste(panel, (x, y))
        draw.text((x, y + 360), label, ink, font=text)

    assembled = planes["sky"].convert("RGBA")
    for name in ["hills", "villas", "garden"]:
        assembled.alpha_composite(planes[name])
    paste(planes["still"], 0, 0, charcoal, "Source photograph")
    paste(planes["sky"], 1, 0, charcoal, "Atmosphere and hidden underlap")
    paste(assembled, 2, 0, charcoal, "Registered composite")
    for col, (name, label) in enumerate(
        [("hills", "Distant ridges"), ("villas", "Villas and olive gardens"), ("garden", "Balustrade and potted plants")]
    ):
        paste(planes[name], col, 1, paper, label)
        paste(planes[name], col, 2, charcoal, label)
    sheet.save(CAPTURES / "funchal-layers.jpg", quality=90, optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--foreground-only", action="store_true",
                        help="Refresh the garden cutout and the hillside directly beneath it.")
    args = parser.parse_args()
    digest = hashlib.sha256(args.source.read_bytes()).hexdigest()
    if digest != SOURCE_HASH:
        parser.error("Use the original 4000 × 3030 Wikimedia Commons reproduction.")
    for directory in [OUT, MASTERS, CAPTURES]:
        directory.mkdir(parents=True, exist_ok=True)
    portrait = Image.open(args.source).convert("RGB")
    if args.foreground_only:
        save_runtime(foreground_planes(portrait))
        return
    planes = make_study(portrait)
    save_runtime(planes)
    save_sheet(planes)


if __name__ == "__main__":
    main()
