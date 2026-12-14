"""Conform the vertical reel from numbered exposures and uncompressed sound.

Use the exact same grade for the subtitled delivery and the text-free 4K
master. Keep the picture in 4:4:4 until after the lettering. All in and out
points refer to frame numbers on the 30 Hz camera timeline.
"""
import argparse
import subprocess as sp
from pathlib import Path
from time import perf_counter
from PIL import Image
import soundfile as sf
from lettering import ART, ROOT, plates
from master import inspect_master, signal_rec709
from print_stock import PRINT, cube

FPS, COUNT = 30, 900
SRC = ROOT / "build" / "tests" / "final-4k"
WAV = ROOT / "build" / "mix" / "open-again.wav"
NAME = "汕头小公园·再转一圈"
DELIVERY = ROOT / "dist" / "film"
REEL = DELIVERY / (NAME + ".mp4")
MASTER = DELIVERY / (NAME + "-4K无字版.mp4")


def check_negative(start, end, src=SRC):
    if src.is_file():
        inspect_master(src, COUNT, FPS)
    else:
        check_stills(src, start, end)
    check_mix(start, end)


def check_stills(src, start, end):
    for n in range(start, end):
        frame = src / f"{n:05d}.jpg"
        with Image.open(frame) as pic:
            if not (pic.format == "JPEG" and pic.size == (2160, 3840)):
                raise ValueError(f"Source frame {n} is {pic.format}, {pic.size}")
            pic.verify()


def check_mix(start, end):
    sound = sf.info(str(WAV))
    if not (sound.samplerate == 48000 and sound.frames == 48000 * COUNT // FPS and sound.channels == 2):
        raise ValueError("Unexpected audio format or duration")
    print(f"Conforming frames [{start},{end}), audio {sound.subtype} / 48 kHz stereo", flush=True)


def colour(width, amount=1):
    height = width * 16 // 9
    path = cube(amount).relative_to(ROOT).as_posix()
    # The browser canvas is exported as full-range JPEG with a 601 matrix.
    # Convert explicitly and apply the display LUT at 16 bit. Avoid a second
    # chroma resampling on thin eaves and the red tubes of the shop signs.
    return (
        f"scale={width}:{height}:flags=lanczos+accurate_rnd+full_chroma_int:in_range=pc:out_range=pc:in_color_matrix=bt601,"
        f"format=gbrp16le,lut3d=file={path}:interp=tetrahedral,"
        "scale=iw:ih:flags=accurate_rnd+full_chroma_int:in_range=pc:out_range=tv:out_color_matrix=bt709,"
        f"format=yuv444p,setsar=1,unsharp=5:5:{.132 if width==1080 else .078}:3:3:0."
    )


def encode(dest, start=0, end=COUNT, clean=False, quick=False, src=SRC):
    if not 0 <= start < end <= COUNT:
        raise ValueError("Bad edit boundaries")
    check_negative(start, end, src)
    frames = end - start
    dest = Path(dest).resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)
    partial = dest.with_suffix(".tmp.mp4")
    width = 2160 if clean else 1080
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-v",
        "error",
        "-nostdin",
        "-y",
        "-xerror",
        "-filter_complex_threads",
        "6",
    ]
    if src.is_file():
        if clean or dest == src.resolve():
            raise ValueError("A graded master can only feed a separate subtitled edit")
        cmd += ["-threads", "6", "-ss", f"{start/FPS:.9f}", "-i", str(src.resolve())]
        # Do not apply the print LUT twice or tag the Rec.709 source as JPEG.
        stock = f"scale={width}:{width*16//9}:in_range=tv:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv444p,setsar=1"
    else:
        cmd += [
            "-threads",
            "3",
            "-framerate",
            str(FPS),
            "-start_number",
            str(start),
            "-i",
            str(src.resolve() / "%05d.jpg"),
        ]
        stock = colour(width)
    cmd += ["-ss", f"{start/FPS:.9f}", "-i", str(WAV)]
    graph = [f"[0:v]{stock},setpts=PTS-STARTPTS[stock]"]
    base = "stock"
    seen = 0
    for layer in [] if clean else plates():
        if layer.start >= end or layer.stop <= start:
            continue
        a, b = layer.start - start, layer.stop - start
        cutin, cutout = max(0, a), min(frames, b)
        tile = ART / (layer.name + ".png")
        index = 2 + seen
        cmd.extend(["-framerate", str(FPS), "-i", str(tile)])
        # Start the still only when needed. The fade clocks are local to the
        # plate, including when checking a short range in the middle of a fade.
        src0 = max(0, -a)
        pre = f"[{index}:v]format=rgba,loop=loop={cutout-cutin+src0+2}:size=1:start=0,settb=1/{FPS},setpts=N"
        if layer.attack:
            pre += f",fade=t=in:start_frame=0:nb_frames={layer.attack}:alpha=1"
        if layer.release:
            pre += f",fade=t=out:start_frame={b-a-layer.release}:nb_frames={layer.release}:alpha=1"
        pre += f",trim=start_frame={src0},setpts=PTS-STARTPTS+{cutin}[l{seen}]"
        graph.append(pre)
        graph.append(
            f"[{base}][l{seen}]overlay=x=0:y={layer.top}:format=yuv444:eof_action=pass:repeatlast=0:enable='between(n,{cutin},{cutout-1})'[v{seen}]"
        )
        base = f"v{seen}"
        seen += 1
    graph.append(f"[{base}]format=yuv420p[screen]")
    (PRINT / ("clean.filter" if clean else "reel.filter")).write_text(";\n".join(graph), encoding="utf8")
    cmd += [
        "-filter_complex",
        ";".join(graph),
        "-map",
        "[screen]",
        "-map",
        "1:a:0",
        "-t",
        f"{frames/FPS:.9f}",
        "-r",
        str(FPS),
        "-fps_mode:v",
        "cfr",
        "-metadata",
        "title=再转一圈 · 汕头小公园",
        "-metadata",
        "comment=千禧年汕头的记忆重构 · HTML / WebGPU 原创三维短片",
        "-c:v",
        "libx264",
        "-threads",
        "10",
        "-preset",
        "veryfast" if quick else "medium" if clean else "slow",
        "-crf",
        "15.9" if quick else "15.3" if clean else "13.9",
        "-profile:v",
        "high",
        "-level:v",
        "5.1" if clean else "4.2",
        "-maxrate",
        "112M" if clean else "47M",
        "-bufsize",
        "175M" if clean else "75M",
        "-x264-params",
        "aq-mode=3:aq-strength=0.83:deblock=-1,-1:chroma-qp-offset=-1:force-cfr=1",
        "-g",
        "60",
        "-keyint_min",
        "12",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-color_range",
        "tv",
        "-c:a",
        "aac",
        "-b:a",
        "288k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
        "-progress",
        "pipe:1",
        "-stats_period",
        "6",
        str(partial),
    ]
    start_time = perf_counter()
    with sp.Popen(cmd, cwd=ROOT, stdout=sp.PIPE, encoding="utf8") as proc:
        for line in proc.stdout:
            if line.startswith("frame="):
                n = int(line.split("=", 1)[1])
                print(f"{n:4}/{frames} frames  {perf_counter()-start_time:6.1f}s", flush=True)
        if proc.wait() != 0:
            raise RuntimeError("Encode failed")
    signal_rec709(partial, dest)
    print(f"{dest.name} {dest.stat().st_size/1e6:.2f} MB", flush=True)
    return dest


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=("clean", "release", "both", "check", "tags"))
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--stop", type=int, default=155)
    ap.add_argument("--source", type=Path, default=SRC)
    args = ap.parse_args()
    if args.mode == "tags":
        for p in (REEL, MASTER):
            if p.is_file():
                signal_rec709(p, p)
        return
    if args.source.is_file() and args.mode in ("clean", "both"):
        ap.error("Choose check or release when reading a graded master")
    if args.mode == "check":
        encode(PRINT / "proof.mp4", args.start, args.stop, False, True, args.source)
    if args.mode in ("release", "both"):
        encode(REEL, src=args.source)
    if args.mode in ("clean", "both"):
        encode(MASTER, clean=True, src=args.source)


if __name__ == "__main__":
    main()
