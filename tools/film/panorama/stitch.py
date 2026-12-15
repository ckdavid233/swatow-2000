"""Build a complete latitude-longitude frame from six simultaneous square renders.

The eye position, temporal samples and exposure agree on all faces. Overscan
is blended before the common film curve. Nothing is cloned to fill the poles.
"""
import argparse
import json
import subprocess as sp
import sys
from pathlib import Path
from time import perf_counter, sleep

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "build" / "pano-libs"))
import cv2 as cv
import numpy as np

cv.setNumThreads(7)
CAMERAS = ROOT / "tools" / "film" / "panorama" / "faces.mjs"
BUILD = ROOT / "build" / "tests"
CUTS = json.loads(sp.check_output(["node", CAMERAS, "cuts"], cwd=ROOT))
EDGE = CUTS[0]["edge"]


def rotations(x, y, z):
    return ((x, y, z), (-z, y, x), (-x, y, -z), (z, y, -x), (x, -z, y), (x, z, -y))


def fields(w, h):
    lon = ((np.arange(w, dtype=np.float32) + 0.5) / w - 0.5) * 2 * np.pi
    lat = (0.5 - (np.arange(h, dtype=np.float32) + 0.5) / h)[:, None] * np.pi
    z = np.cos(lon) * np.cos(lat)
    x = np.sin(lon) * np.cos(lat)
    y = np.broadcast_to(np.sin(lat), z.shape)
    return rotations(x, y, z)


def projection(face):
    x, y, z = face
    denom = np.maximum(z, 0.00001)
    u, v = x / denom, y / denom
    edge = np.maximum(np.abs(u), np.abs(v))
    w = np.minimum(1.0, np.maximum(0.0, (EDGE - 0.015 - edge) / (EDGE - 0.949)))
    w = w * w * (3.0 - 2.0 * w)
    return u, v, w


class Frame:
    def __init__(self, side, w):
        assert w % 4 == 0
        self.shape = (w // 2, w, 3)
        self.side = side
        self.faces = []
        rays = fields(w, w // 2)
        confidence = np.zeros(self.shape[:2], np.float32)
        for face in rays:
            confidence += projection(face)[-1]
        if confidence.min() < 0.05:
            raise ValueError("Missing pole or incomplete coverage")
        for i, face in enumerate(rays):
            u, v, weight = projection(face)
            weight /= confidence
            chunks = []
            # Split the back face around the longitude cut. The polar caps
            # use a whole row including both sides of the meridian.
            for left, right in [(0, w // 2), (w // 2, w)] if i == 2 else [(0, w)]:
                mask = weight[:, left:right] > 0
                col = np.flatnonzero(mask.any(axis=0))
                row = np.flatnonzero(mask.any(axis=1))
                region = np.s_[row[0] : row[-1] + 1, left + col[0] : left + col[-1] + 1]
                mx = ((u[region] / EDGE + 1.0) * side - 0.999999) * 0.5
                my = ((-v[region] / EDGE + 1.0) * side - 0.999999) * 0.5
                m1, m2 = cv.convertMaps(
                    np.clip(mx, -1, side).astype("f"), np.clip(my, -1, side).astype("f"), cv.CV_16SC2
                )
                alpha = cv.merge([np.asarray(weight[region], dtype="f")] * 3)
                chunks.append((region, m1, m2, alpha))
            self.faces.append(chunks)

    def blend(self, pictures, report=False):
        if len(pictures) != 6:
            raise ValueError("Six views per time sample are required")
        result = np.zeros(self.shape, "f")
        if report:
            primary = np.zeros(self.shape, "uint8")
            best = np.zeros(self.shape[:2], "f")
            errors = []
        for src, chunks in zip(pictures, self.faces):
            if src is None or src.shape != (self.side, self.side, 3):
                raise ValueError("Corrupt cube face or incorrect resolution")
            for region, m1, m2, alpha in chunks:
                view = cv.remap(src, m1, m2, cv.INTER_CUBIC, borderMode=cv.BORDER_REPLICATE)
                a = alpha[:, :, 0]
                if report:
                    overlap = (best[region] > 0.229) & (a > 0.229)
                    if overlap.any():
                        delta = np.abs(primary[region][overlap].astype("f") - view[overlap].astype("f"))
                        errors.append(delta.mean(axis=1))
                    wins = best[region] < a
                    primary[region][wins] = view[wins]
                    best[region][wins] = a[wins]
                data = cv.multiply(view, alpha, dtype=cv.CV_32F)
                cv.add(result[region], data, dst=result[region])
        if report:
            e = np.concatenate(errors)
            print(
                "coverage 100%, overlap mean / P95 / P99",
                np.round([np.mean(e), *np.quantile(e, [0.95, 0.99])], 3),
                flush=True,
            )
        return cv.convertScaleAbs(result)

    def take(self, path, n, report=False):
        pieces = [cv.imread(str(path / f"{n*6+k:05d}.jpg"), cv.IMREAD_COLOR) for k in range(6)]
        return self.blend(pieces, report)


def ready(path, n, timeout):
    """capture.py renames each face after the JPEG writer closes it."""
    files = [path / f"{n*6+k:05d}.jpg" for k in range(6)]
    due = perf_counter() + timeout
    while True:
        missing = [f.name for f in files if not f.is_file()]
        if not missing:
            return
        if perf_counter() >= due:
            raise RuntimeError(f"Missing faces for frame {n} in {path}: {', '.join(missing)}")
        sleep(0.45)


def render(src, dst, frames, width, check, resume=False, follow=0):
    path = (BUILD / src).resolve()
    dst = (BUILD / dst).resolve()
    if not path.is_relative_to(BUILD.resolve()) or not dst.is_relative_to(BUILD.resolve()) or path == dst:
        raise ValueError("Use distinct scratch folders inside build/tests")
    if not frames:
        frames = range(CUTS[-1]["last"])
    if min(frames) < 0 or max(frames) >= CUTS[-1]["last"] or width < 512 or width % 4:
        raise ValueError("Invalid spherical frame range or width")
    dst.mkdir(exist_ok=True, parents=True)
    if not 0 <= follow <= 3600:
        raise ValueError("Follow timeout must be between zero and one hour per frame")
    ready(path, frames[0], follow)
    test = cv.imread(str(path / f"{frames[0]*6:05d}.jpg"))
    if test is None:
        raise RuntimeError("Missing first face")
    clock = perf_counter()
    frame = Frame(test.shape[0], width)
    for j, n in enumerate(frames):
        out = dst / f"{n:05d}.jpg"
        if resume and out.is_file():
            from PIL import Image

            try:
                with Image.open(out) as existing:
                    if existing.size == (width, width // 2):
                        existing.verify()
                        continue
            except (OSError, ValueError):
                pass
        ready(path, n, follow)
        part = out.with_suffix(".partial.jpg")
        image = frame.take(path, n, check or j % 90 == 0)
        opts = [
            cv.IMWRITE_JPEG_QUALITY,
            99,
            cv.IMWRITE_JPEG_SAMPLING_FACTOR,
            cv.IMWRITE_JPEG_SAMPLING_FACTOR_444,
        ]
        if not cv.imwrite(str(part), image, opts):
            raise IOError(out)
        part.replace(out)
        done = j + 1
        if done % 25 == 0 or done == len(frames):
            print(f"{done}/{len(frames)} {perf_counter()-clock:.2f}s", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("src")
    cli.add_argument("dst")
    cli.add_argument("frames", nargs="*", type=int)
    cli.add_argument("--width", type=int, default=4096)
    cli.add_argument("--check", action="store_true")
    cli.add_argument("--resume", action="store_true")
    cli.add_argument(
        "--follow",
        type=int,
        default=0,
        metavar="SECONDS",
        help="Wait at most this long for each set of six atomic captures",
    )
    cli.add_argument("--start", type=int, help="First spherical frame to include")
    cli.add_argument("--stop", type=int, help="End frame, exclusive")
    args = cli.parse_args()
    if args.start is not None or args.stop is not None:
        if args.frames:
            cli.error("Choose either a half-open range or individual frame numbers.")
        args.frames = range(
            0 if args.start is None else args.start, CUTS[-1]["last"] if args.stop is None else args.stop
        )
        if not args.frames:
            cli.error("Empty frame range")
    render(args.src, args.dst, args.frames, args.width, args.check, args.resume, args.follow)
