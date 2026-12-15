"""Typeset at print resolution. Keep the postcard, mirror and long survey shot uncaptioned."""
from dataclasses import dataclass
from pathlib import Path
import sys
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent))
from lettering import LIGHT, SONG, KAI, canvas, glyph, block, rule, seal, finish
from print_stock import apply

ART = ROOT / "build/lettering/homecoming"
GOLD = "#f6daa4"
FPS = 60


@dataclass(frozen=True)
class Line:
    style: str
    start: float
    end: float
    title: str
    note: str = ""
    fade: int = 22

    @property
    def head(self):
        return round(self.start * FPS)

    @property
    def tail(self):
        return round(self.end * FPS)


CUES = [
    Line("title", 0.32, 4.29, "鱼灯亮时", "汕头小公园　·　二〇〇〇年中秋", 28),
    Line("place", 9.13, 13.74, "汕头邮政总局大楼", "外马路　·　1922 年建成"),
    Line("voice", 23.03, 27.27, "阿妈说，买大一码，明年还能穿。"),
    Line("voice", 28.54, 32.22, "一下雨，整条骑楼都是伞。"),
    Line("place", 37.06, 40.84, "国平路", "飘香小食店", 18),
    Line("voice", 43.94, 48.20, "蒸的留给阿妈，煎的归我。"),
    Line("place", 50.08, 54.95, "商平无米粿", "韭菜入馅　·　先蒸后煎"),
    Line("place", 60.65, 65.13, "百货大楼", "前身南生公司大楼　·　1932 年落成"),
    Line("voice", 68.81, 73.62, "这里装过汕头埠第一部电梯。"),
    Line("voice", 76.34, 80.32, "阿妈逛百货，我只逛半层楼。"),
    Line("voice", 89.23, 92.83, "我的碗箸，还在老位。"),
    Line("place", 108.17, 113.13, "中山纪念亭", "1934 年初建　·　1997 年原址重建"),
    Line("voice", 115.18, 119.93, "阿妈，换我陪你去买鞋。", fade=32),
]


@dataclass(frozen=True)
class Plate:
    head: int
    tail: int
    fade: int
    file: Path
    x: int
    y: int


def halo(im, scale, x0, x1, centre, spread, opacity):
    width, height = im.size
    y, x = np.ogrid[:height, :width]
    x, y = x / scale, y / scale
    horizontal = np.maximum(x0 - x, np.maximum(x - x1, 0))
    soft = np.exp(-0.5 * ((y - centre) / spread) ** 2 - 0.5 * (horizontal / 60) ** 2)
    edge = np.minimum(np.minimum(x, width / scale - x), np.minimum(y, height / scale - y))
    ramp = np.sin(np.clip(edge / 43, 0, 1) * np.pi * 0.5) ** 2
    under = Image.new("RGBA", im.size, (13, 14, 11, 0))
    under.putalpha(Image.fromarray((opacity * soft * ramp).astype("uint8")))
    under.alpha_composite(im)
    return under


def layout(line, width, height):
    phone = width < height
    k = width / (1080 if phone else 1920)
    w = round(width / k)
    if line.style == "title":
        im = canvas(342, 748)
        for ch, (u, v, size, slant) in zip(
            line.title,
            [(155, 134, 121, -1.7), (270, 143, 128, 2.9), (397, 130, 129, 0.6), (514, 139, 124, -3.2)],
        ):
            glyph(im, ch, u, v, size, slant, LIGHT, 0.61)
        seal(im, 605, 146, 40, "汕頭")
        rule(im, 111, 166, 246, GOLD, 1.26)
        block(im, line.note, 394, 245, 24.8, 3.94, SONG, GOLD, 0.53)
        label = halo(finish(im, k, 0.109, 1.14), k, 166, 535, 174, 94, 100)
        x, y = (4, 1172) if phone else (33, 658)
    elif line.style == "place":
        im = canvas(250, 871)
        big, small = (53, 31) if phone else (44, 23.5)
        title_width = (big + 4.37) * len(line.title) - 4.37
        block(im, line.title, 108 + title_width / 2, 99, big, 4.37, SONG, LIGHT, 0.61)
        rule(im, 109, 155, 164, GOLD, 1.4)
        # Anchor the line by its actual Latin and CJK advances.
        from lettering import face, SUPERSAMPLE

        f = face(SONG, small)
        spacing = 2.27
        width_note = sum(f.getlength(c) / SUPERSAMPLE + spacing for c in line.note) - spacing
        block(im, line.note, 170 + width_note / 2, 164, small, spacing, SONG, GOLD, 0.43)
        far = max(110 + title_width, 170 + width_note)
        label = halo(finish(im, k, 0.024, 1.29), k, 111, far, 129, 67, 114)
        x, y = (-16, 1247) if phone else (25, 784)
    else:
        size = 48.5 if phone else 40
        tracking = 2.84
        im = canvas(166, 982)
        block(im, line.title, 491, 83, size, tracking, KAI, LIGHT, 0.62)
        half = len(line.title) * (size + tracking) / 2 - 32
        label = halo(finish(im, k, 0.016, 1.26), k, 491 - half, 491 + half, 83, 36, 110)
        x, y = ((w - 982) / 2 - (34 if phone else 0), 1328 if phone else 852)
    return label, round(k * x), round(k * y)


def plates(width, height):
    folder = ART / f"{width}x{height}"
    folder.mkdir(parents=True, exist_ok=True)
    for line in CUES:
        im, x, y = layout(line, width, height)
        dst = folder / f"{line.head:05d}.png"
        im.save(dst, compress_level=2)
        yield Plate(line.head, line.tail, line.fade, dst, x, y)


def proof(frame, path, w, h, title=None):
    im = apply(Image.open(path).resize((w, h), Image.Resampling.LANCZOS)).convert("RGBA")
    for c in [title] if title else CUES:
        if title or c.head <= frame < c.tail:
            letters, x, y = layout(c, w, h)
            if not title:
                opacity = min(1.0, (frame - c.head) / c.fade, (c.tail - 1 - frame) / c.fade)
                letters.putalpha(letters.getchannel("A").point(lambda v: max(0, v * opacity)))
            im.alpha_composite(letters, (x, y))
    return im.convert("RGB")
