"""Foley and stereo master of 鱼灯亮时. Cue times are contacts in scene time."""
import argparse
import numpy as np
from lanterns import Stage, shopping, room_tone, elevator, bicycle
from room import SR, TAU, buffer, times, taper, play, scale, chamber, limiter, write, filt
from homecoming import LENGTH, compose


class Foley(Stage):
    """Paper fibre and individual, pitched oil pops in a small, shallow pan."""

    def pencil(self, at, dur, pan):
        t = times(dur)
        speed = self.rng.uniform(20, 33)
        ridges = self.hiss(t, 9, 47)
        drag = 0.47 + 0.13 * np.sin(TAU * (speed * t + 1.78 * t * t)) + 0.11 * np.tanh(ridges)
        fibres = self.hiss(t, 1280, 4940) * 0.8 + self.hiss(t, 330, 1240) * 0.43
        energy = taper(t, 0.024, dur * 0.37) * (0.61 + 0.39 * np.sin(np.pi * t / dur))
        self.lay(at, fibres * drag * energy, 0.018, pan)
        self.wood(at - 0.004, self.rng.uniform(462, 591), 0.025, pan, 2.4)

    def sizzle(self, at, dur):
        t = times(dur)
        oil = 0.53 * self.hiss(t, 1753, 7073) + 0.38 * self.hiss(t, 418, 1850)
        oil *= taper(t, 0.21, 0.527) * (
            0.764 + 0.084 * np.sin(t * 19.9) + 0.083 * np.cos(t * 32.5) + 0.067 * np.sin(t * 4.11)
        )
        play(self.bed, scale(oil, 0.0087 if dur > 2 else 0.0058), at, 1, 0.063)
        for when in self.rng.uniform(0.145, dur - 0.17, round(54 * dur)):
            z = t[: self.rng.integers(641, 2150)]
            f = self.rng.uniform(774, 3917)
            crunch = 0.69 * self.rng.standard_normal(len(z)) + 0.53 * np.sin(TAU * f * z * (1.2 + 7 * z))
            click = crunch * np.exp(-z * self.rng.uniform(153, 613)) * taper(z, 0.000109, 0.008)
            level = self.rng.uniform(0.003, 0.012) + 0.035 * self.rng.random() ** 9
            self.lay(at + when, click, level, self.rng.uniform(-0.4, 0.39))


def joinery(s, start, duration, position=0, wood=1):
    """Sketch and seat a structure, then let the street take over."""
    for i in range(3):
        s.pencil(
            start + duration * ((0.027, 0.081, 0.154)[i]),
            (0.116, 0.183, 0.225)[i],
            position - 0.162 + i * 0.14,
        )
    s.sweep(start + duration * 0.064, duration * 0.543, 0.032, position)
    for k, u in enumerate((0.271, 0.444, 0.583, 0.689, 0.854)):
        s.wood(
            start + u * duration,
            [152, 211, 182, 363, 443][k],
            [0.041, 0.053, 0.024, 0.043, 0.042][k] * wood,
            position + (0.08 if k % 2 else -0.077),
            1.41,
        )
    s.thud(start + 0.433 * duration, 97, 0.029 * wood)
    s.rub(start + duration * 0.575, 0.222, (362, 3862), 0.022 * wood, position)


def shower(s, start, end):
    s.ambient("drip", start, end - start, 0.0126, 2.488, hi=6180, att=1.39, rel=1.69)
    for t in np.sort(s.rng.uniform(start + 0.48, end - 0.43, 67)):
        strength = 0.34 + 0.66 * np.sin(np.pi * (t - start) / (end - start))
        s.bead(
            t, s.rng.uniform(507, 2081), strength * s.rng.uniform(0.008, 0.035), s.rng.uniform(-0.84, 0.79)
        )
    s.bead(start + 1.087, 806, 0.051, 0.151)
    s.bead(start + 1.327, 668, 0.037, -0.08)


def letter(s):
    room_tone(s, 13.84, 4.97)
    s.rub(14.27, 1.191, (725, 3197), 0.029, -0.074, 0.57)
    for j in range(11):
        s.wood(
            14.56 + 0.073 * j + s.rng.uniform(-0.021, 0.019),
            s.rng.uniform(683, 1247),
            0.014 if j not in [1, 4, 8] else 0.021,
            0.078 - 0.021 * j,
            2.28,
        )
    s.rub(15.294, 0.203, (853, 6531), 0.025, -0.114, 0.071)
    s.rub(14.79, 0.741, (227, 651), 0.023, 0.127, 0.39)
    s.wood(15.568, 667, 0.047, -0.147)
    # The roller, the rubber foot on the card, and the return spring.
    s.rub(16.164, 0.263, (233, 1807), 0.055, 0.123, 0.477)
    s.wood(16.366, 618, 0.071, 0.156, 1.21)
    s.thud(16.464, 121, 0.149)
    s.wood(16.470, 237, 0.154, 0.085, 0.94)
    s.rub(16.476, 0.086, (650, 5163), 0.105, 0.147, 0.059)
    s.ring(16.486, 1174, 0.047, 0.164, 13.6, "nickel")
    s.rub(16.645, 0.376, (346, 1925), 0.042, 0.132, 0.158)
    s.wood(16.956, 498, 0.047, 0.113)
    s.wood(17.052, 329, 0.051, 0.118)


def kitchen(s):
    room_tone(s, 39.52, 16.24, 116.54)
    s.ambient("kitchen", 38.6, 17.61, 0.0103, 1.162, hi=4883, att=1.71, rel=1.14)
    s.ring(41.86, 1471, 0.035, 0.209, 8.32)
    s.rub(41.736, 0.449, (462, 2875), 0.067, -0.17)
    s.thud(42.179, 171, 0.065)
    s.ring(42.197, 1554, 0.082, -0.09, 7.54, "glass")
    s.ring(42.242, 2376, 0.026, -0.116, 11.25, "glass")
    s.rub(42.227, 0.425, (831, 4832), 0.039, -0.113)
    for j, at in enumerate((43.269, 43.937, 44.351, 45.019)):
        pan = (-0.11, 0.133, 0.21, -0.086)[j]
        s.wood(at, 369 - j * 29, 0.034, pan, 2.46)
        s.thud(at + 0.003, 104 + 7 * j, 0.041)
        s.ring(at + 0.009, 1294 + 31 * j, 0.019, pan, 15.641, "glass")
    s.ring(46.374, 1276, 0.024, 0.249, 6.38)
    s.wood(48.738, 179, 0.051, -0.182)
    s.ring(48.759, 717, 0.052, -0.072, 7.851, "nickel")
    s.sizzle(49.351, 6.166)
    for j in range(11):
        at = 49.701 + j * 0.166 + s.rng.uniform(0.021, 0.081)
        s.bead(at, s.rng.uniform(400, 1436), s.rng.uniform(0.016, 0.038), s.rng.uniform(-0.35, 0.34))
    s.ring(51.654, 819, 0.039, -0.137, 8.92, "nickel")
    s.rub(52.251, 0.483, (616, 4167), 0.078, 0.073)
    s.ring(52.616, 737, 0.087, 0.118, 10.934, "nickel")
    s.sweep(52.673, 0.519, 0.047)
    s.thud(53.272, 134, 0.072)
    s.rub(53.296, 0.49, (1806, 7471), 0.058, 0.103, 0.126)
    s.sizzle(53.241, 1.416)
    s.wood(54.241, 266, 0.041, 0.13)
    s.ring(54.263, 723, 0.041, 0.232, 12.55, "nickel")


def reunion(s):
    room_tone(s, 84.583, 9.34, 100.19)
    s.ambient("street", 84.56, 9.38, 0.0053, 3.5, hi=2315, att=1.5, rel=1.36)
    for i in range(4):
        s.wood(85.492 + 0.381 * i, 295 + 21 * i, 0.033, -0.27 + 0.149 * i)
    for j, (at, n) in enumerate(((86.554, 1724), (86.919, 1649), (87.363, 1313), (87.651, 1841))):
        s.thud(at, 170, 0.026)
        s.ring(at + 0.011, n, 0.033, -0.223 + 0.109 * j, 7.381, "glass")
    for i in range(2):
        s.rub(87.248 + i * 0.847, 0.886, (462, 3277), 0.029, 0.261 - 0.516 * i, 0.252)
    s.wood(89.22, 599, 0.045, 0.114)
    s.wood(89.304, 719, 0.031, 0.122)
    s.ring(90.303, 1926, 0.029, -0.197, 8.21, "glass")


def streets():
    s = Foley(19340912)
    s.bed, s.close = buffer(LENGTH), buffer(LENGTH)
    s.ambient("street", 0, 5.44, 0.009, 2.921, hi=4477, att=0.71, rel=0.99)
    s.ambient("street", 4.31, 10.71, 0.0075, 8.617, hi=2919, att=0.72, rel=1.22)
    s.ambient("street", 17.96, 15.94, 0.0123, 3.758, hi=3966, att=0.926, rel=2.209)
    joinery(s, 4.5, 5.36, -0.135)
    s.wood(9.389, 291, 0.032, 0.267)
    letter(s)
    joinery(s, 18.5, 5.23, 0.06, 0.86)
    bicycle(s, 24.239)
    shower(s, 27.19, 41.93)
    joinery(s, 32.5, 4.81, -0.08, 0.81)
    s.wood(36.52, 328, 0.056, 0.14)
    s.wood(36.708, 253, 0.058, -0.12)
    kitchen(s)
    shower(s, 55.292, 63.675)
    s.ambient("street", 55.071, 11.412, 0.0094, 2.572, hi=3355, att=1.46, rel=1.1)
    joinery(s, 55.5, 5.86, 0.034, 1.13)
    joinery(s, 65.5, 4.818, -0.094, 0.86)
    shopping(s, 65.821, 79.817, 84.993)
    elevator(s, 70.683, 72.457)
    joinery(s, 74, 3.461, 0.041, 0.71)
    s.ring(77.269, 1174.66, 0.026, -0.169, 4.96, "glass")
    s.rub(80.711, 0.59, (1146, 4104), 0.02, 0.139, 0.31)
    s.ring(81.571, 1760, 0.024, 0.137, 3.51, "glass")
    reunion(s)
    # The centre is drawn first, then three separate roof landings.
    s.pencil(93.169, 0.34, -0.226)
    s.pencil(93.664, 0.237, 0.117)
    s.pencil(94.116, 0.261, -0.121)
    s.sweep(93.794, 3.742, 0.059, -0.041)
    for i, n in enumerate((147, 165, 221, 294)):
        s.wood(94.33 + i * 0.618, n, 0.048, -0.123 + i * 0.097)
    for j, at in enumerate((97.893, 98.941, 100.009)):
        s.thud(at, 104 + 7 * j, 0.083)
        s.wood(at + 0.009, 237 + 29 * j, 0.064, -0.109 + 0.093 * j)
    s.sweep(99.833, 2.897, 0.052, 0.09)
    s.ambient("street", 98.16, 21.84, 0.0093, 5.741, hi=4136, att=4.55, rel=1.87)
    s.ambient("drip", 107.427, 8.439, 0.0038, 3.228, hi=2600, att=1.78, rel=2.23)
    s.bead(109.099, 856, 0.032, 0.456)
    s.bead(109.603, 719, 0.021, 0.386)
    s.ring(113.96, 1318.51, 0.019, -0.214, 3.16, "nickel")
    s.ring(117.755, 1174.66, 0.021, -0.027, 3.17, "glass")
    return s.bed + chamber(s.close, 1.257, 0.235, 152, 5871)


def main():
    parser = argparse.ArgumentParser(description="Compose the two-minute street soundtrack")
    parser.add_argument("--stems", action="store_true", help="Write separate music and ambience stems")
    args = parser.parse_args()
    music, life = compose(), streets()
    if args.stems:
        write("return-music", music)
        write("return-foley", life)
    stereo = scale(filt(music + life, 44, "highpass"), 0.141)
    stereo *= taper(times(LENGTH), 0.041, 1.251)[:, None]
    assert np.isfinite(stereo).all() and stereo.shape == (SR * LENGTH, 2)
    write("return", limiter(stereo, 0.813))


if __name__ == "__main__":
    main()
