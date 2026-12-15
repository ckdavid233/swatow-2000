"""Rebuild the renamed OFL subsets from a local copy of google/fonts/ofl.

This optional maintainer tool is never called during an ordinary build.
Each input needs to match the SHA256 in sources.json. If adding new text,
run this first, then rebuild relief.py and commit the two together.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
FACES = ROOT / "assets" / "lettering"
SOURCES = json.loads(Path(__file__).with_name("sources.json").read_text(encoding="utf-8"))


def required():
    all_text = [chr(i) for i in range(32, 127)]
    # Retain lettering used in earlier prints, even if their captions leave the edit.
    all_text.append("不偏同咱拨材比漆谁资｜")
    all_text += ["　·×〇—…　《》「」（）。，、！：？％『』①②③④⑤⑥⑦⑧⑨⑩"]
    for sub in ["src/scene", "src/shared", "tools/film", "tools/type"]:
        for file in sorted((ROOT / sub).rglob("*")):
            if file.suffix not in {".js", ".mjs", ".py"}:
                continue
            all_text.extend(
                re.findall(r"[\u3400-\u9fff\u3000-\u303f\uFF01-\uFF60]", file.read_text(encoding="utf-8"))
            )
    return {ord(x) for x in "".join(all_text)}


def install(input_path, face, source, letters):
    src = input_path / source["path"]
    if hashlib.sha256(src.read_bytes()).hexdigest() != source["sha256"]:
        raise ValueError("Unexpected font, check sources.json: " + str(src))
    font = TTFont(src, recalcTimestamp=False)
    options = subset.Options()
    options.layout_features = []
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.name_legacy = True
    options.hinting = False
    options.desubroutinize = True
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=letters)
    sub.subset(font)
    if source["weight"] is not None:
        font = instantiateVariableFont(font, {"wght": source["weight"]}, inplace=True)
    # Copyright, author and licensing records are retained. Substitute every
    # family, PostScript and style record so the builds cannot use a reserved
    # name or conflict with an upstream installation on another machine.
    names = font["name"]
    family = "Swatow " + face
    for i in [1, 2, 3, 4, 6, 16, 17, 18, 21, 22, 25]:
        names.removeNames(nameID=i)
    for i, val in [
        (1, family),
        (2, "Regular"),
        (3, family + " subset 1.0"),
        (4, family + " Regular"),
        (6, "Swatow" + face + "-Regular"),
        (16, family),
        (17, "Regular"),
    ]:
        names.setName(val, i, 3, 1, 0x409)
    font["OS/2"].usWeightClass = 400
    font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~33) | 64
    font["head"].macStyle &= ~3
    if "STAT" in font:
        del font["STAT"]
    output = FACES / (face + ".ttf")
    font.save(output)
    print(face, len(font.getBestCmap()), "code points", output.stat().st_size, "bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ofl", type=Path, help="Local directory containing the original font folders")
    args = parser.parse_args()
    letters = required()
    for face, source in SOURCES.items():
        install(args.ofl, face, source, letters)


if __name__ == "__main__":
    main()
