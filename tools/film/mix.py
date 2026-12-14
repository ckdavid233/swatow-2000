"""Create the full-length stereo soundtrack and independently inspectable stems."""
import sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / "sound"))
from foley import Stage
from motif import track
from room import write, filt, limiter, scale, taper, times, rms, SR, OUT


def mix():
    music = track()
    objects = Stage(48924).mix()
    write("music", music)
    write("foley", objects)
    x = music * 1.0 + objects * 0.914
    t = times(30)
    x = filt(x, 47, "highpass") + filt(x, [1880, 6320], "bandpass") * 0.113
    mix = limiter(scale(x, 0.146) * taper(t, 0.044, 0.46)[:, None], 0.818)
    write("open-again", mix)


if __name__ == "__main__":
    mix()
