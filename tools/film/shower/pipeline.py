"""Finish complete shots while the cameras are still running.

Each cut gets a closed GOP. The assembled movie stream-copies video, then
encodes one continuous soundtrack from the original WAV. A failed render,
interrupted copy or partial cut never replaces the previous full master.
"""
import argparse
import hashlib
import json
import subprocess as sp
import time
from fractions import Fraction
from pathlib import Path

from release import PRINTS, ROOT, cinema

# Every boundary is an existing composition cut. The four second opening
# and inserts can share an encode with the scene that surrounds them.
BOUNDS = (0, 840, 1650, 1950, 2460, 2910, 3330, 3930, 4440, 5100, 5580, 6450, 6810, 7200)


def available(folder, lo, hi):
    if not (folder / f"{hi-1:05d}.jpg").is_file():
        return False
    for i in range(lo, hi):
        file = folder / f"{i:05d}.jpg"
        if not file.is_file() or file.stat().st_size < 2000:
            return False
    return True


def fingerprint(folder, lo, hi, edition, source_hash):
    h = hashlib.sha256(source_hash + repr(edition).encode())
    for i in range(lo, hi):
        info = (folder / f"{i:05d}.jpg").stat()
        h.update(f"{i}:{info.st_size}:{info.st_mtime_ns}\n".encode())
    return h.hexdigest()


def inputs(edition):
    scripts = [
        Path(__file__).with_name("letterpress.py"),
        Path(__file__).with_name("release.py"),
        Path(cinema.__file__),
        ROOT / "tools/film/print_stock.py",
        ROOT / "tools/film/lettering.py",
    ]
    sources = [*scripts, *sorted((ROOT / "assets/lettering").glob("*.ttf")), edition.score]
    return hashlib.sha256(b"".join(p.read_bytes() for p in sources)).digest()


def check_timeline(file, edition):
    count = edition.seconds * edition.fps
    cinema.verify(file, edition, count)
    probe = json.loads(
        sp.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=time_base:packet=pts,duration,flags",
                "-of",
                "json",
                str(file),
            ]
        )
    )
    step = 1 / (Fraction(probe["streams"][0]["time_base"]) * edition.fps)
    if step.denominator != 1:
        raise ValueError("The video time base cannot describe every exposure exactly")
    packets = sorted(probe["packets"], key=lambda packet: int(packet["pts"]))
    if len(packets) != count:
        raise ValueError("Missing video packets")
    for index, packet in enumerate(packets):
        if int(packet["pts"]) != step * index or int(packet["duration"]) != step:
            raise ValueError(f"Uneven presentation time at frame {index}")
    for cut in edition.shots:
        if "K" not in packets[cut]["flags"]:
            raise ValueError(f"Missing keyframe at shot {cut}")
    print("Verified", count, "presentation times and all shot boundaries", flush=True)


def join(edition, directory, files, target):
    manifest = directory / "picture.ffconcat"
    lines = ["ffconcat version 1.0"]
    for (lo, hi), part in sorted(files.items()):
        if part.parent != directory or not part.name.replace(".mp4", "").replace("-", "").isdigit():
            raise ValueError("Invalid cut path")
        lines += ["file " + part.name, "duration %.9f" % ((hi - lo) / edition.fps)]
    manifest.write_text("\n".join(lines) + "\n", encoding="ascii", newline="\n")
    target.parent.mkdir(parents=True, exist_ok=True)
    draft = target.with_suffix(".pending.mp4")
    sp.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-nostdin",
            "-xerror",
            "-y",
            # Discard the intermediate AAC tracks without using their negative
            # priming time as an offset for the first video presentation.
            "-copyts",
            "-f",
            "concat",
            "-safe",
            "1",
            "-i",
            str(manifest),
            "-i",
            str(edition.score),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-map_metadata",
            "-1",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "288k",
            "-ar",
            "48000",
            "-ac",
            "2",
            "-metadata",
            "title=" + edition.stem,
            "-metadata",
            "comment=千禧年汕头小公园的记忆重构 · 原创三维场景逐帧拍摄",
            "-movflags",
            "+faststart+write_colr",
            str(draft),
        ],
        check=True,
    )
    check_timeline(draft, edition)
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-xerror",
            "-nostdin",
            "-i",
            str(draft),
            "-map",
            "0:v:0",
            "-map",
            "0:a:0",
            "-f",
            "null",
            "-",
        ],
        check=True,
    )
    draft.replace(target)
    print("Full decode passed", target, f"{target.stat().st_size / (1 << 20):.2f} MiB", flush=True)


def run(name, folder, wait, destination=None):
    edition = PRINTS[name]
    target = destination or edition.file
    folder = folder or edition.stock
    if BOUNDS[-1] != edition.fps * edition.seconds or set(BOUNDS[:-1]) - set(edition.shots):
        raise ValueError("Update the segment plan to match the current camera cuts")
    directory = ROOT / "build/print/segments" / name
    directory.mkdir(parents=True, exist_ok=True)
    segments = {(lo, hi): directory / f"{lo:05d}-{hi:05d}.mp4" for lo, hi in zip(BOUNDS, BOUNDS[1:])}
    pending = dict(segments)
    source_hash = inputs(edition)
    until = time.monotonic() + wait
    while pending:
        for (lo, hi), item in list(pending.items()):
            if not available(folder, lo, hi):
                continue
            key = fingerprint(folder, lo, hi, edition, source_hash)
            note = item.with_suffix(".sha256")
            if not item.exists() or not note.exists() or note.read_text().strip() != key:
                print("Printing", name, lo, hi, flush=True)
                cinema.encode(edition, item, folder, lo, hi)
                if fingerprint(folder, lo, hi, edition, source_hash) != key:
                    raise RuntimeError(f"Exposures changed during print {item}")
                note.write_text(key, encoding="ascii")
            else:
                cinema.verify(item, edition, hi - lo)
            del pending[lo, hi]
            print("Cuts ready", len(segments) - len(pending), "of", len(segments), flush=True)
        if pending:
            if time.monotonic() >= until:
                raise TimeoutError(f"Missing source frames for {list(pending)}")
            time.sleep(6)
    for (lo, hi), item in segments.items():
        if fingerprint(folder, lo, hi, edition, source_hash) != item.with_suffix(".sha256").read_text():
            raise RuntimeError(f"Shot changed after encoding {item.name}")
    join(edition, directory, segments, target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition", choices=PRINTS)
    parser.add_argument(
        "--stock", type=Path, help="Frame directory, default is feature-wide or feature-phone"
    )
    parser.add_argument("--wait", type=int, default=0, help="How many seconds to allow for the final camera")
    parser.add_argument("--output", type=Path, help="Alternative output path")
    parser.add_argument("--verify", type=Path, help="Check the timing of an existing master")
    args = parser.parse_args()
    if args.verify:
        check_timeline(args.verify, PRINTS[args.edition])
    else:
        run(args.edition, args.stock.resolve() if args.stock else None, args.wait, args.output)


if __name__ == "__main__":
    main()
