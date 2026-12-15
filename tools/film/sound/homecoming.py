"""A postcard, a paper lantern and the answering fifth.

Original chamber score in 48 bars. Reeds and toy bells share a four-note call.
Leave space around the cancellation, the pan, and the arrival of the lift.
"""
import numpy as np
from room import SR, TAU, buffer, play, times, taper, note, scale, window, chamber, filt
from motif import tine

LENGTH = 120
BEAT = 60 / 96
BAR = 4 * BEAT

# Bass, open fifth, colour and upper voice. Bass inversions keep the street in motion.
VOICES = {
    "D": (38, 45, 54, 64),
    "D6": (38, 45, 59, 66),
    "D/F": (42, 50, 57, 64),
    "G": (43, 50, 59, 66),
    "G/B": (47, 50, 55, 62),
    "Bm": (35, 47, 54, 62),
    "Em": (40, 47, 55, 62),
    "A": (45, 52, 59, 64),
    "As": (45, 52, 57, 62),
    "Em/G": (43, 52, 59, 64),
    "A/C": (37, 45, 52, 59),
    "B7": (47, 54, 57, 63),
    "Bm/A": (45, 47, 54, 62),
    "Gm": (43, 50, 58, 64),
    "D/A": (45, 50, 54, 62),
}
SEASONS = [
    # The first roofs, then a letter at the old post office.
    ("D6 G D/F As Bm G A D/F G G/B As D", 0.78),
    # Rain under the arcade and the brass pan. Less treble in the shop.
    ("Em G/B G D/F Em As D6 G/B Bm A/C G As", 0.76),
    # The landing, glass and the reflection of the fish.
    ("Bm Bm/A G D/F Em As D6 G D/F Bm Em As", 0.82),
    # An open window. Below it, the city is built again.
    ("D/A G Bm D/F G Em As D6 G D/F As D", 0.99),
]
# Eighth notes from the start of each bar, with the last pitch held into the next breath.
CALLS = [
    "0:69 2:66 3:64 5:62",
    "1:59 4:62 5:64",
    "0:66 4:69 6:74",
    "0:71 4:69",
    "0:66 2:64 3:62 6:59",
    "0:62 3:64 5:69",
    "",
    "1:57 4:62 6:64",
    "0:66 2:69 5:71 7:74",
    "1:71 3:69 6:66",
    "0:64 3:62 4:59 6:57",
    "0:62 6:57",
    "0:59 3:62 6:64",
    "0:67 3:66 4:64 6:62",
    "0:59 5:62",
    "0:57 4:54",
    "0:55 3:59 5:62 6:64",
    "0:62 2:59 4:57",
    "1:62 4:66 6:69",
    "0:71 4:69",
    "0:66 2:64 4:62 6:59",
    "",
    "1:59 3:62 4:64 6:66",
    "0:64 4:69",
    "0:71 2:69 3:66 5:62",
    "1:64 4:62 6:59",
    "0:55 2:59 5:62",
    "0:66 4:64",
    "5:64 6:67",
    "0:69 2:71 4:74 7:76",
    "0:78 4:76 6:74",
    "0:71 4:69 7:66",
    "0:62 2:64 4:66 6:69",
    "1:71 4:66 6:62",
    "0:59 3:62 5:64",
    "1:62 3:59 6:57",
    "0:54 2:57 5:62",
    "0:59 4:62 6:64",
    "0:66 3:69 5:71",
    "0:69 3:66 5:64 6:62",
    "0:67 3:71 5:74",
    "0:76 3:74 5:71 7:69",
    "1:64 4:69 6:71",
    "0:74 3:76 5:78 7:76",
    "0:74 3:71 5:69",
    "0:66 3:64 5:62 6:59",
    "0:57 3:62 5:64 7:66",
    "0:62",
]


def breath(track, rng, pitch, at, duration, volume, pan):
    """An airy, soft reed that speaks a little below pitch and settles."""
    t = times(duration)
    flutter = (0.00065 + 0.003 * (1 - np.exp(-3.3 * t))) * np.sin(TAU * (5.2 * t + 0.045 * np.sin(14 * t)))
    pitch_hz = 440 * 2 ** ((pitch - 69) / 12)
    phase = TAU * pitch_hz * np.cumsum(1 - 0.023 * np.exp(-26 * t) + flutter) / SR
    air = filt(rng.standard_normal(len(t)), [1280, 4630], "bandpass")
    shape = taper(t, min(0.135, duration * 0.22), min(0.28, duration * 0.41))
    x = (
        np.sin(phase)
        + 0.178 * np.sin(phase * 2 + 0.21)
        + 0.076 * np.sin(phase * 3 + 0.43)
        + 0.033 * np.sin(phase * 4)
    )
    x += (0.081 + 0.224 * np.exp(-26 * t)) * air
    x *= shape * (0.91 + 0.034 * np.sin(t * 29) + 0.095 * np.sin(t * 3.8))
    play(track, x, at, volume, pan)


def compose():
    piano, harp, low, voice, lamps = [buffer(LENGTH) for _ in range(5)]
    rng = np.random.default_rng(20000912)
    assert len(CALLS) == 48
    for section, (names, dynamic) in enumerate(SEASONS):
        for i, name in enumerate(names.split()):
            j = i + 12 * section
            t = 0.051 + j * BAR
            pitches = VOICES[name]
            level = dynamic * (0.91 + 0.105 * np.sin((i + 0.35) * np.pi / 6))
            if j in (6, 11, 21, 28, 37):
                level *= 0.65
            if j == 47:
                level = 0.95
            for k, pitch in enumerate(pitches):
                delay = [0, 0.11, 0.28, 0.57][k] if j % 3 else [0, 0.086, 0.22, 0.321][k]
                if k == 3 and j in (6, 11, 21, 28, 47):
                    continue
                note(
                    piano,
                    "keys",
                    pitch,
                    t + delay + rng.uniform(-0.009, 0.009),
                    3.86 - 0.29 * k,
                    level * (0.096, 0.051, 0.034, 0.025)[k],
                    -0.256 + 0.128 * k,
                )
            if j not in (0, 1, 5, 6, 7, 11, 12, 16, 21, 28, 36, 37, 47):
                u = (pitches[1] + 12, pitches[2], pitches[3], pitches[2] + 12)
                for k, pos in enumerate((0.49, 1.509, 2.49, 3.52)):
                    if k == 2 and j % 3 == 1:
                        continue
                    note(
                        harp,
                        "harp",
                        u[(k + j % 2) % 4],
                        t + BEAT * pos + rng.uniform(-0.014, 0.014),
                        1.61,
                        level * (0.031, 0.025, 0.041, 0.022)[k],
                        0.21 + 0.061 * k,
                    )
            if j not in (0, 6, 12, 21, 27, 28, 37):
                bass = pitches[0] + (12 if pitches[0] < 43 else 0)
                note(low, "bow", bass, t - 0.457, 3.9, 0.054 * level, -0.279)
            if j in (
                2,
                3,
                4,
                8,
                9,
                10,
                14,
                15,
                18,
                19,
                23,
                24,
                25,
                29,
                30,
                31,
                34,
                35,
                36,
                39,
                40,
                41,
                42,
                43,
                44,
                45,
                46,
                47,
            ):
                note(
                    low,
                    "bow",
                    pitches[2] + (12 if pitches[2] <= 55 else 0),
                    t - 0.348,
                    3.57,
                    0.025 * level,
                    0.316,
                )
            seq = [tuple(map(int, x.split(":"))) for x in CALLS[j].split()]
            for k, (pos, n) in enumerate(seq):
                span = seq[k + 1][0] - pos if k + 1 < len(seq) else 8 - pos
                at = t + 0.5 * BEAT * pos + rng.uniform(-0.017, 0.017)
                length = min(2.71, span * 0.5 * BEAT + 0.57)
                v = level * [1.16, 0.78, 0.89, 0.72][k % 4]
                pick = j in (
                    0,
                    1,
                    4,
                    5,
                    8,
                    9,
                    10,
                    12,
                    13,
                    16,
                    17,
                    19,
                    20,
                    26,
                    29,
                    30,
                    31,
                    32,
                    33,
                    37,
                    38,
                    39,
                    40,
                    44,
                    45,
                )
                note(
                    harp if pick else piano,
                    "harp" if pick else "keys",
                    n,
                    at,
                    length,
                    v * (0.146 if pick else 0.143),
                    0.15 if pick else -0.053,
                )
                if j in (2, 3, 14, 15, 23, 24, 25, 34, 35, 40, 41, 42, 43, 44):
                    breath(
                        voice,
                        rng,
                        n if n >= 65 else n + 12,
                        at + 0.022,
                        max(0.284, span * 0.5 * BEAT + 0.109),
                        0.0127 * v,
                        0.06,
                    )
                if j in (0, 1, 29, 30, 31, 32, 33, 36, 42, 43, 46) and (j != 0 or k == 0):
                    # A distant pinwheel lamp, with less top as it recedes.
                    tine(
                        lamps,
                        n + 12,
                        at + 0.037,
                        v * (0.014 if j < 29 else 0.026),
                        1.683,
                        -0.19 if j == 32 else 0.24,
                    )
                if j in (38, 39, 41, 42, 43, 44, 45):
                    note(harp, "harp", n + 12, at + 0.085, 1.67, 0.022 * v, -0.33)
    for k, (n, v) in enumerate(((57, 0.086), (62, 0.067), (69, 0.045), (74, 0.026))):
        note(harp, "harp", n, 117.563 + 0.161 * k, 2.52, v, 0.132)
    # Unrelated impulse responses keep the little metal chimes away from the strings.
    band = chamber(piano + harp + low, 2.73, 0.343, 129, 5334)
    band += chamber(voice, 1.882, 0.377, 217, 5633, 5401)
    band += chamber(lamps, 1.92, 0.371, 258, 6218, 892)
    t = times(LENGTH)
    envelope = taper(t, 0.058, 1.61)
    for start, stop, width, duck in [
        (14.97, 17.45, 0.47, 0.43),
        (27.4, 29.7, 0.45, 0.21),
        (41.46, 42.58, 0.45, 0.21),
        (50.89, 54.54, 0.53, 0.37),
        (70.14, 72.45, 0.4, 0.36),
        (85.25, 87, 0.49, 0.21),
        (93.11, 95.14, 0.46, 0.31),
    ]:
        envelope *= 1 - duck * window(t, start, stop, width)
    band *= envelope[:, None]
    return scale(filt(band, 46, "highpass"), 0.0541)
