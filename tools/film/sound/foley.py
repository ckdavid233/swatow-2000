"""Spot effects in seconds. Attacks follow contacts in the WebGPU edit."""
from functools import lru_cache
import numpy as np
import soundfile as sf
from room import ROOT, SR, TAU, buffer, samples, times, sec, taper, filt, norm, scale, play, chamber, window


class Stage:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.close = buffer()
        self.bed = buffer()

    def hiss(self, t, lo, hi):
        return scale(filt(self.rng.standard_normal(len(t), dtype="f"), [lo, hi], "bandpass"), 1)

    def lay(self, at, sound, level, pan=0):
        play(self.close, norm(sound), at, level, pan)

    def wood(self, when, base, level, pan=0.0, soft=1):
        t = times(0.236)
        x = sum(
            w * np.exp(-t * b * soft) * np.sin(TAU * f * base * t)
            for f, w, b in [(1, 0.92, 42), (2.61, 0.42, 55), (6.11, 0.289, 82), (7.98, 0.133, 97)]
        )
        x += self.hiss(t, 430, 6200) * (1.053 * np.exp(-t * 207) + 0.227 * np.exp(-t * 63))
        self.lay(when, x * taper(t, 0.00072, 0.051), level, pan)

    def ring(self, when, base, level, pan=0.0, decay=5.0, kind="china"):
        t = times(min(2.41, 6.41 / decay))
        choices = {
            "china": [(1, 0.83, 1), (1.68, 0.6, 1.52), (2.78, 0.22, 2.56), (3.86, 0.12, 2.78)],
            "nickel": [
                (1, 0.94, 1),
                (1.014, 0.34, 1.22),
                (2.711, 0.26, 1.8),
                (3.72, 0.225, 2.41),
                (5.083, 0.137, 3.41),
            ],
            "glass": [(1, 0.94, 1), (1.72, 0.193, 1.6), (2.168, 0.32, 1.99), (4.17, 0.071, 3.2)],
        }
        x = sum(amp * np.sin(TAU * base * f * t) * np.exp(-t * d * decay) for f, amp, d in choices[kind])
        x += 0.296 * self.hiss(t, 570, 7100) * np.exp(-t * 191)
        self.lay(when, x * taper(t, 0.00119, 0.113), level * 0.719, pan)

    def rub(self, at, dur, frange, level, pan=0, attack=0.22):
        t = times(dur)
        x = self.hiss(t, *frange) * taper(t, dur * attack, dur * (1 - attack))
        self.lay(at, x, level, pan)

    def bead(self, at, base, level, pan=0.0):
        t = times(0.161)
        body = np.sin(TAU * base * t * (1 - 0.162 * np.exp(-t * 71))) * np.exp(-t * 106)
        hiss = self.hiss(t, 732, 6160) * np.exp(-114 * t)
        self.lay(at, (0.672 * body + 0.684 * hiss) * taper(t, 0.00083, 0.04), level, pan)

    @staticmethod
    @lru_cache(4)
    def background(name):
        x, sr = sf.read(ROOT / "assets" / "audio" / (name + ".mp3"), always_2d=True, dtype="float32")
        assert sr == SR
        return x

    def ambient(self, name, start, dur, rms, offset=0.0, pan=0.0, hi=9000, att=0.344, rel=0.61):
        t = times(dur)
        data = self.background(name)
        x = data[(np.arange(len(t)) + samples(offset)) % len(data)]
        x = filt(x, [76, hi], "bandpass") * taper(t, att, rel)[:, None]
        play(self.bed, scale(x, rms), start, 1.0, pan)

    def sweep(self, at, dur, amount, pan=0.0):
        t = times(dur)
        u = t / dur
        air = self.hiss(t, 350, 2700)
        low = self.hiss(t, 73, 739)
        x = (air * (1 - u) * 0.47 + low * (0.21 + 0.82 * u)) * taper(t, dur * 0.63, dur * 0.37)
        self.lay(at, x, amount * 0.773, pan)

    def pencil(self, at, dur, pan):
        t = times(dur)
        rough = 0.68 + 0.19 * np.sin(t * TAU * 62) + 0.13 * np.cos(t * TAU * 124)
        x = self.hiss(t, 3780, 10950) * rough + self.hiss(t, 860, 2600) * 0.567
        self.lay(at, x * taper(t, 0.019, min(0.044, 0.4 * dur)), 0.031, pan)

    def thud(self, at, base, amount):
        t = times(0.67)
        fundamental = np.sin(TAU * base * t * (1.0 + 0.213 * np.exp(-t * 38))) * np.exp(-t * 10.7)
        friction = 0.43 * self.hiss(t, 88, 499) * np.exp(-47 * t)
        self.lay(at, (fundamental + friction) * taper(t, 0.002, 0.19), amount)

    def drawing(self):
        for s, d, p in [
            (0, 0.164, -0.333),
            (0.184, 0.14, 0.116),
            (0.367, 0.193, 0.294),
            (0.594, 0.143, -0.103),
        ]:
            self.pencil(s, d, p)
        self.ambient("street", 0.0, 5.37, 0.00437, 1.578, hi=1297, att=0.893, rel=0.771)
        for j, (at, f, p) in enumerate(
            [
                (0.731, 157, -0.21),
                (1.421, 186, 0.16),
                (2.378, 219, -0.103),
                (2.921, 245, 0.119),
                (3.469, 293, 0.04),
            ]
        ):
            self.sweep(at - 0.321, 0.354, 0.077 if j > 1 else 0.044, p)
            self.thud(at, 73.42 if j < 3 else 97.999, 0.174 if j < 3 else 0.152)
            self.wood(at, f, 0.164, p)
            self.wood(at + 0.038, f * 1.26, 0.071, p - 0.123)
            if j >= 2:
                self.ring(at + 0.027, 1252 + (j - 1) * 186, 0.032, p, 12.83)
        self.sweep(3.611, 0.867, 0.108, -0.104)
        for j in range(11):
            self.wood(3.474 + j * 0.062, 309 + j * 61, 0.037 - 0.0012 * j, -0.47 + 0.091 * j, 1.421)

    def streets(self):
        self.ambient("street", 3.747, 4.762, 0.0149, 4.433, hi=7230, att=0.611, rel=0.694)
        # One muted freewheel and a double bell pass the shop, then the
        # outside sound is screened by the entrance and the stairwell.
        for j in range(23):
            u = j / 22
            self.wood(
                4.91 + u * 1.874,
                1120 + 88 * np.sin(u * 17),
                0.021 * (0.4 + 0.66 * np.sin(u * np.pi)),
                0.73 - 1.42 * u,
                3.41,
            )
        for s, f, a in [(5.812, 1547, 0.064), (5.939, 1552, 0.051)]:
            self.ring(s, f, a, 0.27, 4.819, "nickel")
        self.ambient("street", 7.633, 7.34, 0.00623, 2.464, hi=1254)
        t = times(5.644)
        fan = self.hiss(t, 91, 319) * (0.73 + 0.22 * np.sin(t * TAU * 3.87))
        fan += 0.15 * np.sin(t * TAU * 99.63 + 0.71 * np.sin(t * 4.21))
        play(self.bed, fan * taper(t, 0.832, 0.628), 7.606, 0.0049, 0.26)
        self.ring(8.016, 1266, 0.033, 0.27, 11.07, "glass")
        self.wood(8.412, 427, 0.042, -0.36)
        self.wood(9.37, 374, 0.083, 0.17)
        self.ring(9.541, 783.991, 0.128, 0.023, 3.37, "nickel")
        self.ring(9.573, 1569.1, 0.035, 0.089, 5.369, "nickel")
        for start, dur in [(9.584, 0.922), (10.724, 0.59)]:
            t = times(dur)
            u = t / dur
            friction = self.hiss(t, 89, 671) + 0.359 * self.hiss(t, 1554, 5452)
            whine = np.sin(TAU * 153 * t + 13 * np.sin(4.64 * u))
            body = (friction + whine * 0.326) * taper(t, 0.146, 0.232)
            self.lay(start, body, 0.052, -0.112)
            self.wood(start + 0.006, 252, 0.066, -0.132)
            self.wood(start + dur - 0.052, 189, 0.107, 0.21)
            self.ring(start + dur - 0.023, 691, 0.039, 0.167, 17.41, "nickel")
        self.sweep(11.616, 0.419, 0.043, 0.216)
        self.ring(12.031, 1978, 0.041, -0.229, 5.47, "glass")
        self.ring(12.382, 1479, 0.031, 0.21, 6.76, "glass")

    def sizzle(self, start, dur):
        t = times(dur)
        bed = self.hiss(t, 2806, 12560) * 0.62 + self.hiss(t, 431, 2318) * 0.398
        bed *= 0.79 + 0.136 * np.sin(17.5 * t) + 0.116 * np.cos(31.3 * t)
        for j in range(671):
            lo = self.rng.integers(0, len(t) - 1753)
            tail = t[: self.rng.integers(78, 1750)]
            speed = self.rng.uniform(295.0, 1334.0)
            center = self.rng.uniform(1193, 7053)
            tap = (
                0.141 * np.sin(TAU * center * tail) + 0.859 * self.rng.standard_normal(len(tail))
            ) * np.exp(-tail * speed)
            bed[lo : lo + len(tap)] += tap * self.rng.uniform(0.332, 3.12)
        play(self.bed, scale(bed * taper(t, 0.221, 0.411), 0.0148), start, 1, 0.08)

    def kitchens(self):
        self.ambient("street", 12.762, 2.934, 0.0109, 7.825, hi=5942)
        self.ambient("kitchen", 13.521, 6.33, 0.0102, 5.78, hi=5418)
        self.wood(14.412, 329, 0.077, 0.242)
        self.ring(14.87, 695, 0.098, -0.257, 12.2, "nickel")
        self.rub(14.865, 0.414, (426, 3451), 0.087, -0.327)
        self.rub(15.1, 1.26, (1600, 9870), 0.051, 0.231, 0.18)
        for j in range(59):
            self.bead(
                15.086 + self.rng.random() * 1.311,
                self.rng.uniform(727, 2714),
                self.rng.uniform(0.007, 0.030),
                self.rng.uniform(-0.29, 0.31),
            )
        self.ring(16.47, 1468, 0.102, 0.129, 6.27)
        self.wood(16.443, 262, 0.16, 0.14)
        self.ring(16.556, 2127, 0.072, 0.117, 12.806)
        self.wood(17.074, 634, 0.041, -0.21)
        self.wood(17.685, 727, 0.091, 0.19)
        self.wood(17.738, 1212, 0.092, 0.07)
        self.rub(17.839, 1.153, (825, 4413), 0.051, 0.091)
        for t in [17.937, 18.224, 18.792]:
            self.bead(t, 1252, 0.041, -0.189)
        self.ambient("drip", 19.163, 2.4, 0.01681, 1.37, hi=6231)
        self.ambient("street", 19.087, 5.966, 0.00734, 11.638, hi=2945)
        self.sizzle(20.623, 2.451)
        self.rub(20.918, 0.42, (945, 5488), 0.102, -0.2)
        self.ring(21.196, 672, 0.081, -0.156, 14.52, "nickel")
        self.sweep(21.24, 0.482, 0.055, 0.101)
        self.thud(22.119, 142, 0.084)
        self.ring(22.118, 829, 0.064, 0.093, 11.46, "nickel")
        self.wood(22.652, 736, 0.093, 0.167)
        self.ring(22.74, 1366, 0.051, 0.217, 12.03)
        self.bead(24.013, 546, 0.065, -0.221)
        self.bead(24.693, 757, 0.073, 0.174)
        self.bead(24.708, 1207, 0.052, 0.212)

    def toys(self):
        self.wood(24.974, 426, 0.073, -0.21)
        for i in range(15):
            u = i / 14
            self.wood(
                24.967 + 0.456 * u, 1358 + 94 * np.cos(i * 0.421), 0.024 + 0.016 * u, -0.347 + 0.317 * u, 2.94
            )
        t = times(2.447)
        roll = self.hiss(t, 158, 391) + 0.33 * self.hiss(t, 1212, 2192)
        roll *= (0.824 + 0.161 * np.sin(t * TAU * 13.13) + 0.231 * np.cos(t * TAU * 6)) * taper(
            t, 0.413, 0.654
        )
        play(self.bed, scale(roll, 0.00687), 25.0, 1.0, 0.149)
        for i in range(22):
            self.wood(25.227 + i * 0.0841, 848, 0.015, -0.41 + 0.765 * i / 22, 2.22)
        self.ambient("drip", 26.783, 3.217, 0.01109, 6.32, hi=7731, att=0.707, rel=0.374)
        self.ambient("street", 26.728, 3.272, 0.0116, 8.76, hi=5674, rel=0.511)
        for t in [27.614, 27.983, 28.52, 29.016, 29.353]:
            self.bead(
                t, self.rng.uniform(715, 1513), self.rng.uniform(0.023, 0.057), self.rng.uniform(-0.67, 0.58)
            )

    def mix(self):
        self.drawing()
        self.streets()
        self.kitchens()
        self.toys()
        return chamber(self.close, 1.162, 0.214, 116, 6230, seed=211) + self.bed
