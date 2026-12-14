"""Deterministic stereo clip and sample utilities for the shop-window film."""
from pathlib import Path
from fractions import Fraction
from functools import lru_cache
import numpy as np
import soundfile as sf
from scipy import signal, ndimage

ROOT = Path(__file__).resolve().parents[3]
LIB = ROOT / "assets" / "instruments"
OUT = ROOT / "build" / "mix"
OUT.mkdir(exist_ok=True, parents=True)
SR = 48000
DUR = 30.0
TAU = np.pi * 2


def samples(t):
    return int(round(SR * t))


def sec(n):
    return np.arange(n, dtype="float64") / SR


def times(t):
    return sec(samples(t))


def buffer(t=DUR):
    return np.zeros((samples(t), 2), "f")


def rms(x):
    return np.sqrt(np.mean(np.square(x)) + 1e-17)


def scale(x, r):
    return x * (r / rms(x))


def norm(x, r=1):
    return x * (r / (abs(x).max() + 1.0e-12))


def taper(t, attack=0.011, release=0.26):
    return (
        np.sin(np.clip(t / attack, 0, 1) * np.pi * 0.5) ** 2
        * np.sin(np.clip((t[-1] - t) / release, 0, 1) * np.pi * 0.5) ** 2
    )


def window(t, start, end, s=0.17):
    return 0.5 * (np.tanh((t - start) / s) - np.tanh((t - end) / s))


def filt(x, freq, typ="lowpass", n=2, rate=SR):
    return signal.sosfilt(signal.butter(n, freq, typ, fs=rate, output="sos"), x, axis=0).astype("f")


def play(bus, x, start, gain=1.0, pan=0.0):
    pos = samples(start)
    a = max(0, -pos)
    b = min(len(x), len(bus) - pos)
    if a >= b:
        return
    if x.ndim == 1:
        x = x[:, None]
    levels = np.sqrt([1 - pan, 1 + pan]) * gain
    bus[a + pos : b + pos] += x[a:b] * levels[None, :]


def chamber(x, duration=1.74, gain=0.253, lo=162, hi=5720, seed=6393):
    rnd = np.random.default_rng(seed)
    ir = times(duration)
    res = np.zeros_like(x)
    for j in (0, 1):
        spectrum = filt(rnd.standard_normal(len(ir)).astype("f"), [lo, hi], "bandpass")
        bloom = np.sin(np.clip((ir - 0.024) / 0.086, 0, 1) * np.pi * 0.5) ** 2 * np.exp(-6.37 * ir / duration)
        spectrum *= bloom
        spectrum /= np.sqrt(float(spectrum @ spectrum))
        room = signal.oaconvolve(x[:, j] * 0.744 + x[:, 1 - j] * 0.256, spectrum, mode="full")
        res[:, j] = room[: len(x)]
        for k, (d, amount) in enumerate(
            [(0.018, 0.144), (0.032, 0.106), (0.061, 0.087), (0.093, 0.073), (0.121, 0.043)]
        ):
            skip = samples(d + rnd.uniform(-0.003, 0.003))
            res[skip:, j] += x[:-skip, (j + k) % 2] * amount
    return x + gain * res


def limiter(x, peak=0.836):
    win = ndimage.maximum_filter1d(np.max(abs(x), axis=1), samples(0.074))
    env = np.minimum(1.0, peak / np.maximum(0.0001, win))
    env = ndimage.uniform_filter1d(ndimage.uniform_filter1d(env, samples(0.022)), samples(0.041))
    return np.clip(x * env[:, None], -peak, peak)


def write(name, x):
    sf.write(OUT / (name + ".wav"), x, SR, subtype="PCM_24")
    print(name, len(x) / SR, round(float(rms(x)), 5), round(float(abs(x).max()), 4))


def midi(name):
    return 12 * int(name[-1]) + 12 + dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[name[0]]


bank = dict(keys=[], harp=[], bow=[])
for item in sorted(LIB.glob("*.flac")):
    token = item.stem.split("_")
    if token[0] == "KSHarp":
        bank["harp"].append((midi(token[1]) - 0.068, item))
    if token[0] == "Player":
        bank["keys"].append((21 + int(token[-1]) * 2, item))
    if token[0] == "susvib":
        bank["bow"].append((midi(token[1]) + 12, item))


@lru_cache(96)
def sample(inst, number):
    base, path = min(bank[inst], key=lambda b: abs(number - b[0]))
    x, rate = sf.read(path, dtype="float32", always_2d=True)
    ratio = Fraction(SR / rate * 2 ** ((base - number) / 12)).limit_denominator(579)
    data = signal.resample_poly(x, ratio.numerator, ratio.denominator, axis=0)
    data = filt(filt(data, 43, "highpass"), {"keys": 4130, "bow": 2850, "harp": 5400}[inst])
    data = 0.751 * data + 0.249 * data.mean(axis=1, keepdims=True)
    return data * min(0.225 / rms(data[: samples(0.714)]), 0.95 / abs(data).max())


def note(bus, inst, num, when, length, level, pan=0.0):
    x = sample(inst, num)[: samples(length)]
    t = sec(len(x))
    if inst == "bow":
        env = taper(t, min(0.817, length * 0.33), min(1.514, length * 0.436)) * (
            0.913 - 0.087 * np.cos(t * TAU / length)
        )
    else:
        env = taper(t, 0.011 if inst == "keys" else 0.008, min(0.858, length * 0.447)) * np.exp(-t * 0.195)
    play(bus, x * env[:, None], when, level, pan)
