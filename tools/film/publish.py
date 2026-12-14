"""Print the cover and assemble the three files for a vertical post."""

import argparse
from zipfile import ZipFile, ZIP_STORED
import json
import os
from PIL import Image, ImageFilter
from edit import NAME, REEL, DELIVERY, SRC, MASTER, COUNT, FPS
from master import take_still
from lettering import canvas, block, glyph, seal, rule, finish, LIGHT, DARK, SONG
from print_stock import apply, PRINT

COVER = DELIVERY / (NAME + "-封面.jpg")
WORDS = DELIVERY / (NAME + "-发布文案.txt")
ZIP = DELIVERY / (NAME + "-抖音发布包.zip")

POST = """《再转一圈》 · 汕头小公园
HTML + WebGPU 三维街景逐帧拍摄。故事和部分陈设为创作。
"""


def typography(colour, variant, scale):
    art = canvas(486)
    letters = [
        (
            "汕头小公园",
            [
                (177, 291, 182, -3.8),
                (334, 296, 173, 2.3),
                (494, 312, 197, 1.6),
                (657, 291, 195, -3.3),
                (829, 288, 172, 2.4),
            ],
            "再转一圈",
        ),
        (
            "再转一圈",
            [(217, 296, 196, -3.84), (408, 291, 213, 2.42), (604, 301, 184, 1.08), (801, 291, 211, 3.59)],
            "汕头小公园",
        ),
    ]
    main, layout, label = letters[variant]
    for ch, (x, y, size, r) in zip(main, layout):
        glyph(art, ch, x, y, size, r, colour, 0.88)
    seal(art, 954, 292, 57)
    pad = 186 if variant == 1 else 151
    # Use the same seal, tracking and colour as the opening and closing titles.
    block(art, label, 537, 148, 47, 17, SONG, colour, 0.58)
    rule(art, 537 - pad - 79, 537 - pad, 148, colour, 1.18)
    rule(art, 537 + pad, 537 + pad + 79, 148, colour, 1.18)
    return finish(art, scale, 0.095, 0.62 if colour == LIGHT else 0)


def shot(n, scale=2):
    img, graded = take_still(SRC, MASTER, n, COUNT, FPS)
    if scale != 2:
        img = img.resize((1080 * scale, 1920 * scale), Image.Resampling.LANCZOS)
    colour = img if graded else apply(img, 1.12)
    colour = colour.filter(ImageFilter.UnsharpMask(radius=0.84 * scale, percent=28, threshold=3))
    return colour


def cover(n=886, variant=0, scale=2):
    picture = shot(n, scale)
    art = typography(LIGHT if n > 822 else DARK, variant, scale)
    picture.paste(art, (0, (39 if n > 822 else 18) * scale), art)
    return picture


def compare():
    sheet = Image.new("RGB", (356 * 4, 632))
    for i, (f, v) in enumerate([(868, 0), (886, 0), (898, 0), (882, 1)]):
        sheet.paste(cover(f, v, 1).resize((353, 628), Image.Resampling.LANCZOS), (356 * i, 0))
    sheet.save(PRINT / "covers.jpg", quality=96, subsampling=0)


def prepare():
    DELIVERY.mkdir(exist_ok=True, parents=True)
    cover().save(COVER, quality=95, optimize=True, subsampling=0)
    WORDS.write_text(POST, encoding="utf-8-sig")
    with Image.open(COVER) as pic:
        assert pic.size == (2160, 3840)
        pic.verify()
    print(COVER.name, COVER.stat().st_size, WORDS.name)


def package():
    report = PRINT / "reel-report.json"
    if not report.exists() or report.stat().st_mtime < REEL.stat().st_mtime:
        raise RuntimeError("Check the release with tools/film/qc.py before packaging")
    if len(json.loads(report.read_text(encoding="utf8"))["luma"]) != 900:
        raise RuntimeError("Bad frame count")
    files = (REEL, COVER, WORDS)
    tmp = ZIP.with_suffix(".tmp.zip")
    with ZipFile(tmp, "w", ZIP_STORED) as z:
        for file in files:
            z.write(file, file.name)
    with ZipFile(tmp) as z:
        assert z.namelist() == [p.name for p in files]
        assert z.testzip() is None
    os.replace(tmp, ZIP)
    print(ZIP.name, ZIP.stat().st_size)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["compare", "art", "all"], default="all", nargs="?")
    args = parser.parse_args()
    if args.mode == "compare":
        compare()
    else:
        prepare()
        if args.mode == "all":
            package()
