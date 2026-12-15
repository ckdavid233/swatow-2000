"""Pack the offline panorama player as one local, double-clickable HTML document."""
import argparse
from pathlib import Path
import subprocess as sp
import base64
import json
from cinema import EDITIONS, verify

FOLDER = Path(__file__).resolve().parent
VIEW = FOLDER / "viewer"
VIEWS = {
    "rooftops": ("街心上空", -0.423),
    "eaves": ("纪念亭内", 0.044),
    "shops": ("骑楼店前", 0.103),
    "kueh": ("飘香店内", -0.898),
    "emporium": ("百货大楼", 0.014),
    "landing": ("楼梯半层", -0.059),
    "lanterns": ("雨夜街心", 0.166),
}


def pack(src, dest, test=False):
    if not test:
        verify(src, EDITIONS["sphere"], 900)
    if dest.suffix.lower() != ".html" or dest.resolve() == src.resolve():
        raise ValueError("Choose a separate HTML output")
    cuts = json.loads(sp.check_output(["node", FOLDER / "faces.mjs", "cuts"]))
    chapters = [
        dict(start=c["first"] / 30, title=VIEWS[c["name"]][0], yaw=0.0, pitch=VIEWS[c["name"]][1])
        for c in cuts
    ]

    def text(name):
        return (VIEW / name).read_text(encoding="utf8")

    doc = text("index.html")
    doc = doc.replace("/* CSS */", text("style.css"))
    doc = doc.replace("/* JS */", text("sphere.js") + "\n" + text("player.js"))
    doc = doc.replace("/* STOPS */[]", json.dumps(chapters, ensure_ascii=False))
    a, b = doc.split('<template id="pack"></template>')
    tmp = dest.with_suffix(".partial.html")
    tmp.parent.mkdir(exist_ok=True, parents=True)
    with tmp.open("wb") as output, src.open("rb") as film:
        output.write(a.encode("utf-8"))
        output.write(b'<template id="pack">')
        while chunk := film.read(3 * 2**18):
            output.write(b'<script type="application/octet-stream">')
            output.write(base64.b64encode(chunk))
            output.write(b"</script>\n")
        output.write(b"</template>")
        output.write(b.encode("utf-8"))
    tmp.replace(dest)
    print("Embedded", src.name, round(dest.stat().st_size / 2**20, 2), "MiB", dest.name)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--src", type=Path, default=EDITIONS["sphere"].file)
    cli.add_argument("--dest", type=Path)
    cli.add_argument("--test", action="store_true", help="Allow a reduced local test cut")
    args = cli.parse_args()
    if args.test and not args.dest:
        cli.error("Supply an alternate test path")
    pack(args.src, args.dest or args.src.with_name("汕头小公园·环顾街心.html"), args.test)
