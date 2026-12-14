"""Technical checks for both deliverables. No player UI or desktop capture."""
import json
from pathlib import Path
import subprocess as sp
from fractions import Fraction
import sys
import re
import numpy as np
from PIL import Image, ImageDraw
from edit import REEL, MASTER, COUNT, FPS, ROOT
from print_stock import PRINT


def probe(path):
    data = sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    streams = json.loads(data)
    v, a = streams["streams"]
    assert len(streams["streams"]) == 2
    assert v["codec_name"] == "h264" and v["profile"] == "High" and v["pix_fmt"] == "yuv420p"
    assert Fraction(v["avg_frame_rate"]) == Fraction(v["r_frame_rate"]) == FPS
    assert int(v["nb_frames"]) == COUNT
    assert abs(float(v["duration"]) - COUNT / FPS) < 0.001
    assert all(v[k] == "bt709" for k in ("color_primaries", "color_transfer", "color_space"))
    assert v["color_range"] == "tv" and v["sample_aspect_ratio"] == "1:1"
    assert a["channels"] == 2 and a["sample_rate"] == "48000" and a["codec_name"] == "aac"
    assert abs(float(a["duration"]) - COUNT / FPS) < 0.001
    assert abs(float(streams["format"]["duration"]) - COUNT / FPS) < 0.001
    packets = json.loads(
        sp.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_packets",
                "-show_entries",
                "packet=pts,duration",
                "-of",
                "json",
                path,
            ]
        )
    )["packets"]
    assert len(packets) == COUNT
    for i, p in enumerate(sorted(packets, key=lambda x: int(x["pts"]))):
        assert int(p["pts"]) * Fraction(v["time_base"]) == Fraction(i, FPS)
        assert int(p["duration"]) * Fraction(v["time_base"]) == Fraction(1, FPS)
    dt = " ".join([v["codec_name"], v["profile"], v["pix_fmt"], v["color_space"]])
    print(
        "Video",
        v["width"],
        v["height"],
        dt,
        v["nb_frames"],
        "frames",
        " | Audio",
        a["duration"],
        a["sample_rate"],
        a["channel_layout"],
        flush=True,
    )
    return [v["width"], v["height"]]


def volume(path):
    run = sp.run(
        [
            "ffmpeg",
            "-v",
            "info",
            "-nostats",
            "-hide_banner",
            "-xerror",
            "-i",
            path,
            "-vn",
            "-af",
            "ebur128=peak=true:framelog=verbose",
            "-f",
            "null",
            "-",
        ],
        stderr=sp.PIPE,
        check=True,
    )
    summary = run.stderr.decode("utf8", errors="replace").split("Summary:")[-1]
    level = float(re.findall(r"I:\s+([-\d.]+)\s+LUFS", summary)[-1])
    mx = float(re.findall(r"Peak:\s+([-\d.]+)\s+dBFS", summary)[-1])
    print("Audio measurement", level, "LUFS /", mx, "dBTP", flush=True)
    assert -17 <= level <= -12 and mx < -0.3
    return [level, mx]


def inspect(path, tag):
    shots = json.loads(sp.check_output(["node", "tools/film/manifest.mjs", "cuts"], cwd=ROOT))
    starts = {s["inPoint"] for s in shots}
    w, h = 216, 384
    pictures = [
        5,
        30,
        44,
        60,
        81,
        101,
        115,
        126,
        146,
        170,
        188,
        217,
        234,
        262,
        281,
        304,
        318,
        334,
        350,
        373,
        394,
        413,
        435,
        446,
        462,
        483,
        501,
        522,
        541,
        552,
        571,
        585,
        609,
        624,
        632,
        646,
        654,
        661,
        670,
        681,
        699,
        715,
        725,
        739,
        748,
        752,
        770,
        787,
        808,
        822,
        823,
        840,
        871,
        899,
    ]
    cols = 9
    grid = Image.new("RGB", (w * cols, (h + 18) * ((len(pictures) + cols - 1) // cols)), (22, 19, 15))
    draw = ImageDraw.Draw(grid)
    # Decode every frame and compare small luminance planes between cuts.
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-xerror",
        "-threads",
        "8",
        "-i",
        path,
        "-an",
        "-vf",
        f"scale={w}:{h}:flags=area:in_color_matrix=bt709",
        "-pix_fmt",
        "rgb24",
        "-f",
        "rawvideo",
        "-",
    ]
    means = []
    movement = []
    var = []
    with sp.Popen(cmd, stdout=sp.PIPE) as proc:
        last = None
        while True:
            raw = proc.stdout.read(w * h * 3)
            if not raw:
                break
            n = len(means)
            assert len(raw) == w * h * 3
            image = np.frombuffer(raw, dtype="u1").reshape(h, w, 3)
            y = image.astype("f") @ np.array([0.2126, 0.7152, 0.0722], dtype="f")
            means.append(round(float(y.mean()), 3))
            var.append(round(float(y.std()), 3))
            if last is not None:
                movement.append((n, round(float(np.abs(y - last).mean()), 4)))
            last = y
            if n in pictures:
                j = pictures.index(n)
                x0 = j % cols * w
                y0 = (j // cols) * (h + 18)
                grid.paste(Image.fromarray(image), (x0, y0))
                draw.text((x0 + 6, y0 + h + 1), str(n).zfill(3) + "   " + f"{n/FPS:.2f}s", fill="#fff4d7")
        assert proc.wait() == 0
    assert len(means) == COUNT and min(means) > 8 and max(means) < 249
    assert min(var) > 1.4
    active = [q for q in movement if q[0] not in starts]
    still = [q for q in active if q[1] < 0.033]
    assert not still, still[:12]
    print(
        "Picture",
        len(means),
        "decoded, luma",
        min(means),
        max(means),
        "lowest frame differences",
        sorted(active, key=lambda q: q[1])[:5],
        flush=True,
    )
    fast = sorted(active, key=lambda q: q[1], reverse=True)[:10]
    print("Fastest within shots", fast, flush=True)
    grid.save(PRINT / (tag + "-frames.jpg"), quality=96, subsampling=0)
    return {"luma": means, "spread": var, "delta": movement, "fastest": fast}


def run(path, tag):
    size = probe(path)
    assert size == ([2160, 3840] if tag == "clean" else [1080, 1920])
    report = {"size": size, "sound": volume(path), **inspect(path, tag)}
    (PRINT / (tag + "-report.json")).write_text(json.dumps(report, separators=(",", ":")), encoding="utf8")
    print("PASS", tag, flush=True)


if __name__ == "__main__":
    if "clean" not in sys.argv:
        run(REEL, "reel")
    if "release" not in sys.argv:
        run(MASTER, "clean")
