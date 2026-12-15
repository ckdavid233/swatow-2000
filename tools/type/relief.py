"""Outline the limited hand-painted lettering on curved and relief signs."""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import argparse
import json
import numpy as np
from pathlib import Path


class PathOutline(BasePen):
    def __init__(self, s):
        super().__init__(s)
        self.contours = []

    def _moveTo(self, p):
        self.contours.append([tuple(p)])

    def _lineTo(self, p):
        if self.contours[-1][-1] != tuple(p):
            self.contours[-1].append(tuple(p))

    def _closePath(self):
        pass

    def _qCurveToOne(self, a, b):
        C = np.asarray(self.contours[-1][-1])
        A = np.asarray(a)
        B = np.asarray(b)
        m = np.linalg.norm(C + B - 2 * A)
        n = max(1, min(7, int((m / 13) ** 0.5 + 1.1)))
        for t in np.linspace(0.0, 1.0, n + 1)[1:]:
            self._lineTo(C * (1 - t) ** 2 + 2 * t * (1 - t) * A + t * t * B)

    def _curveToOne(self, a, b, c):
        C = np.asarray(self.contours[-1][-1])
        A = np.asarray(a)
        B = np.asarray(b)
        D = np.asarray(c)
        for t in np.linspace(0.0, 1.0, 7)[1:]:
            self._lineTo(C * (1 - t) ** 3 + 3 * t * (1 - t) ** 2 * A + 3 * t * t * (1 - t) * B + t**3 * D)


ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "assets" / "lettering"
CHARACTERS = {
    "serif": ("Roman", "POST OFFICE"),
    "kai": ("Kai", "南生貿易公司百貨大樓百货大楼南生贸易公司飘香小食店老妈宫粽球金凤理发"),
    "song": ("Song", "汕头邮政局安平支外马路汽水理发室中国电信郵華銀銀行僑批舊址報關"),
    "xing": ("Kai", "天下為公中山紀念亭"),
}


def outline(gs, glyph):
    pen = PathOutline(gs)
    gs[glyph].draw(pen)
    points = np.vstack(pen.contours)
    centre = (points.max(0) + points.min(0)) * 0.5
    span = np.ptp(points, axis=0).max()
    result = []
    for contour in pen.contours:
        shape = (np.asarray(contour) - centre) / span
        if np.linalg.norm(shape[-1] - shape[0]) < 0.0001:
            shape = shape[:-1]
        if len(shape) > 2:
            result.append(np.round(shape, 5).tolist())
    if not result:
        raise ValueError("Empty glyph " + glyph)
    return result


def letters(face, text):
    font = TTFont(ASSETS / (face + ".ttf"))
    if font["name"].getDebugName(1) != "Swatow " + face:
        raise ValueError("Expected an OFL project subset")
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    return {c: outline(gs, cmap[ord(c)]) for c in sorted(set(text) - {" "})}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    check = parser.parse_args().check
    forms = {name: letters(face, text) for name, (face, text) in CHARACTERS.items()}
    s = json.dumps(forms, ensure_ascii=False, separators=(",", ":")) + "\n"
    file = ASSETS / "foundry.json"
    if check:
        if s != file.read_text(encoding="utf-8"):
            raise SystemExit("Rebuild assets/lettering/foundry.json")
    else:
        file.write_text(s, encoding="utf-8", newline="\n")
    print("Verified", sum(map(len, forms.values())), "relief letter forms")


if __name__ == "__main__":
    main()
