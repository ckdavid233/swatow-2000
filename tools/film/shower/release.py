"""Print the real-time street to Rec.709 without mixing adjacent frames."""
from dataclasses import dataclass, replace
import json
import argparse
from pathlib import Path
import subprocess as sp
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent / "panorama"))
import cinema
import letterpress
from PIL import Image


@dataclass(frozen=True)
class Street(cinema.Edition):
    directory: Path | None = None

    @property
    def score(self):
        return ROOT / "build/mix/return.wav"

    @property
    def stock(self):
        if self.directory:
            return self.directory
        return ROOT / "build/tests" / ("feature-phone" if self.h > self.w else "feature-wide")

    @property
    def shots(self):
        cuts = json.loads(sp.check_output(["node", HERE / "manifest.mjs", "cuts"], cwd=ROOT))
        return [s["inPoint"] for s in cuts]

    def plates(self):
        return letterpress.plates(self.w, self.h)


PRINTS = {
    "uhd": Street("鱼灯亮时·小公园筑埠篇-4K60", 3840, 2160, 60, 15.4, 116, "5.2", words=True, seconds=120),
    "clean": Street("鱼灯亮时·小公园筑埠篇-4K60无字", 3840, 2160, 60, 15.5, 124, "5.2", seconds=120),
    "phone": Street("鱼灯亮时·小公园筑埠篇-抖音竖版", 1080, 1920, 60, 14.5, 43, "4.2", words=True, seconds=120),
    "hd": Street("鱼灯亮时·小公园筑埠篇-高清横版", 1920, 1080, 60, 14.5, 43, "4.2", words=True, seconds=120),
}


def sheet(print_, test=False):
    phone = print_.w < print_.h
    source = (ROOT / "build/tests" / ("vertical-a" if phone else "master-study")) if test else print_.stock
    target = ROOT / "build/print" / "proofs" / source.name
    target.mkdir(exist_ok=True, parents=True)
    photos = sorted(int(k.stem) for k in source.glob("*.jpg") if k.stem.isdecimal())
    n = 4 if phone else 3
    w, h = (275, 489) if phone else (488, 275)
    preview = Image.new("RGB", (w * n, h * ((len(letterpress.CUES) + n - 1) // n)))
    for i, c in enumerate(letterpress.CUES):
        mid = (c.head + c.tail) // 2
        fr = min(photos, key=lambda x: abs(x - mid))
        path = source / f"{fr:05d}.jpg"
        pic = letterpress.proof(fr, path, 1080 if phone else 1920, 1920 if phone else 1080, c)
        pic.save(target / f"{fr:05d}.jpg", quality=96, subsampling=0)
        preview.paste(pic.resize((w, h), Image.Resampling.LANCZOS), ((i % n) * w, (i // n) * h))
    preview.save(target / "proof.jpg", quality=94, subsampling=0)
    print("Proofs", target, flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("print", choices=PRINTS)
    p.add_argument("--stock", type=Path, help="Use a particular shot directory")
    p.add_argument("--check", action="store_true", help="Check streams and fully decode an existing print")
    p.add_argument("--proof", choices=["scout", "final"])
    p.add_argument("--range", nargs=2, type=int, metavar=("START", "END"))
    p.add_argument("--draft", action="store_true")
    args = p.parse_args()
    e = PRINTS[args.print]
    if args.stock:
        e = replace(e, directory=args.stock.resolve())
    if args.proof:
        sheet(e, args.proof == "scout")
        return
    start, end = args.range or (0, e.seconds * e.fps)
    target = e.file
    if args.range or args.draft:
        target = ROOT / "build/print" / f"{args.print}-{start}-{end}.mp4"
    if not args.check:
        cinema.encode(e, target, e.stock, start, end, args.draft)
    else:
        cinema.verify(target, e, end - start)
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-nostdin",
            "-i",
            target,
            "-map",
            "0:v:0",
            "-map",
            "0:a:0",
            "-f",
            "null",
            "-",
        ],
        check=True,
    )
    print("Full decode passed", target, flush=True)


if __name__ == "__main__":
    main()
