"""Contact print from actual exposed frames, no concept images."""
import argparse
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "film"))
from lettering import FONTS, SONG, KAI
from print_stock import apply

OUT = ROOT / "build" / "print" / "panorama"
OUT.mkdir(parents=True, exist_ok=True)
SRC = ROOT / "build" / "tests" / "wide-4k"


def font(face, size):
    return ImageFont.truetype(str(FONTS / (face + ".ttf")), size)


def frame(n, w):
    with Image.open(SRC / f"{n:05d}.jpg") as im:
        im.draft("RGB", (w, w * 9 // 16))
        return apply(im.resize((w, w * 9 // 16), Image.Resampling.LANCZOS))


def contacts(which, heading, captions, w=1056, timed=True):
    paper = "#161b1c"
    warm = "#ffeacd"
    accent = "#db925e"
    quiet = "#b5bab1"
    h = w * 9 // 16
    margin = 36
    gutter = 18
    W = 2 * margin + 2 * w + gutter
    H = margin + 2 * (h + 82) + 101
    img = Image.new("RGB", (W, H), paper)
    draw = ImageDraw.Draw(img)
    draw.text((margin, 52), "汕头小公园", warm, font(SONG, 40), anchor="lm")
    draw.line((margin + 235, 38, margin + 235, 68), fill=accent, width=2)
    draw.text((margin + 266, 52), heading, warm, font(KAI, 33), anchor="lm")
    draw.text((W - margin, 55), "《鱼灯亮时》    画面选辑", quiet, font(SONG, 25), anchor="rm")
    for j, (n, cue) in enumerate(captions):
        x, y = margin + (j % 2) * (w + gutter), 101 + (j // 2) * (h + 82)
        img.paste(frame(n, w), (x, y))
        draw.text((x + 1, y + h + 33), f"0{j+1}", accent, font("georgia", 28), anchor="lm")
        draw.line((x + 54, y + h + 35, x + 92, y + h + 35), fill=accent, width=2)
        draw.text((x + 111, y + h + 34), cue, warm, font(SONG, 27), anchor="lm")
        draw.text(
            (x + w - 5, y + h + 34),
            f"{n//60:02d}″ {n%60:02d}" if timed else "试镜",
            quiet,
            font("georgia", 24),
            anchor="rm",
        )
    img.save(OUT / (which + ".jpg"), quality=95, subsampling=0)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--source", type=Path, default=SRC)
    SRC = cli.parse_args().source.resolve()
    contacts(
        "kueh",
        "走到骑楼下，正好开锅",
        [(603, "飘香门里的一道屏风"), (645, "一块垫蕉叶，一块煎出焦边"), (718, "剖开粿皮，糯米和虾米露出来了"), (777, "无米粿翻个身，再煎一面")],
    )
    contacts(
        "half-landing",
        "在楼梯转弯的地方",
        [(1241, "半层楼梯，墙上嵌一面镜子"), (1297, "站着看，金鱼细细长长"), (1418, "蹲低一点，鱼肚子鼓了起来"), (1567, "中秋夜，窗前也亮起了鱼灯")],
    )
    contacts(
        "first-pass",
        "从一张图纸到一城灯火",
        [(0, "街心的八角底座"), (371, "纪念亭和身后的百货大楼"), (901, "爱西的一碗干面"), (1705, "雨落下来的时候")],
    )
