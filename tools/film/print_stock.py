"""Small correction on top of the renderer's display-referred film curve.
The contact print, the delivery file and the clean master all share it."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from functools import lru_cache

ROOT = Path(__file__).resolve().parents[2]
PRINT = ROOT / "build" / "print"
PRINT.mkdir(exist_ok=True, parents=True)
GRID = 41


def smooth(a, b, x):
    v = np.clip((x - a) / (b - a), 0.0, 1.0)
    return v * v * (3.0 - 2.0 * v)


def emulsion(rgb, amount=1):
    y = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype="f")
    dark = 1.0 - smooth(0.067, 0.436, y)
    shoulder = smooth(0.573, 0.992, y)
    light = smooth(0.074, 0.51, y) * (1.0 - smooth(0.761, 0.983, y))
    # Lift the part of the face under the eaves. Keep the darkest floor tile dark.
    curve = np.interp(
        y,
        [0, 0.043, 0.112, 0.186, 0.31, 0.56, 0.742, 0.895, 1],
        [0.005, 0.04, 0.108, 0.188, 0.324, 0.578, 0.753, 0.901, 0.994],
    )
    color = rgb - y[..., None]
    chroma = np.max(rgb, axis=-1) - np.min(rgb, axis=-1)
    sat = 1.038 + 0.068 * (1.0 - smooth(0.04, 0.329, chroma)) * light - 0.062 * shoulder
    sat += 0.045 * smooth(0.01, 0.22, rgb[..., 1] - rgb[..., 0])
    c = curve[..., None] + color * sat[..., None]
    c += dark[..., None] * np.array([-0.0025, 0.0023, 0.0041])
    c += shoulder[..., None] * np.array([-0.0041, 0.0014, 0.0084])
    c += light[..., None] * np.array([0.0008, 0.0021, 0.0011])
    return np.clip(rgb + (c - rgb) * amount, 0.0, 1.0)


@lru_cache(4)
def table(amount=1):
    b, g, r = np.mgrid[:GRID, :GRID, :GRID].astype("f") / (GRID - 1)
    values = emulsion(np.stack([r, g, b], axis=-1), amount)
    return values.reshape(-1, 3)


def cube(amount=1):
    dst = PRINT / "tungsten.cube"
    with dst.open("w", encoding="ascii") as f:
        f.write(f"LUT_3D_SIZE {GRID}\n")
        np.savetxt(f, table(amount), fmt="%.7f")
    return dst


def apply(im, amount=1.0):
    exp = ImageFilter.Color3DLUT(GRID, table(amount).ravel())
    return im.convert("RGB").filter(exp)


def sample():
    w, h = 242, 430
    base = ROOT / "build" / "tests"
    frames = [144, 214, 379, 430, 465, 560, 744, 880]
    out = Image.new("RGB", (w * 8, h * 3))
    for i, n in enumerate(frames):
        files = [base / key / f"{n:05d}.jpg" for key in ("final-4k", "trial-4k", "proof-e", "proof-d")]
        shot = Image.open(next(p for p in files if p.exists())).resize((w, h), Image.Resampling.LANCZOS)
        for j, a in enumerate((0, 1.0, 1.91)):
            out.paste(apply(shot, a), (w * i, h * j))
    out.save(PRINT / "grade.jpg", quality=97, subsampling=0)


if __name__ == "__main__":
    cube()
    sample()
