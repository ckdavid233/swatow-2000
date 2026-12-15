"""Set the film's title directly over two freshly rendered camera negatives."""
import argparse
from pathlib import Path

from PIL import Image
from letterpress import GOLD, LIGHT, ROOT, SONG, apply, block, canvas, finish, glyph, rule, seal


def masthead(scale: float, line: str, stamp: str):
    """Compose at four times type size, using optical centres for brush characters."""
    im = canvas(430)
    for ch, (u, v, size, tilt) in zip(
        "汕头小公园",
        [
            (185, 154, 178, -3.3),
            (350, 160, 177, 2.6),
            (504, 172, 184, 2.9),
            (659, 151, 188, -2.6),
            (816, 161, 177, 2.4),
        ],
    ):
        glyph(im, ch, u, v, size, tilt, LIGHT, 0.74)
    seal(im, 938, 168, 54, stamp)
    block(im, line, 538, 294, 37, 6.4, SONG, GOLD, 0.54)
    rule(im, 137, 214, 294, GOLD, 1.8)
    rule(im, 862, 939, 294, GOLD, 1.8)
    return finish(im, scale, 0.102, 1.13, shadow_mid=222, radius=137, shade=102)


def cover(negative, screen="vertical", walk=False):
    image = (negative if walk else apply(negative)).convert("RGBA")
    portrait = screen != "horizontal"
    if portrait:
        # Subject and title stay inside the profile grid, even if displayed at 3:4.
        if screen == "grid":
            left = round(image.height * 0.1375)
            image = image.crop((0, left, image.width, left + image.width * 4 // 3))
        x, y, size = 0.0, (0.667 if screen == "grid" else 0.663), 1.0
    else:
        x, y, size = 0.006, 0.667, 0.423
    line = "檐下听雨　·　第一人称漫游" if walk else "鱼灯亮时　·　二〇〇〇年中秋"
    stamp = "实机" if walk else "转厝"
    label = masthead(size * image.width / 1080, line, stamp)
    image.alpha_composite(label, (round(image.width * x), round(image.height * y)))
    return image.convert("RGB")


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("--portrait", type=Path, required=True)
    arg.add_argument("--landscape", type=Path, required=True)
    arg.add_argument("--dest", type=Path, default=ROOT / "dist/film/covers")
    arg.add_argument("--walk", action="store_true", help="Use ungraded, full-tab gameplay captures")
    args = arg.parse_args()
    args.dest.mkdir(parents=True, exist_ok=True)
    for wide, shape, key in [
        (False, "vertical", "抖音竖封面"),
        (False, "grid", "主页封面"),
        (True, "horizontal", "横封面"),
    ]:
        with Image.open(args.landscape if wide else args.portrait) as src:
            assert src.width * (9 if wide else 16) == src.height * (16 if wide else 9)
            result = cover(src, shape, args.walk)
            name = "檐下听雨·" if args.walk else "鱼灯亮时·"
            path = args.dest / (name + key + ".jpg")
            result.save(path, quality=96, subsampling=0, optimize=True)
            print(path.name, *result.size, flush=True)


if __name__ == "__main__":
    main()
