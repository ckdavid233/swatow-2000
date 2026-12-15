"""Re-cue the quarter notes and station sounds for the sixty-second version."""
from lanterns import *


def mix():
    s = Stage(19221997)
    s.bed = buffer(60)
    s.close = buffer(60)
    for j in range(5):
        s.pencil(0.12 + 0.354 * j, 0.224, -0.32 + 0.13 * j)
    for j, n in enumerate([135, 164, 193, 236, 294]):
        s.wood(1.12 + j * 0.549, n, 0.066, -0.24 + 0.106 * j)
    s.sweep(4.668, 1.954, 0.087)
    s.ambient("street", 0, 11, 0.0085, 2.06, hi=2311, att=0.86, rel=0.98)
    s.ambient("street", 9.85, 10.23, 0.014, 3.44, hi=6912, att=0.94, rel=0.869)
    bicycle(s, 13.98)
    s.wood(17.71, 277, 0.051, -0.181)
    s.ambient("kitchen", 19.24, 10.134, 0.012, 2.28, hi=5742, att=0.53, rel=0.77)
    s.ring(20.42, 1261, 0.052, 0.138, 7.52)
    s.thud(21.79, 159, 0.042)
    s.ring(21.837, 1551, 0.064, -0.19, 10.02, "glass")
    s.ring(21.91, 2346, 0.026, -0.211, 9.87, "glass")
    s.sizzle(24.571, 2.84)
    s.rub(25.391, 0.25, (647, 4804), 0.075, -0.131)
    s.ring(25.71, 713, 0.086, -0.16, 11.22, "nickel")
    s.sweep(25.93, 0.387, 0.041)
    s.thud(26.416, 144, 0.091)
    s.wood(27.91, 502, 0.061, 0.148)
    s.bead(29.02, 822, 0.04, 0.076)
    s.ambient("street", 29.37, 9.9, 0.0148, 1.27, hi=4211, att=0.77, rel=0.831)
    s.sweep(32.71, 0.752, 0.039)
    shopping(s, 38.72, 46.56, 49.91)
    elevator(s, 39.97, 41.639)
    s.ring(46.82, 1254, 0.025, 0.11, 5.46, "glass")
    room_tone(s, 49.61, 5.3, 104.0)
    s.ring(52.19, 1752, 0.062, 0.176, 10.38, "glass")
    s.ambient("drip", 53.74, 6.26, 0.011, 3.746, hi=5080, att=0.689, rel=0.689)
    s.ambient("street", 53.3, 6.7, 0.011, 4.457, hi=3128, att=0.719, rel=0.635)
    for j in range(52):
        s.bead(
            54 + s.rng.random() * 5.62,
            s.rng.uniform(522, 1954),
            s.rng.uniform(0.006, 0.02),
            s.rng.uniform(-0.68, 0.68),
        )
    s.bead(54.964, 923, 0.061, 0.2)
    # First pass is heard through a window. Introduce a second harp line
    # over the turn to evening, without slowing sound or shifting its pitch.
    music = score()
    first = filt(music, 4215, "lowpass") * 0.88
    theme = np.concatenate([first, music], axis=0)
    for at, n in [
        (29.234, 50),
        (29.701, 57),
        (30.29, 62),
        (34.38, 69),
        (35.02, 71),
        (36.67, 74),
        (38.136, 69),
        (48.22, 62),
        (51.012, 57),
        (53.193, 62),
    ]:
        note(theme, "harp", n, at, 2.1, 0.029, 0.116)
    t = times(60)
    for a, b in [(24.84, 27.18), (39.77, 42.01), (46.5, 47.15)]:
        theme *= (1 - 0.25 * window(t, a, b, 0.32))[:, None]
    mix = theme + s.bed + chamber(s.close, 1.203, 0.226, 127, 5891)
    write("lantern-minute", limiter(scale(mix, 0.135) * taper(t, 0.031, 0.64)[:, None], 0.812))


if __name__ == "__main__":
    mix()
