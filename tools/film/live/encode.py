"""Conform a single, uncut tab recording to 30 Hz, including the game's stereo PCM."""
import argparse
import bisect
import json
from pathlib import Path
import subprocess as sp

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
FPS = 30


def select_frames(stamps, end, fps=FPS):
    """Pick the closest presented frame. Never average images, retime movement or interpolate."""
    if not stamps or not stamps[0] < end <= max(stamps) + 0.25:
        raise ValueError("Missing frames or invalid capture interval")
    ordered = sorted((t, n) for n, t in enumerate(stamps))
    times = [q[0] for q in ordered]
    shots = []
    for n in range(round((end - times[0]) * fps)):
        at = times[0] + n / fps
        j = bisect.bisect_left(times, at)
        if j and (j == len(times) or at - times[j - 1] < times[j] - at):
            j -= 1
        shots.append(ordered[j][1])
    return shots


def verify(path, width, height, count):
    probe = ["ffprobe", "-v", "error"]
    streams = json.loads(sp.check_output(probe + ["-show_streams", "-of", "json", path]))["streams"]
    v, a = streams
    assert (v["width"], v["height"], v["codec_name"]) == (width, height, "h264")
    assert v["pix_fmt"] == "yuv420p" and v["color_space"] == "bt709"
    assert a["codec_name"] == "aac" and a["sample_rate"] == "48000" and a["channels"] == 2
    for track in streams:
        assert abs(float(track["start_time"])) < 0.001
        assert abs(float(track["duration"]) - count / FPS) < 0.002
    args = ["-select_streams", "v", "-show_entries", "packet=pts_time", "-of", "csv=p=0"]
    pts = sorted(float(x) for x in sp.check_output(probe + args + [path]).splitlines())
    assert len(pts) == count and all(abs(q - n / FPS) < 0.0001 for n, q in enumerate(pts))
    sp.run(["ffmpeg", "-v", "error", "-xerror", "-i", path, "-f", "null", "-"], check=True)
    print("Decoded", count, "frames and stereo", width, height, v["duration"], flush=True)


def encode(folder):
    meta = json.loads((folder / "record.json").read_text(encoding="utf8"))
    end = meta["events"][-1]
    if end["name"] != "end" or "audioEnd" not in meta:
        raise ValueError("Recording did not finish")
    stamps = meta["frames"]
    chosen = select_frames(stamps, end["at"])
    with Image.open(folder / f"{chosen[0]:05d}.jpg") as frame:
        w, h = frame.size
    seconds = len(chosen) / FPS
    delay = meta["audioStart"] - min(stamps)
    duration = meta["byteCount"] / (meta["sampleRate"] * 4)
    speed = duration / (duration + meta["drift"])
    if not (0.97 < speed < 1.03 and 0 <= delay < seconds):
        raise ValueError("Audio and tab clocks disagree")
    missing = len(chosen) - len(set(chosen))
    print(
        "Seconds %.3f. Held samples %d/%d. Bus delay %.3fs. Clock ratio %.7f"
        % (seconds, missing, len(chosen), delay, speed),
        flush=True,
    )
    source = folder / "mixer.wav"
    # Preserve the live mix. Correct only output level, drift between clocks and the tail.
    af = (
        f"asetrate={round(meta['sampleRate'] * speed)},aresample=48000,"
        "loudnorm=I=-16:TP=-2:LRA=11,aresample=48000,"
        f"adelay={round(delay * 48000)}S:all=1,apad,atrim=end_sample={len(chosen)*1600},"
        f"afade=t=out:st={seconds - 1.17:.6f}:d=1.14,asettb=1/48000,asetpts=N/SR/TB"
    )
    vf = (
        "scale=iw:ih:flags=accurate_rnd+full_chroma_int:in_color_matrix=bt601:in_range=pc:"
        "out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1"
    )
    out = ROOT / "dist/film"
    out.mkdir(parents=True, exist_ok=True)
    mode = "竖版" if h > w else "横版"
    final = out / f"檐下听雨·小公园实机漫游-{mode}.mp4"
    temp = folder / "live.pending.mp4"
    command = [
        "ffmpeg",
        "-v",
        "error",
        "-xerror",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        str(FPS),
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-i",
        source,
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-vf",
        vf,
        "-af",
        af,
        "-c:v",
        "libx264",
        "-crf",
        "14.7",
        "-preset",
        "medium",
        "-profile:v",
        "high",
        "-level:v",
        "4.2",
        "-g",
        "60",
        "-maxrate",
        "42M",
        "-bufsize",
        "52M",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_range",
        "tv",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-ar",
        "48000",
        "-movflags",
        "+faststart",
        "-metadata",
        "title=檐下听雨 · 汕头小公园实机漫游",
        temp,
    ]
    with sp.Popen(command, stdin=sp.PIPE) as proc:
        for q in chosen:
            proc.stdin.write((folder / f"{q:05d}.jpg").read_bytes())
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError("Could not encode the recording")
    verify(temp, w, h, len(chosen))
    temp.replace(final)
    print("Ready", final, round(final.stat().st_size / 1024**2, 2), "MiB", flush=True)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("take")
    take = args.parse_args().take
    if not take.replace("-", "").isalnum():
        args.error("Choose a recording under build/live")
    encode(ROOT / "build/live" / take)
