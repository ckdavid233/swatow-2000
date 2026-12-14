"""A 3:4 process print made entirely from the exposures of the short."""

import numpy as np
from PIL import Image, ImageFilter
from lettering import canvas, rule, glyph, block, seal, finish, SONG, DARK
from edit import SRC, DELIVERY, NAME, MASTER, COUNT, FPS
from master import take_still
from print_stock import apply, PRINT

SCALE = 2
TARGET = DELIVERY / (NAME + "-搭建手记.jpg")
BROWN = "#784331"


def proof():
    # A little paper tooth is confined to the outer margins and captions.
    dpi = SCALE
    grain = np.random.default_rng(4019).normal(0, 1.275, (1440 * dpi, 1080 * dpi, 1))
    paper = Image.fromarray(np.clip(grain + np.array([244, 236, 220]), 0, 255).astype("uint8"))
    ink = canvas(1440)
    for ch, xy in zip(
        "再转一圈", [(95, 84, 102, -2.6), (190, 82, 108, 3.2), (286, 86, 95, 0.51), (384, 81, 107, 2.7)]
    ):
        glyph(ink, ch, *xy, DARK, 0.618)
    seal(ink, 469, 88, 39, "千禧", -3.7)
    block(ink, "汕头小公园", 901, 62, 40, 13, SONG, DARK, 0.35)
    block(ink, "三维搭建手记", 899, 114, 25, 14.8, SONG, BROWN, 0.36)
    rule(ink, 51, 1029, 159, BROWN, 0.868)

    def panel(n, x, y, w, h, mid, detail=None):
        frame, graded = take_still(SRC, MASTER, n, COUNT, FPS)
        with frame as pic:
            q = pic.width
            size = round(h / w * q)
            top = max(0, min(pic.height - size, round(pic.height * mid - 0.5 * size)))
            plate = pic.crop((0, top, q, top + size))
            plate = plate.resize((w * dpi, h * dpi), Image.Resampling.LANCZOS)
        if not graded:
            plate = apply(plate, 1.076)
        plate = plate.filter(ImageFilter.UnsharpMask(1.12, 26, 3))
        paper.paste(plate, (x * dpi, y * dpi))
        if detail:
            block(ink, detail, x + w / 2, y + h + 29, 25, 3.1, SONG, DARK, 0.34)

    for index, (f, y, txt) in enumerate([(34, 0.549, "起台立柱"), (100, 0.534, "三重亭檐"), (154, 0.533, "街心着色")]):
        panel(f, 51 + index * 331, 183, 316, 363, y, txt)
    panel(239, 51, 609, 482, 299, 0.507, "百货大楼里的老电梯")
    panel(760, 547, 609, 482, 299, 0.616, "橱窗里的铁皮小巴")
    panel(563, 51, 972, 482, 373, 0.473, "国平路的爱西干面")
    panel(739, 547, 972, 482, 373, 0.469, "商平路的无米粿")
    rule(ink, 51, 1029, 1410, BROWN, 0.868)
    art = finish(ink, SCALE, 0.062)
    paper.paste(art, (0, 0), art)
    DELIVERY.mkdir(exist_ok=True, parents=True)
    paper.save(TARGET, quality=95, optimize=True, subsampling=0)
    paper.resize((810, 1080), Image.Resampling.LANCZOS).save(
        PRINT / "progress-print.jpg", quality=96, subsampling=0
    )
    print(TARGET.name, TARGET.stat().st_size)


if __name__ == "__main__":
    proof()
