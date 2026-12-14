"""Original score. A short five-note figure returns on the tin-bus music box."""
import numpy as np
from room import buffer, play, times, taper, TAU, note, scale, window, chamber, filt, write, norm


def tine(bus, n, t0, level, d=0.98, pan=0.0):
    t = times(d)
    freq = 440.0 * 2 ** ((n - 69) / 12)
    x = np.zeros_like(t)
    for ratio, vol, drop in [
        (1, 1, 2.24),
        (2.018, 0.127, 5.12),
        (3.971, 0.046, 7.41),
        (5.327, 0.113, 11.6),
        (6.642, 0.051, 13.9),
    ]:
        x += vol * np.sin(TAU * freq * ratio * t + 0.0019 * np.cos(TAU * 4 * t)) * np.exp(-drop * t)
    x *= taper(t, 0.0021, min(0.265, d * 0.39))
    play(bus, norm(x), t0, level, pan)


def track():
    piano = buffer()
    reed = buffer()
    plucks = buffer()
    bells = buffer()
    rand = np.random.default_rng(91200)
    # The three roof contacts (D, E, G) become the first three notes of
    # the refrain. A held chord leaves room for the old elevator chime.
    for j, (time, chord, pressure) in enumerate(
        [
            (0.049, [43, 50, 59, 62], 0.62),
            (1.494, [38, 57, 62], 0.52),
            (3.481, [43, 55, 62, 71], 0.88),
            (5.857, [47, 54, 62, 69], 0.84),
            (8.224, [48, 55, 64], 0.78),
            (10.692, [50, 57, 66, 69], 0.75),
            (13.091, [40, 52, 59, 67], 0.86),
            (15.463, [48, 55, 64, 71], 0.77),
            (17.859, [43, 50, 59, 67], 0.891),
            (20.264, [45, 52, 60, 67], 0.776),
            (22.667, [50, 57, 64, 69], 0.867),
            (25.092, [47, 55, 62, 67], 0.828),
            (27.447, [43, 50, 59, 62, 69], 1.08),
        ]
    ):
        for k, num in enumerate(chord):
            dt = [0, 0.093, 0.225, 0.496, 0.771][k] + rand.uniform(-0.009, 0.009)
            note(
                piano,
                "keys",
                num,
                time + dt,
                3.572 - 0.226 * k,
                [0.106, 0.069, 0.049, 0.036, 0.022][k] * pressure,
                -0.251 + 0.103 * k,
            )
        # Broken, lightly displaced offbeat harmonics, with two short rests.
        if j in [0, 1, 4, 11, 12]:
            continue
        for k, pitch in enumerate([chord[1], chord[2], chord[1] + 12]):
            note(
                plucks,
                "harp",
                pitch,
                time + [0.671, 1.495, 2.088][k] + rand.uniform(-0.012, 0.01),
                1.57,
                0.029 * pressure,
                0.222 + 0.052 * k,
            )
    melody = [
        (0.206, 74, 0.91, 0.562),
        (0.667, 71, 0.663, 0.46),
        (1.032, 69, 1.07, 0.539),
        (1.49, 67, 1.466, 0.68),
        (2.278, 62, 1.23, 0.93),
        (2.881, 64, 1.287, 0.83),
        (3.46, 67, 1.77, 1.0),
        (4.258, 71, 1.073, 0.81),
        (4.674, 69, 1.204, 0.682),
        (5.261, 67, 0.97, 0.54),
        (5.821, 62, 1.805, 0.922),
        (6.785, 59, 0.903, 0.587),
        (7.093, 62, 1.319, 0.682),
        (7.717, 64, 1.094, 0.79),
        (8.283, 67, 1.757, 0.82),
        (8.91, 69, 1.424, 0.62),
        (10.724, 74, 1.112, 0.68),
        (11.266, 71, 1.14, 0.64),
        (11.866, 69, 1.361, 0.763),
        (12.777, 67, 1.264, 0.618),
        (13.08, 64, 1.725, 0.781),
        (14.081, 62, 0.845, 0.54),
        (14.374, 59, 1.181, 0.622),
        (15.465, 60, 1.274, 0.752),
        (16.097, 64, 1.294, 0.561),
        (16.667, 67, 1.096, 0.711),
        (17.283, 69, 0.894, 0.619),
        (17.855, 71, 1.714, 0.959),
        (18.744, 74, 1.012, 0.827),
        (19.059, 71, 0.914, 0.753),
        (19.661, 67, 1.162, 0.57),
        (20.268, 64, 1.522, 0.841),
        (21.148, 62, 0.751, 0.543),
        (21.448, 64, 0.821, 0.652),
        (22.043, 67, 0.985, 0.756),
        (22.663, 69, 1.174, 0.819),
        (23.236, 71, 0.941, 0.764),
        (23.884, 74, 1.722, 0.845),
        (25.102, 71, 1.342, 0.658),
        (25.932, 69, 0.834, 0.536),
        (26.257, 67, 1.409, 0.602),
        (27.405, 62, 2.436, 0.881),
        (27.676, 67, 2.274, 0.754),
    ]
    for j, (start, num, dyn, vol) in enumerate(melody):
        # Alternate a muted treble string and a struck key, leaving air
        # at each location cut. No quantization of the recorded transients.
        p = start < 3.45 or 10.61 < start < 13 or 20.1 < start < 22.52
        note(
            plucks if p else piano,
            "harp" if p else "keys",
            num,
            start,
            dyn + 0.394,
            (0.101 if p else 0.118) * vol,
            0.133 if p else -0.039,
        )
        if 3.45 < start < 7.24 or 17.69 < start < 19.712 or 22.5 < start < 24.312:
            note(plucks, "harp", num + 12, start + 0.046, dyn + 0.18, 0.022 * vol, 0.326)
    for j, (at, num, d, vol) in enumerate(
        [
            (1.541, 50, 3.14, 0.486),
            (3.163, 55, 3.565, 0.684),
            (5.57, 47, 3.471, 0.772),
            (7.754, 48, 3.222, 0.697),
            (10.31, 50, 3.11, 0.693),
            (12.49, 52, 3.78, 0.704),
            (14.932, 48, 3.53, 0.689),
            (17.44, 43, 3.474, 0.79),
            (19.82, 45, 3.526, 0.688),
            (22.224, 50, 3.409, 0.742),
            (24.527, 47, 3.484, 0.571),
            (26.94, 43, 3.032, 0.782),
            (26.97, 59, 2.808, 0.341),
        ]
    ):
        note(reed, "bow", num, at, d, 0.061 * vol, -0.317 if j % 2 else 0.217)
    for at, num, amp in [
        (2.294, 74, 0.21),
        (2.872, 76, 0.18),
        (3.451, 79, 0.242),
        (25.064, 74, 0.71),
        (25.346, 76, 0.57),
        (25.657, 79, 0.85),
        (26.133, 83, 0.547),
        (26.542, 81, 0.562),
        (26.888, 79, 0.778),
        (27.47, 74, 0.628),
        (28.033, 79, 0.405),
    ]:
        tine(bells, num, at, 0.047 * amp, 1.673, 0.18)
    t = times(30)
    music = chamber(piano + plucks + reed, 2.727, 0.328, 151, 5890) + chamber(bells, 1.873, 0.33)
    room = (
        1
        - 0.419 * window(t, 9.32, 10.69, 0.203)
        - 0.261 * window(t, 14.663, 16.202, 0.271)
        - 0.191 * window(t, 20.79, 22.472, 0.223)
    )
    music *= (room * taper(t, 0.149, 1.695))[:, None]
    return scale(filt(music, 49, "highpass"), 0.0618)


if __name__ == "__main__":
    write("music", track())
