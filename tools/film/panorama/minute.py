"""Sixty seconds at 30 Hz, including two new views of the whole intersection.

A shot is a half-open interval in the original render. The sampling of the
last sunlit frame and that of the first indoor one never cross a cut.
"""
from pathlib import Path
import argparse, sys
from concurrent.futures import ThreadPoolExecutor
from time import perf_counter
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "build" / "pano-libs"))
import cv2 as cv

cv.setNumThreads(1)
S = ROOT / "build" / "tests"
CUT = [0, 390, 472, 562, 635, 736, 824, 922, 1014, 1156, 1297, 1419, 1585, 1800]
L = [330, 75, 87, 72, 96, 68, 78, 90, 120, 111, 96, 135, 172]
T = []
for i, n in enumerate(L):
    if i == 1:
        T.append((0, 90, 90, "evening"))
    if i == 8:
        T.append((90, 270, 180, "evening"))
    T.append((CUT[i], CUT[i + 1], n, "negative"))
offset = [0]
for a, b, n, name in T:
    offset.append(offset[-1] + n)
assert offset[-1] == 1800
OPTIONS = [cv.IMWRITE_JPEG_QUALITY, 99, cv.IMWRITE_JPEG_SAMPLING_FACTOR, cv.IMWRITE_JPEG_SAMPLING_FACTOR_444]


def picture(folder, k, half=False):
    file = folder / f"{k:05d}.jpg"
    z = cv.imread(str(file), cv.IMREAD_REDUCED_COLOR_2 if half else cv.IMREAD_COLOR)
    if z is None:
        raise FileNotFoundError(file)
    return z


def triptych(negative, k):
    """Preserve full-width street views in the portrait release."""

    def row(f):
        return cv.resize(f[:, 42:1878], (1080, 636), interpolation=cv.INTER_AREA)

    plate = np.full((1920, 1080, 3), (17, 19, 20), np.uint8)
    if k < 90:
        first = picture(negative, 31 + k, True)
        last = picture(negative, 292 + k, True)
    else:
        # Three locked exposures of the same street. Sample three different
        # parts of the progression at once, with the main take at the centre.
        first = picture(S / "evening", 90 + round((k - 90) * 0.278))
        last = picture(S / "evening", 219 + round((k - 90) * 0.278))
    plate[:636] = row(first)
    plate[642:1278] = row(picture(S / "evening", k))
    plate[-636:] = row(last)
    return plate


def main(negative, phone=False, inserts=False):
    target = S / ("minute-phone" if phone else "minute")
    target.mkdir(exist_ok=True, parents=True)
    shape = (1920, 1080) if phone else (1080, 1920)
    total = perf_counter()

    def conform(clip):
        j, (a, b, n, name) = clip
        old = -1
        prev = None

        def read(k):
            return picture(S / "phone" if phone else negative, k, not phone)

        for r, pos in enumerate(np.linspace(a, b - 1, n)):
            dst = target / f"{offset[j]+r:05d}.jpg"
            if name == "evening":
                first = triptych(negative, int(pos)) if phone else picture(S / "evening", int(pos))
            else:
                m = int(pos)
                first = prev if old == m else read(m)
                f = pos - m
                if f > 0.0001:
                    old = m + 1
                    prev = read(old)
                    first = cv.addWeighted(first, 1 - f, prev, f, 0.0)
            if first.shape[:2] != shape:
                raise ValueError((dst, first.shape, shape))
            # Keep *one* pixel format, including at insert boundaries.
            # A mid-stream decoder reset can otherwise restart the PTS clock.
            part = dst.with_suffix(".partial.jpg")
            if not cv.imwrite(str(part), first, OPTIONS):
                raise IOError(dst)
            part.replace(dst)
        print("Scene", j, n, name, flush=True)

    chosen = [(i, e) for i, e in enumerate(T) if not inserts or e[3] == "evening"]
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(conform, chosen))
    from PIL import Image, JpegImagePlugin

    for n in range(1800):
        with Image.open(target / f"{n:05d}.jpg") as f:
            if f.size != tuple(reversed(shape)) or JpegImagePlugin.get_sampling(f) != 0:
                raise ValueError(f"Inconsistent sample format at {n}")
    print("Verified 1800 frames", target.name, perf_counter() - total)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--source", type=Path, default=S / "wide-4k")
    p.add_argument("--phone", action="store_true")
    p.add_argument("--inserts", action="store_true")
    args = p.parse_args()
    main(args.source, args.phone, args.inserts)
