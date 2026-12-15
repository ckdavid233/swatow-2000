"""Letter the same view in the two poster aspect ratios."""
import argparse
from pathlib import Path
from PIL import Image
import sys
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "film"))
from lettering import canvas, block, glyph, rule, seal, finish, SONG, LIGHT
from print_stock import apply


def lettering(s):
    c = canvas(336, 980)
    for ch, (x, y, w, twist) in zip(
        "鱼灯亮时", [(195, 149, 178, -4.1), (390, 162, 193, 4.1), (578, 149, 175, 1.2), (758, 158, 168, -5.3)]
    ):
        glyph(c, ch, x, y, w, twist, LIGHT, 1.183)
    seal(c, 873, 155, 51, "中秋")
    for lo, hi in ((206, 291), (689, 774)):
        rule(c, lo, hi, 281, "#f2b86f", 1.72)
    block(c, "汕头小公园", 490, 281, 47, 18, SONG, "#ffdfae", 0.676)
    return finish(c, scale=s, texture=0.092, shadow=1.021)


def foreground(base, vertical):
    # Let the balcony shade the lower baseline, keeping the moon and fish
    # at the same intensity as in the clean negative.
    x, y = (
        np.linspace(0, 1, base.width, dtype="f")[None, :],
        np.linspace(0, 1, base.height, dtype="f")[:, None],
    )
    e = np.clip((y - 0.59) / 0.31, 0, 1)
    weight = e * e * (3 - 2 * e)
    shade = weight * (0.71 + 0 * x if vertical else 0.14 + 0.56 * np.clip((x - 0.24) / 0.53, 0, 1))
    glaze = Image.new("RGBA", base.size, (16, 16, 15, 255))
    mask = Image.fromarray((shade * 255).astype("uint8"))
    return Image.composite(glaze, base, mask)


def print_one(source, out, portrait=True):
    size = (1800, 2400) if portrait else (2560, 1440)
    with Image.open(source) as f:
        if abs(f.width / f.height - size[0] / size[1]) > 0.005:
            raise ValueError("A different poster gate is required")
        base = apply(f.resize(size, Image.Resampling.LANCZOS)).convert("RGBA")
    base = foreground(base, portrait)
    s = 1.866 if portrait else 1.396
    layer = lettering(s)
    if portrait:
        pos = ((size[0] - layer.width) // 2, round(size[1] * 0.695))
    else:
        pos = (size[0] - layer.width - 42, size[1] - layer.height - 77)
    base.alpha_composite(layer, pos)
    out.parent.mkdir(parents=True, exist_ok=True)
    base.convert("RGB").save(out, quality=97, subsampling=0)


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("--portrait", type=int, default=0)
    args.add_argument("--wide", type=int, default=1)
    cli = args.parse_args()
    stock = ROOT / "build" / "tests" / "posters"
    out = ROOT / "dist" / "film"
    for idx, tag, portrait in ((cli.portrait, "竖封面", True), (cli.wide, "横封面", False)):
        print_one(stock / f"{idx:05d}.jpg", out / f"汕头小公园·鱼灯亮时-{tag}.jpg", portrait)
