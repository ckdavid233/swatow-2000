"""A companion print with four dates and four frames from the actual cut."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps

import contact
from contact import ROOT, font, SONG, KAI
from lettering import BRUSH, canvas, seal, finish

CHAPTERS = [
    (1922, "外马路，邮政总局大楼", 520, "邮政总局大楼落成。寄往南洋的家书，", "从汕头出发，越过一片海。"),
    (1932, "南生公司的七层楼", 959, "大楼落成，楼下卖百货，楼上开酒楼。", "汕头埠第一部电梯，也在这里。"),
    (1934, "骑楼中间，多了一座亭", 133, "最早的中山纪念亭建成。安平路、升平路、", "国平路，从街心往四周铺开。"),
    (1997, "又在亭脚相见", 364, "中山纪念亭在原址重建。千禧年前后，", "许多人相约的，就是这座亭。"),
]


def print_page(out):
    w, h = 1440, 1920
    paper = (244, 235, 215)
    ink, rust, soft, hair = "#292d28", "#9c3928", "#59574b", "#b7a989"
    noise = np.random.default_rng(2000).normal(0.0, 1.05, (h, w, 1))
    page = Image.fromarray(np.clip(np.asarray(paper) + noise, 0, 255).astype("uint8"))
    d = ImageDraw.Draw(page)

    def line(y, width=1):
        d.line((80, y, w - 80, y), fill=hair, width=width)

    def word(x, y, txt, face, size, tone=ink, anc="lm"):
        d.text((x, y), txt, font=font(face, size), fill=tone, anchor=anc)

    word(82, 75, "汕 头   ·   小 公 园", SONG, 30, rust)
    word(w - 82, 75, "《鱼灯亮时》   取景手记", SONG, 30, soft, "rm")
    line(118, 2)
    word(74, 215, "小公园的四个年份", BRUSH, 105)
    stamp = canvas(137, 88)
    seal(stamp, 44, 66, 47, "鮀城")
    page.paste((s := finish(stamp)), (911, 151), s)
    word(w - 83, 203, "1922 — 1997", "georgia", 39, rust, "rm")
    word(w - 83, 259, "千禧年街景记忆", KAI, 29, soft, "rm")
    line(323, 2)
    for j, (year, title, n, a, b) in enumerate(CHAPTERS):
        y = 323 + j * 342
        still = ImageOps.fit(contact.frame(n, 608), (525, 291), method=Image.Resampling.LANCZOS)
        page.paste(still, (80, y + 25))
        word(664, y + 70, str(year), "georgia", 66, rust)
        word(664, y + 153, title, SONG, 44)
        word(664, y + 229, a, KAI, 35, soft)
        word(664, y + 277, b, KAI, 35, soft)
        line(y + 342)
    word(82, 1759, "大人看柜台，我们看自己。", KAI, 47)
    word(w - 83, 1762, "汕头百货大楼   ·   楼梯半层", SONG, 31, soft, "rm")
    line(1821)
    word(82, 1865, "图为本片三维重建画面", SONG, 25, soft)
    word(w - 83, 1865, "史料参考   汕头市人民政府、中国邮政、南方网", SONG, 25, soft, "rm")
    out.parent.mkdir(exist_ok=True, parents=True)
    page.save(out, quality=97, subsampling=0)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--source", type=Path, default=contact.SRC)
    args = p.parse_args()
    contact.SRC = args.source.resolve()
    print_page(ROOT / "dist" / "film" / "汕头小公园·四个年份.jpg")
