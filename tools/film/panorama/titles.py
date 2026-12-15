"""Typesetting and timing for the optional landscape release.

The lettering uses a separate alpha track. Nothing is baked into the 4K
clean master, the stitched sphere, or the real model.
"""
from pathlib import Path
from dataclasses import dataclass, replace
import sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "film"))
from lettering import face, DARK, LIGHT, SONG, KAI, canvas, glyph, block, rule, seal, finish, SUPERSAMPLE as Q
from print_stock import apply

ART = ROOT / "build" / "lettering" / "panorama"
STOCK = ROOT / "build" / "tests" / "wide-4k"


@dataclass(frozen=True)
class Cue:
    kind: str
    head: int
    tail: int
    text: str
    over: str
    x: int = 40
    y: int = 776
    fade: int = 8
    scale: int = 1

    @property
    def file(self):
        return ART / f"p{self.head:04d}-{self.scale}x.png"

    def draw(self):
        if self.kind == "entry":
            im = canvas(200, 690)
            offsets = [
                (125, 94, 106, -1.2),
                (225, 99, 107, 2.2),
                (334, 106, 111, 1.5),
                (433, 96, 110, -3.1),
                (542, 96, 101, 1.9),
            ]
            for ch, (x, y, k, angle) in zip(self.text, offsets):
                glyph(im, ch, x, y, k, angle, DARK, 0.643)
            seal(im, 614, 98, 37, self.over)
            return finish(im, scale=self.scale, texture=0.133)
        if self.kind == "line":
            # The memories are spoken in the first person. Keep this line
            # clear of the labels, in a smaller, softer style than the title.
            im = canvas(161, 854)
            block(im, self.text, 427, 80, 49, 3.3, KAI, LIGHT, 0.704)
            text = finish(im, scale=self.scale, texture=0.024, shadow=1.235)
            y, x = np.ogrid[: text.height, : text.width]
            y, x = y / self.scale, x / self.scale
            tone = 97 * np.exp(-0.5 * ((y - 80) / 39) ** 2 - 0.55 * ((x - 427) / (len(self.text) * 25)) ** 6)
            tone *= np.clip(np.minimum(y, text.height / self.scale - y) / 36, 0.0, 1.0)
            tone *= np.clip(np.minimum(x, text.width / self.scale - x) / 69, 0.0, 1.0)
            shadow = Image.new("RGBA", text.size, (14, 11, 8, 0))
            shadow.putalpha(Image.fromarray(tone.astype("uint8")))
            shadow.alpha_composite(text)
            return shadow
        if self.kind == "return":
            im = canvas(292, 706)
            for ch, (x, y, k, angle) in zip(
                self.text,
                [(116, 118, 98, 1.1), (209, 113, 94, -2), (304, 122, 93, 1.6), (394, 117, 94, -1.9)],
            ):
                glyph(im, ch, x, y, k, angle, LIGHT, 0.663)
            seal(im, 463, 119, 33, self.over)
            block(im, "如今，想再陪她逛一圈。", 298, 215, 39, 2.7, KAI, LIGHT, 0.529)
            return finish(im, scale=self.scale, texture=0.126, shadow=0.891)
        # A miniature of the eight-sided plan, an address, then the name.
        # Keep the left edge registered across cuts between kitchens.
        im = canvas(267, 612)
        size = 31 if self.kind == "date" else 28
        place_width = (
            sum(face(SONG, size).getlength(ch) / Q for ch in self.over) + (len(self.over) - 1) * 3.15
        )
        block(im, self.over, 119 + place_width * 0.5, 106, size, 3.15, SONG, "#ffdfae", 0.41)
        marker = ImageDraw.Draw(im)

        def polygon(r):
            return [
                (Q * (88 + r * np.cos(a)), Q * (107 + r * np.sin(a)))
                for a in (np.arange(8) + 0.5) * np.pi / 4
            ]

        marker.polygon(polygon(15.83), fill="#ad3521")
        marker.polygon(polygon(13.37), outline="#ffdfae", width=5)
        marker.polygon(polygon(5.617), fill="#ffdfae")
        rule(im, 131 + place_width, 175 + place_width, 107, "#ffdeab", 0.918)
        w = len(self.text) * 48 + (len(self.text) - 1) * 4.691
        block(im, self.text, 70 + 0.5 * w, 164, 48, 4.691, SONG, LIGHT, 0.512)
        front = finish(im, scale=self.scale, shadow=1.046)
        mask = Image.new("RGBA", front.size, (10, 10, 12, 0))
        v, u = np.ogrid[: front.height, : front.width]
        v, u = v / self.scale, u / self.scale
        fade = np.minimum(1, np.minimum(u, front.width / self.scale - u) / 64) * np.minimum(
            1, np.minimum(v, front.height / self.scale - v) / 43
        )
        g = 109 * np.exp(
            -0.5 * ((v - 143) / 65) ** 2 - 0.5 * ((u - 218) / (208 if self.kind == "date" else 184)) ** 4
        )
        mask.putalpha(Image.fromarray((g * fade).astype("uint8")))
        mask.alpha_composite(front)
        return mask


CUES = [
    Cue("entry", 0, 117, "汕头小公园", "千禧", 615, 743, 18),
    Cue("date", 205, 386, "中山纪念亭", "1934年初建 · 1997年重建", fade=15),
    Cue("date", 472, 562, "邮政总局大楼", "外马路 · 1922年建成"),
    Cue("spot", 564, 633, "飘香小食店", "国平路"),
    Cue("spot", 636, 708, "红桃粿", "蒸与煎"),
    Cue("spot", 737, 821, "商平无米粿", "商平路"),
    Cue("spot", 825, 919, "爱西干面", "国平路"),
    Cue("date", 922, 1024, "百货大楼", "南生公司 · 1932年落成", fade=10),
    Cue("line", 1029, 1154, "这里装过汕头埠第一部电梯。", "", 533, 848, 10),
    Cue("spot", 1169, 1292, "哈哈镜", "楼梯半层", fade=13),
    Cue("line", 1300, 1418, "大人看柜台，我们看自己。", "", 533, 848, 10),
    Cue("line", 1439, 1579, "那时，总嫌阿妈逛得慢。", "", 533, 848, 13),
    Cue("return", 1621, 1800, "鱼灯亮时", "中秋", 41, 717, 22),
]


def composed(width, height):
    """Keep credits and captions clear of the phone's lower controls."""
    if (width, height) == (3840, 2160):
        return [replace(c, x=c.x * 2, y=c.y * 2, scale=2) for c in CUES]
    if width > height:
        return CUES
    anchor = {
        "entry": (195, 1268),
        "spot": (-5, 1218),
        "date": (-5, 1218),
        "line": (102, 1269),
        "return": (-4, 1170),
    }
    # The cut-open filling and raised noodles are in the lower third.
    # Place these two slugs in negative space above the dishes.
    high = {"红桃粿": 189, "爱西干面": 208, "商平无米粿": 220}
    return [replace(c, x=anchor[c.kind][0], y=high.get(c.text, anchor[c.kind][1])) for c in CUES]


def make(width=1920, height=1080):
    ART.mkdir(parents=True, exist_ok=True)
    for cue in composed(width, height):
        cue.draw().save(cue.file)


def alpha(cue, i):
    if not cue.head <= i < cue.tail:
        return 0.0
    return min(1.0, (i - cue.head) / cue.fade if cue.head else 1.0, (cue.tail - 1 - i) / cue.fade)


def proof(n, portrait=False, stock=STOCK):
    size = (1080, 1920) if portrait else (1920, 1080)
    with Image.open(stock / f"{n:05d}.jpg") as src:
        im = apply(src.resize(size, Image.Resampling.LANCZOS)).convert("RGBA")
    for c in composed(*size):
        a = alpha(c, n)
        if a > 0:
            overlay = c.draw()
            if a < 1:
                overlay.putalpha(overlay.getchannel("A").point(lambda p: p * a))
            im.alpha_composite(overlay, (c.x, c.y))
    tag = "mobile" if portrait else "frame"
    im.convert("RGB").save(ART / f"{tag}-{n:05d}.jpg", quality=96, subsampling=0)


if __name__ == "__main__":
    make()
    for s in sys.argv[1:]:
        proof(int(s))
