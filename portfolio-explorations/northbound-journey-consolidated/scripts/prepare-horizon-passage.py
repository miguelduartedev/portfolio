"""Build the two close foreground plates used only between SwimCity and Rondane."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

out = Path("public/horizon")
coast = Image.open(sys.argv[1]).convert("RGB")
winter = Image.open("artwork/horizon/original.jpg").convert("RGB")
assert coast.size == (7292, 5329)
assert winter.size == (6402, 5638)

def crop(source, box, guide_width):
    return source.crop(tuple(round(value * source.width / guide_width) for value in box))

def save(name, plate, edge, facing):
    # The boundary follows the protrusions and recesses of the source brushwork.
    # Feather only a narrow band. The interior needs to cover the full viewport.
    plate.thumbnail((1440, 1440), Image.Resampling.LANCZOS)
    width, height = plate.size
    rows = np.linspace(0, 1, height)
    columns = np.linspace(0, 1, width)
    boundary = np.interp(rows, *zip(*edge))[:, None]
    distance = columns[None, :] - boundary
    if facing == "right":
        distance = -distance
    alpha = np.clip((distance + .015) / .03, 0, 1)
    plate.putalpha(Image.fromarray((alpha * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(2)))
    plate.save(out / (name + ".webp"), quality=87, method=6)
    plate.thumbnail((640, 640), Image.Resampling.LANCZOS)
    plate.save(out / (name + "-small.webp"), quality=87, method=6)

save("coastal-bank", crop(coast, (637, 444, 900, 656), 900), [
    (0, .28), (.12, .23), (.20, .31), (.28, .13), (.35, .18), (.43, .06),
    (.52, .13), (.60, .09), (.69, .03), (.77, .12), (.86, .04), (1, .06),
], "left")
save("near-woodland", crop(winter, (535, 430, 718, 633), 720), [
    (0, .76), (.15, .81), (.24, .80), (.37, .88), (.52, .84), (.59, .93),
    (.68, .84), (.81, .89), (.90, .77), (1, .76),
], "right")
