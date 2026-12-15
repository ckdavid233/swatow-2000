"""Original score for the landscape edit and its level-horizon companion.

Twelve bars, 96 bpm. A small rise by a tone and minor third is answered
by its retrograde in the warped glass. No borrowed melody or external track.
"""
import numpy as np
from room import buffer, chamber, filt, limiter, note, play, scale, taper, times, TAU, window, write
from motif import tine
from foley import Stage


def score():
    keys, gut, strings, brass = [buffer() for _ in range(4)]
    rand = np.random.default_rng(301177)
    # Let the bass settle on D only once the three roofs have fallen in.
    progress = [
        ((45, 52, 59, 62), 0.58),
        ((38, 45, 54, 64), 0.96),
        ((47, 54, 62, 69), 0.92),
        ((43, 50, 59, 62), 0.78),
        ((42, 50, 57, 64), 0.82),
        ((40, 47, 55, 62), 0.80),
        ((45, 52, 59, 62), 0.97),
        ((42, 50, 57, 64), 0.74),
        ((47, 54, 62, 69), 0.67),
        ((43, 50, 59, 62), 0.72),
        ((45, 52, 59, 62), 0.87),
        ((38, 45, 54, 64, 69), 1.012),
    ]
    beat = 60 / 96
    for j, (pitches, vol) in enumerate(progress):
        t0 = 0.036 + j * beat * 4
        for k, n in enumerate(pitches):
            at = t0 + [0, 0.099, 0.276, 0.597, 0.798][k] + rand.uniform(-0.011, 0.011)
            note(
                keys,
                "keys",
                n,
                at,
                3.507 - k * 0.18,
                [0.1, 0.061, 0.047, 0.028, 0.023][k] * vol,
                k * 0.106 - 0.213,
            )
        if j in (2, 3, 4, 5, 6, 9, 10):
            # Quiet response on the off beats. The last note before the bell is a rest.
            for k, n in enumerate((pitches[1] + 12, pitches[2], pitches[1] + 12, pitches[3])):
                if k == 1 and j in (4, 9, 10):
                    continue
                at = t0 + beat * (0.5, 0.969, 2.471, 3.48)[k] + rand.uniform(-0.012, 0.012)
                note(gut, "harp", n, at, 1.56, [0.024, 0.029, 0.035, 0.025][k] * vol, 0.197 + 0.093 * k)
        if j:
            note(
                strings,
                "bow",
                pitches[0] + (12 if pitches[0] < 43 else 0),
                t0 - 0.378,
                3.41,
                0.052 * vol,
                -0.216,
            )
        if j in (1, 2, 5, 6, 9, 10, 11):
            note(
                strings,
                "bow",
                pitches[2] + (12 if pitches[2] < 56 else 0),
                t0 - 0.246,
                3.195,
                0.021 * vol,
                0.36,
            )
    # Attacks in seconds allow for the separate toy, cup and door cues.
    air = [
        (0.103, 69, 0.77, 0.83),
        (0.69, 66, 0.73, 0.59),
        (1.184, 64, 0.65, 0.53),
        (1.752, 62, 0.97, 0.82),
        (2.338, 64, 0.80, 0.61),
        (2.936, 69, 1.47, 0.97),
        (4.092, 66, 1.02, 0.74),
        (4.697, 64, 0.72, 0.57),
        (5.028, 62, 1.62, 0.87),
        (6.295, 59, 0.82, 0.61),
        (6.914, 62, 0.92, 0.71),
        (7.503, 64, 1.52, 0.84),
        (8.728, 62, 0.89, 0.60),
        (9.309, 59, 0.83, 0.55),
        (9.708, 57, 0.64, 0.57),
        (10.028, 62, 1.089, 0.87),
        (10.681, 64, 0.90, 0.72),
        (11.282, 66, 1.221, 0.78),
        (12.513, 69, 1.008, 0.68),
        (13.149, 67, 0.78, 0.54),
        (13.783, 64, 0.86, 0.75),
        (14.428, 62, 0.77, 0.52),
        (14.728, 59, 0.55, 0.48),
        (15.038, 64, 1.558, 0.88),
        (16.195, 62, 1.21, 0.68),
        (16.825, 57, 1.227, 0.53),
        (18.432, 57, 0.95, 0.53),
        (18.986, 62, 1.08, 0.62),
        (19.611, 66, 0.864, 0.72),
        (20.021, 69, 1.07, 0.87),
        (20.744, 71, 0.892, 0.68),
        (21.296, 74, 1.084, 0.78),
        (22.069, 71, 0.918, 0.72),
        (22.639, 69, 0.795, 0.63),
        (23.174, 66, 0.782, 0.54),
        (23.678, 62, 1.351, 0.87),
        (24.374, 64, 0.871, 0.55),
        (25.026, 69, 1.552, 0.88),
        (25.934, 66, 0.772, 0.64),
        (26.305, 64, 0.895, 0.65),
        (26.916, 62, 0.717, 0.56),
        (27.516, 62, 2.369, 0.82),
        (27.854, 69, 1.731, 0.44),
        (28.246, 74, 1.464, 0.352),
    ]
    for j, (at, n, d, vol) in enumerate(air):
        pick = at < 2.7 or 9.6 < at < 14.8 or 19.55 < at < 23.6
        note(
            gut if pick else keys,
            "harp" if pick else "keys",
            n,
            at,
            d + 0.437,
            (0.116 if pick else 0.13) * vol,
            0.121 if pick else -0.084,
        )
        if 2.92 < at < 6.2 or 15 < at < 16.27 or 23.67 < at < 28.19:
            note(gut, "harp", n + 12, at + 0.037, d + 0.176, 0.026 * vol, 0.311)
    for at, n, vol in [
        (1.774, 74, 0.31),
        (2.367, 76, 0.273),
        (2.973, 81, 0.381),
        (19.536, 78, 0.603),
        (20.009, 81, 0.819),
        (20.763, 83, 0.684),
        (21.32, 86, 0.701),
        (22.096, 83, 0.583),
        (22.644, 81, 0.527),
        (23.159, 78, 0.484),
        (23.693, 74, 0.709),
        (24.399, 76, 0.558),
        (25.034, 81, 0.704),
        (27.54, 74, 0.57),
        (28.27, 86, 0.247),
    ]:
        tine(brass, n, at, 0.046 * vol, 1.795, 0.216 if at < 21.62 else -0.201)
    pre = chamber(keys + gut + strings, 2.748, 0.358, 117, 5220) + chamber(brass, 1.832, 0.365, 226, 6412)
    t = times(30)
    return scale(filt(pre * taper(t, 0.082, 1.32)[:, None], 46, "highpass"), 0.0551)


def bicycle(s, at):
    for j in range(29):
        u = j / 28
        s.wood(
            at + u * 1.987, 946 + u * 117, 0.012 * (0.413 + 0.67 * np.sin(u * np.pi)), 0.752 - 1.441 * u, 3.71
        )
    s.ring(at + 0.716, 1433, 0.066, 0.192, 4.92, "nickel")
    s.ring(at + 0.876, 1430, 0.051, 0.07, 5.41, "nickel")


def elevator(s, begin, end):
    s.wood(begin - 0.318, 379, 0.063, 0.12)
    s.ring(begin - 0.183, 739.99, 0.119, 0.148, 3.46, "nickel")
    s.ring(begin - 0.161, 1478.1, 0.034, 0.132, 4.24, "nickel")
    s.wood(begin, 231, 0.085, 0.184)
    s.rub(begin - 0.029, end - begin + 0.083, (213, 1371), 0.068, 0.15, 0.267)
    s.rub(begin + 0.04, end - begin - 0.015, (998, 2360), 0.035, 0.126, 0.376)
    s.wood(end - 0.041, 183, 0.089, 0.116)
    s.ring(end - 0.022, 703, 0.041, 0.129, 14.46, "nickel")


def room_tone(s, start, length, frequency=98.76):
    t = times(length)
    fan = s.hiss(t, 83, 314) * (0.884 + 0.151 * np.sin(t * TAU * 3.141))
    fan += 0.37 * np.sin(t * TAU * frequency + 0.85 * np.sin(t * 4.4))
    play(s.bed, fan * taper(t, 0.471, 0.746), start, 0.00406, 0.179)


def shopping(s, start, glass, leave):
    s.ambient("street", start, leave - start + 0.123, 0.00519, 3.742, hi=1116, att=0.327, rel=0.931)
    room_tone(s, start, leave - start)
    # A quiet shift from the bright sales floor to the plaster-lined stair.
    s.ring(start + 0.46, 1224, 0.041, 0.213, 10.55, "glass")
    for j in range(4):
        at = glass - 2.47 + j * 0.559
        s.thud(at, 135 + 4 * j, 0.036)
        s.rub(at + 0.011, 0.202, (306, 2157), 0.028, -0.23 + j * 0.146)
        s.wood(at + 0.052, 266 + 14 * j, 0.039, 0.13, 0.954)
    s.sweep(glass - 0.36, 0.478, 0.05, -0.173)
    s.ring(glass + 0.325, 1174.68, 0.022, -0.117, 5.02, "glass")
    s.rub(glass + 1.052, 0.589, (653, 3661), 0.022, 0.217, 0.56)


def rain(s, at):
    s.ambient("drip", at, 30 - at, 0.0105, 3.746, hi=5080, att=0.689, rel=0.689)
    s.ambient("street", at - 0.3, 30.3 - at, 0.0096, 4.457, hi=3128, att=0.719, rel=0.635)
    for j in range(41):
        t = at + s.rng.random() * (29.64 - at)
        s.bead(t, s.rng.uniform(522, 1954), s.rng.uniform(0.006, 0.021), s.rng.uniform(-0.78, 0.78))
    s.bead(at + 0.913, 939, 0.054, 0.23)
    s.bead(at + 1.119, 817, 0.032, -0.269)


def wide(s):
    s.ambient("street", 0, 5.617, 0.00473, 1.582, hi=1237, att=0.871, rel=0.85)
    for at, d, p in [
        (0.036, 0.167, -0.288),
        (0.279, 0.174, -0.038),
        (0.52, 0.189, 0.166),
        (0.787, 0.113, 0.217),
    ]:
        s.pencil(at, d, p)
    for j, (at, n, x) in enumerate(
        [
            (0.647, 145, -0.226),
            (1.178, 184, 0.133),
            (1.767, 221, -0.081),
            (2.367, 294, 0.133),
            (2.966, 370, 0.012),
        ]
    ):
        s.sweep(at - 0.259, 0.325, 0.048 if j < 2 else 0.073, x)
        s.thud(at, 73.416 if j != 4 else 97.998, 0.138 if j < 4 else 0.179)
        s.wood(at, n, 0.126, x)
        s.wood(at + 0.042, n * 1.32, 0.083, x + 0.09)
        if j > 1:
            s.ring(at + 0.019, n * 5.11, 0.031, x, 10.26)
    s.sweep(2.811, 1.631, 0.115)
    s.ambient("street", 3.459, 7.297, 0.01413, 3.481, hi=7113, att=1.124, rel=0.828)
    bicycle(s, 6.305)
    # The post office briefly breathes after the passage under the arcade.
    s.sweep(7.723, 0.384, 0.038, 0.29)
    s.ambient("kitchen", 9.157, 6.421, 0.00986, 4.224, hi=6323, att=0.454, rel=0.421)
    s.ambient("street", 8.726, 3.01, 0.0065, 1.276, hi=1563)
    s.ring(9.558, 1243, 0.066, 0.238, 8.76)
    s.wood(9.836, 338, 0.065, 0.251)
    s.wood(10.417, 528, 0.046, -0.221)
    # Porcelain touching the table, a second small rim tap, then oil as
    # the camera descends from the steamed peach to the seared half.
    s.thud(10.581, 160, 0.041)
    s.ring(10.615, 1551, 0.059, -0.191, 10.016, "glass")
    s.ring(10.653, 2367, 0.03, -0.224, 11.342, "glass")
    s.rub(10.699, 0.479, (1138, 4920), 0.016, -0.11)
    s.bead(11.801, 1107, 0.025, 0.108)
    s.sizzle(12.054, 1.869)
    s.rub(12.365, 0.292, (641, 4718), 0.103, -0.114)
    s.ring(12.491, 653, 0.101, -0.163, 11.297, "nickel")
    s.sweep(12.487, 0.447, 0.052, 0.025)
    s.thud(13.246, 137, 0.078)
    s.ring(13.247, 754, 0.068, -0.073, 11.921, "nickel")
    for dt in s.rng.random(33) * 0.316:
        s.bead(13.242 + dt, s.rng.uniform(836, 2902), s.rng.uniform(0.013, 0.04), s.rng.uniform(-0.27, 0.27))
    s.wood(13.887, 762, 0.093, 0.103)
    s.wood(13.952, 1224, 0.091, 0.15)
    s.ring(13.955, 1703, 0.059, 0.136, 9.76)
    s.rub(14.017, 1.074, (771, 4393), 0.036, 0.073)
    for t in (14.235, 14.493, 14.972):
        s.bead(t, 1094, 0.041, -0.135)
    s.ambient("street", 15.121, 2.263, 0.01015, 1.183, hi=4901, att=0.292)
    s.sweep(16.541, 0.441, 0.055, -0.149)
    shopping(s, 16.743, 21.617, 23.912)
    elevator(s, 17.555, 18.904)
    # Carry the match cut with the same paper rustle and just one ceramic tap.
    room_tone(s, 23.527, 3.126, 100.018)
    s.rub(23.379, 0.718, (567, 2837), 0.037, 0.102, 0.557)
    s.wood(24.423, 301, 0.046, 0.416)
    s.ring(24.495, 1382, 0.065, 0.388, 7.251)
    s.ambient("drip", 24.291, 2.563, 0.0056, 2.523, hi=2805)
    rain(s, 26.185)


def sphere(s):
    s.ambient("street", 0, 6.131, 0.01271, 1.535, hi=4831, att=0.667, rel=1.443)
    s.ambient("street", 4.785, 5.321, 0.01147, 8.418, hi=5452, att=0.881, rel=0.97)
    s.ambient("street", 8.514, 4.929, 0.01529, 4.466, hi=7627, att=0.493, rel=0.859)
    bicycle(s, 9.171)
    s.ambient("kitchen", 12.734, 4.772, 0.01019, 3.734, hi=5446, att=0.461, rel=0.557)
    room_tone(s, 12.75, 4.562, 97.78)
    s.ring(13.189, 1551, 0.058, -0.224, 10.116, "glass")
    s.wood(13.973, 329, 0.042, 0.311)
    s.wood(14.058, 526, 0.033, 0.217)
    s.ring(14.155, 1099, 0.051, 0.255, 9.86, "glass")
    s.rub(14.381, 0.557, (624, 4223), 0.023, -0.133)
    shopping(s, 17.032, 23.56, 25.475)
    elevator(s, 18.07, 19.149)
    rain(s, 25.2)


def finish(theme, kind):
    f = Stage(76411)
    kind(f)
    bed = f.bed + chamber(f.close, 1.232, 0.226, 127, 5891)
    t = times(30)
    dips = (
        [(12.217, 13.708, 0.272), (17.087, 18.624, 0.341), (21.52, 22.092, 0.148)]
        if kind is wide
        else [(17.713, 19.163, 0.367)]
    )
    music = theme * (1 - sum(amt * window(t, a, b, 0.227) for a, b, amt in dips))[:, None]
    full = music * (1 if kind is wide else 0.854) + bed * 1.053
    output = limiter(scale(full, 0.143) * taper(t, 0.029, 0.462)[:, None], 0.817)
    write("lantern-" + kind.__name__, output)


if __name__ == "__main__":
    theme = score()
    finish(theme, wide)
    finish(theme, sphere)
