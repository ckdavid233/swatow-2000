"""Off-screen typesetting. All timing uses the same cut-included, cut-out-excluded frame intervals as the camera."""
import os
from pathlib import Path
from functools import lru_cache
from dataclasses import dataclass
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / "build" / "lettering"
FONTS = Path(os.environ.get("SWATOW_TYPE", str(Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts")))
SUPERSAMPLE = 4
W, H = 1080, 1920
DARK = "#252e2b"
LIGHT = "#fff6e0"
RED = "#ae321a"
CREAM = "#ffe6b6"
BRUSH, SONG, KAI = "STXINGKA", "STZHONGS", "STKAITI"


def canvas(h, w=W):
    return Image.new("RGBA", (w * SUPERSAMPLE, h * SUPERSAMPLE))


@lru_cache(96)
def face(name, size):
    return ImageFont.truetype(str(FONTS / (name + ".TTF")), round(size * SUPERSAMPLE))


def block(im, text, x, y, size, tracking=0, font=SONG, fill=LIGHT, stroke=0.38):
    """CJK punctuation hangs into the end margin. Match the baselines of all full-size glyphs."""
    q = SUPERSAMPLE
    f = face(font, size)
    d = ImageDraw.Draw(im)
    adv = []
    for i, g in enumerate(text):
        m = f.getlength(g)
        if g in "，。！？、":
            m *= 0.64 if i < len(text) - 1 else 0.293
        adv.append(m + q * tracking)
    x = x * q - (sum(adv) - q * tracking) * 0.5
    _, t, _, b = f.getbbox("回")
    for char, a in zip(text, adv):
        d.text(
            (x, y * q - (t + b) / 2),
            char,
            font=f,
            fill=fill,
            stroke_width=round(stroke * q),
            stroke_fill=fill,
        )
        x += a


def glyph(im, ch, x, y, size, angle=0, col=DARK, weight=0.33, font=BRUSH):
    q = SUPERSAMPLE
    dim = round(size * 1.62)
    g = canvas(dim, dim)
    f = face(font, size)
    d = ImageDraw.Draw(g)
    a, b, c, e = f.getbbox(ch)
    d.text(
        ((g.width - c - a) * 0.5, (g.height - b - e) * 0.5),
        ch,
        fill=col,
        font=f,
        stroke_fill=col,
        stroke_width=round(q * weight),
    )
    g = g.crop(g.getbbox())
    if angle:
        g = g.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    im.alpha_composite(g, (round(x * q - g.width * 0.5), round(y * q - g.height * 0.5)))


def seal(im, x, y, w=61, word="千禧", angle=-2.6):
    q = SUPERSAMPLE
    z = canvas(w * 2, w + 10)
    pen = ImageDraw.Draw(z)
    pen.rounded_rectangle([q * 5, q * 4, q * (w + 5), q * (2 * w - 4)], q * 6, fill=RED)
    pen.rounded_rectangle(
        [q * 8.4, q * 7.6, q * (w + 1.6), q * (2 * w - 7.6)], q * 3, outline=CREAM, width=round(q * 1.4)
    )
    for i, ch in enumerate(word):
        glyph(z, ch, w * 0.5 + 5, w * (0.615 + i * 0.764), w * 0.741, 0, CREAM, 0.81, KAI)
    z = z.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    im.alpha_composite(z, (round(q * x - z.width / 2), round(q * y - z.height / 2)))


def rule(im, x0, x1, y, col, weight=1.09):
    d = ImageDraw.Draw(im)
    q = SUPERSAMPLE
    d.line((q * x0, q * y, q * x1, q * y), fill=col, width=round(weight * q))


def finish(im, scale=1, texture=0.0, shadow=0.0, shadow_mid=175, radius=88, shade=0):
    size = (round(im.width / SUPERSAMPLE * scale), round(im.height / SUPERSAMPLE * scale))
    result = im.resize(size, Image.Resampling.LANCZOS)
    mask = result.getchannel("A")
    if texture:
        rng = np.random.default_rng(3175)
        s = (result.height, result.width)
        dry = np.clip(rng.normal(1.035, texture, s), 0.37, 1)
        dry *= np.where(rng.random(s) > 0.992, 0.45, 1.0)
        result.putalpha(Image.fromarray((np.array(mask) * dry).astype("uint8")))
    if not (shadow or shade):
        return result
    out = Image.new("RGBA", size, (18, 13, 13, 0))
    if shade:
        dy, dx = np.ogrid[: result.height, : result.width]
        v = (dy / scale - shadow_mid) / radius
        u = (dx / scale - 520) / 397.0
        haze = shade * np.exp(-0.5 * (v * v + u**4))
        haze *= np.clip(np.minimum(dy, result.height - dy) / (scale * 54), 0, 1)
        out.putalpha(Image.fromarray(haze.astype("uint8")))
    for blur, gain, shift in [(11.26, 0.63, 4.4), (2.51, 0.78, 2.0)]:
        below = Image.new("RGBA", size, (19, 12, 8, 0))
        below.putalpha(mask.filter(ImageFilter.GaussianBlur(blur * scale)).point(lambda a: a * gain * shadow))
        out.alpha_composite(below, (0, round(shift * scale)))
    out.alpha_composite(result)
    return out


def print_name(scale=1):
    # Live area on the engraved piece of paper, clear of the growing columns.
    field = canvas(476)
    for ch, (x, y, s, r) in zip(
        "汕头小公园",
        [
            (207, 223, 167, -2.61),
            (349, 229, 163, 2.74),
            (495, 248, 174, 1.34),
            (642, 222, 178, -3.83),
            (793, 224, 162, 2.4),
        ],
    ):
        glyph(field, ch, x, y, s, r, DARK, 0.61)
    seal(field, 913, 225, 61)
    block(field, "把童年一层层搭回来", 540, 372, 38, 9, SONG, DARK, 0.39)
    rule(field, 214, 286, 371, DARK)
    rule(field, 794, 866, 371, DARK)
    return finish(field, scale, 0.154)


def narration(text, size=54, scale=1):
    im = canvas(340)
    block(im, text, 515, 170, size, 3.8, SONG, "#fff7e6", 0.69)
    return finish(im, scale, shadow=1.0, shade=119, shadow_mid=170, radius=71)


def return_line(second=False, scale=1):
    im = canvas(470)
    if not second:
        block(im, "这一圈", 532, 186, 55, 13, SONG, LIGHT, 0.46)
        rule(im, 348, 392, 186, LIGHT, 1.3)
        rule(im, 668, 712, 186, LIGHT, 1.3)
    else:
        for ch, (x, y, s, r) in zip(
            "转了二十多年",
            [
                (240, 319, 115, -1.4),
                (344, 328, 107, 4.4),
                (454, 321, 117, -0.98),
                (574, 324, 130, 2.0),
                (695, 316, 125, -1.14),
                (815, 323, 124, 1.51),
            ],
        ):
            glyph(im, ch, x, y, s, r, LIGHT, 0.47)
    return finish(im, scale, 0.058, 0.64, 267, 97, 0)


@dataclass(frozen=True)
class Layer:
    name: str
    top: int
    start: int
    stop: int
    attack: int
    release: int

    def opacity(self, n):
        if n < self.start or n >= self.stop:
            return 0.0
        return min(
            1.0,
            (n - self.start) / self.attack if self.attack else 1.0,
            (self.stop - n) / self.release if self.release else 1.0,
        )


def plates():
    ART.mkdir(parents=True, exist_ok=True)
    out = []

    def save(name, im, y, first, last, rise=5, fall=5):
        im.save(ART / (name + ".png"), compress_level=3)
        out.append(Layer(name, y, first, last, rise, fall))

    save("blueprint", print_name(), 18, 0, 43, 0, 7)

    def caption(name, text, start, end, pt=54, y=1458, att=5, rel=5):
        save(name, narration(text, pt), y - 170, start, end, att, rel)

    caption("store", "小时候，阿嬷牵我逛百货。", 174, 244, 54, 1470)
    caption("lift", "上楼，抢着坐电梯。", 246, 314, 55)
    caption("mirror", "下楼，绕去照哈哈镜。", 321, 397, 55)
    caption("aixi", "爱西的干面，只叫一碗。", 402, 473, 54)
    caption("bamboo", "要两双筷子。", 489, 549, 55, 274)
    caption("toy", "阿嬷，再看它跑一圈。", 751, 822, 55, 1485, 6, 6)
    save("minutes", return_line(False), 6, 825, 900, 10, 0)
    save("years", return_line(True), 6, 835, 900, 13, 0)
    return out


def preview(indices, out, cols=4, w=308, folders=("final-4k", "trial-4k", "proof-e", "proof-d")):
    layers = plates()
    h = round(w * 16 / 9)
    pic = Image.new("RGB", (cols * w, ((len(indices) + cols - 1) // cols) * h))
    for j, n in enumerate(indices):
        opts = [ROOT / "build" / "tests" / s / f"{n:05d}.jpg" for s in folders]
        src = next((p for p in opts if p.exists()), None)
        if not src:
            continue
        with Image.open(src) as f:
            img = f.resize((W, H), Image.Resampling.LANCZOS).convert("RGBA")
        for layer in layers:
            opacity = layer.opacity(n)
            if opacity:
                t = Image.open(ART / (layer.name + ".png"))
                t.putalpha(t.getchannel("A").point(lambda v: v * opacity))
                img.alpha_composite(t, (0, layer.top))
        pic.paste(img.resize((w, h), Image.Resampling.LANCZOS), ((j % cols) * w, (j // cols) * h))
    pic.save(ART / out, quality=96, subsampling=0)


if __name__ == "__main__":
    preview([0, 23, 207, 258, 300, 365, 430, 466, 500, 522, 756, 880], "lines.jpg")
