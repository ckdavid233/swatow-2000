"""Produce the wide print, its clean negative, or the six-camera sphere.

All sources are actual captured frames. Spherical exports keep the full
latitude range, including both poles. No subtitles are flattened onto them.
"""
import argparse
import json
import subprocess as sp
import sys
from dataclasses import dataclass
from pathlib import Path
from time import perf_counter
from fractions import Fraction

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE.parent))
from print_stock import cube, PRINT
from master import signal_rec709
from spatial import label
import titles


@dataclass(frozen=True)
class Edition:
    stem: str
    w: int
    h: int
    fps: int
    crf: float
    peak: int
    level: str
    sphere: bool = False
    hevc: bool = False
    words: bool = False
    seconds: int = 30

    @property
    def file(self):
        return ROOT / "dist" / "film" / (self.stem + ".mp4")

    @property
    def score(self):
        if self.seconds == 60:
            return ROOT / "build" / "mix" / "lantern-minute.wav"
        return ROOT / "build" / "mix" / ("lantern-sphere.wav" if self.sphere else "lantern-wide.wav")

    @property
    def stock(self):
        if self.seconds == 60:
            return ROOT / "build" / "tests" / ("minute-phone" if self.h > self.w else "minute")
        flat = "phone" if self.h > self.w else "wide-4k"
        return ROOT / "build" / "tests" / ("sphere-8k" if self.sphere else flat)

    @property
    def shots(self):
        if self.seconds == 60:
            from minute import offset

            return offset[:-1]
        seq = HERE / ("faces.mjs" if self.sphere else "manifest.mjs")
        cuts = json.loads(sp.check_output(["node", seq, "cuts"], cwd=ROOT))
        return [(c["first"] if self.sphere else c["inPoint"]) for c in cuts]


EDITIONS = {
    "portrait": Edition("汕头小公园·鱼灯亮时-一分钟竖版", 1080, 1920, 30, 14.1, 39, "4.2", words=True, seconds=60),
    "minute": Edition("汕头小公园·鱼灯亮时-一分钟", 1920, 1080, 30, 14.1, 39, "4.2", words=True, seconds=60),
    "phone": Edition("汕头小公园·鱼灯亮时-抖音竖版", 1080, 1920, 60, 14.2, 46, "4.2", words=True),
    "uhd": Edition("汕头小公园·鱼灯亮时-4K纪念版", 3840, 2160, 60, 15.1, 122, "5.2", words=True),
    "clean": Edition("汕头小公园·鱼灯亮时-4K无字版", 3840, 2160, 60, 15.25, 129, "5.2"),
    "release": Edition("汕头小公园·鱼灯亮时", 1920, 1080, 60, 14.2, 46, "4.2", words=True),
    "sphere": Edition("汕头小公园·站在街心-360全景", 4096, 2048, 30, 15.48, 92, "5.1", sphere=True),
    "archive": Edition("汕头小公园·站在街心-8K全景", 7680, 3840, 30, 16.5, 155, "6.1", sphere=True, hevc=True),
}


def probe(path):
    return json.loads(
        sp.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    )


def verify(path, edition, frames):
    streams = probe(path)["streams"]
    (v,) = [s for s in streams if s["codec_type"] == "video"]
    (a,) = [s for s in streams if s["codec_type"] == "audio"]
    if (v["width"], v["height"], int(v["nb_frames"])) != (edition.w, edition.h, frames):
        raise ValueError("Incorrect raster or frame count")
    if any(Fraction(v[key]) != edition.fps for key in ("avg_frame_rate", "r_frame_rate")):
        raise ValueError("A nonuniform frame rate was detected")
    if not (a["channels"] == 2 and a["sample_rate"] == "48000" and a["codec_name"] == "aac"):
        raise ValueError("Expected a 48 kHz stereo AAC master")
    for stream in [a, v]:
        if (
            abs(float(stream["duration"]) - frames / edition.fps) > 0.0015
            or abs(float(stream["start_time"])) > 0.001
        ):
            raise ValueError("A track is out of sync")
    if v.get("color_range") != "tv" or any(
        v.get(k) != "bt709" for k in ("color_space", "color_transfer", "color_primaries")
    ):
        raise ValueError("Missing Rec.709 tags")
    projection = next(
        (s for s in v.get("side_data_list", []) if s.get("side_data_type") == "Spherical Mapping"), {}
    )
    if (projection.get("projection") == "equirectangular") != edition.sphere:
        raise ValueError("Incorrect projection")
    print(
        "Checked",
        path.name,
        v["codec_name"],
        v["width"],
        v["height"],
        frames,
        edition.fps,
        v["duration"],
        a["duration"],
        projection.get("projection", "flat"),
        flush=True,
    )


def stock(negative, edition):
    w, h = edition.w, edition.h
    base = f"scale={w}:{h}:flags=lanczos+accurate_rnd+full_chroma_int:"
    if negative.is_file():
        if not edition.words or edition.h > edition.w:
            raise ValueError("A graded source may feed the captioned print only")
        verify(negative, EDITIONS["clean"], 1800)
        return (
            base
            + "in_range=tv:out_range=tv:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv444p,setsar=1"
        )
    if edition.hevc:
        fmt = "yuv444p10le"
    else:
        fmt = "yuv444p"
    grade = cube().relative_to(ROOT).as_posix()
    # The WebGPU canvas is saved as full-range 601 JPEG. Convert into
    # high-precision RGB before grading and signal the limited 709 output.
    return (
        base + "in_range=pc:out_range=pc:in_color_matrix=bt601,format=gbrp16le,"
        f"lut3d=file={grade}:interp=tetrahedral,"
        "scale=iw:ih:flags=accurate_rnd+full_chroma_int:in_range=pc:out_range=tv:out_color_matrix=bt709,"
        f"format={fmt},setsar=1,unsharp=5:5:{.117 if edition.words else .073}:3:3:0"
    )


def layers(cmd, e, src, inpoint, outpoint):
    graph = [f"[0:v]{stock(src,e)},setpts=PTS-STARTPTS[base]"]
    current = "base"
    if e.words:
        if hasattr(e, "plates"):
            cards = e.plates()
        else:
            if e.seconds == 60:
                from longtitles import LONG

                titles.CUES = LONG
            titles.make(e.w, e.h)
            cards = titles.composed(e.w, e.h)
        seen = 0
        for cue in cards:
            if cue.head >= outpoint or cue.tail <= inpoint:
                continue
            lo = max(0, cue.head - inpoint)
            hi = min(outpoint - inpoint, cue.tail - inpoint)
            offset = max(0, inpoint - cue.head)
            cmd += ["-framerate", str(e.fps), "-i", str(cue.file)]
            plate = (
                f"[{2+seen}:v]format=rgba,loop=loop={hi-lo+offset+2}:size=1:start=0,"
                f"settb=1/{e.fps},setpts=N"
            )
            if cue.head:
                plate += f",fade=t=in:start_frame=0:nb_frames={cue.fade}:alpha=1"
            plate += f",fade=t=out:start_frame={cue.tail-cue.head-cue.fade-1}:nb_frames={cue.fade}:alpha=1"
            plate += f",trim=start_frame={offset},setpts=PTS-STARTPTS+{lo}[p{seen}]"
            graph.append(plate)
            graph.append(
                f"[{current}][p{seen}]overlay=x={cue.x}:y={cue.y}:format=yuv444:eof_action=pass:repeatlast=0:enable='between(n,{lo},{hi-1})'[v{seen}]"
            )
            current = f"v{seen}"
            seen += 1
    fmt = "yuv420p10le" if e.hevc else "yuv420p"
    graph.append(
        f"[{current}]format={fmt},setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709[result]"
    )
    cmd += ["-filter_complex", ";".join(graph), "-map", "[result]", "-map", "1:a:0"]


def codec(e, quick, hardware):
    if e.hevc:
        if hardware:
            return [
                "-c:v",
                "hevc_nvenc",
                "-preset",
                "p6",
                "-profile:v",
                "main10",
                "-tag:v",
                "hvc1",
                "-rc",
                "vbr",
                "-cq",
                str(e.crf),
                "-b:v",
                "0",
                "-tier",
                "high",
                "-level:v",
                e.level,
                "-spatial_aq",
                "1",
                "-aq-strength",
                "7",
                "-bf",
                "3",
                "-multipass",
                "qres",
                "-maxrate",
                f"{e.peak}M",
                "-bufsize",
                f"{e.peak*2}M",
            ]
        return [
            "-c:v",
            "libx265",
            "-preset",
            "ultrafast" if quick else "fast",
            "-tag:v",
            "hvc1",
            "-level:v",
            e.level,
            "-crf",
            str(e.crf),
            "-profile:v",
            "main10",
            "-x265-params",
            f"pools=10:frame-threads=3:high-tier=1:level-idc={e.level}:aq-mode=3:aq-strength=.82:colorprim=bt709:transfer=bt709:colormatrix=bt709:range=limited:log-level=error:vbv-maxrate={e.peak*1000}:vbv-bufsize={e.peak*2000}",
        ]
    return [
        "-c:v",
        "libx264",
        "-threads",
        "10",
        "-preset",
        "veryfast" if quick else "slow" if e.words and e.w < 3000 else "medium",
        "-crf",
        str(e.crf),
        "-profile:v",
        "high",
        "-level:v",
        e.level,
        "-maxrate",
        f"{e.peak}M",
        "-bufsize",
        f"{e.peak*15//10}M",
        "-x264-params",
        "aq-mode=3:aq-strength=0.83:deblock=-1,-1:chroma-qp-offset=-1:force-cfr=1",
    ]


def encode(e, dest, src, start, end, quick=False, hardware=False):
    assert 0 <= start < end <= e.seconds * e.fps
    if src.is_dir():
        for n in range(start, end):
            pic = src / f"{n:05d}.jpg"
            if not pic.is_file() or pic.stat().st_size < 2000:
                raise FileNotFoundError(pic)
    if not e.score.is_file():
        raise FileNotFoundError(e.score)
    if src == dest:
        raise ValueError("Keep source and destination separate")
    dest.parent.mkdir(parents=True, exist_ok=True)
    temp = dest.with_suffix(".tmp.mp4")
    tagged = dest.with_suffix(".709.mp4")
    candidate = dest.with_suffix(".checked.mp4")
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-v",
        "error",
        "-nostdin",
        "-xerror",
        "-y",
        "-filter_complex_threads",
        "7",
    ]
    if src.is_file():
        cmd += ["-threads", "5", "-ss", f"{start/e.fps:.9f}", "-i", str(src)]
    else:
        cmd += [
            "-threads",
            "3",
            "-framerate",
            str(e.fps),
            "-start_number",
            str(start),
            "-i",
            str(src / "%05d.jpg"),
        ]
    cmd += ["-ss", f"{start/e.fps:.9f}", "-i", str(e.score)]
    layers(cmd, e, src, start, end)
    cmd += [
        "-t",
        f"{(end-start)/e.fps:.9f}",
        "-r",
        str(e.fps),
        "-fps_mode:v",
        "cfr",
        "-metadata",
        "title=" + e.stem,
        "-metadata",
        "comment=千禧年汕头小公园的记忆重构 · 原创三维场景逐帧拍摄",
    ]
    cmd += codec(e, quick, hardware)
    if start or end != e.fps * e.seconds:
        pace = (end - start) / e.fps
        cmd += ["-af", f"afade=t=out:st={max(0.,pace-.372):.6f}:d={min(.372,pace):.6f}"]
    markers = ",".join(f"{(f-start)/e.fps:.8f}" for f in e.shots if start < f < end)
    if markers:
        cmd += ["-force_key_frames", markers]
    cmd += [
        "-g",
        str(2 * e.fps),
        "-keyint_min",
        str(e.fps // 4),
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
        "+faststart+write_colr",
        "-progress",
        "pipe:1",
        "-stats_period",
        "7",
        str(temp),
    ]
    clock = perf_counter()
    with sp.Popen(cmd, cwd=ROOT, stdout=sp.PIPE, encoding="utf8") as proc:
        for line in proc.stdout:
            if line.startswith("frame="):
                n = int(line.split("=")[-1])
                print(f"{n}/{end-start} in {perf_counter()-clock:.1f}s", flush=True)
        if proc.wait():
            raise RuntimeError("FFmpeg print failed")
    if e.hevc:
        temp.replace(tagged)
    else:
        signal_rec709(temp, tagged)
        if temp.exists():
            temp.unlink()
    if e.sphere:
        label(tagged, candidate)
        tagged.unlink()
    else:
        tagged.replace(candidate)
    verify(candidate, e, end - start)
    candidate.replace(dest)
    print("Written", dest, f"{dest.stat().st_size/2**20:.2f} MiB", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("edition", choices=EDITIONS)
    parser.add_argument("--source", type=Path, help="Frame directory or, for new titles only, a clean master")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--end", type=int)
    parser.add_argument("--quick", action="store_true")
    parser.add_argument("--hardware", action="store_true", help="HEVC NVENC on a compatible local GPU")
    args = parser.parse_args()
    ed = EDITIONS[args.edition]
    end = args.end or ed.seconds * ed.fps
    if not args.out and (args.start or end != ed.fps * ed.seconds or args.quick):
        parser.error("Use a separate --out for a test print")
    encode(
        ed,
        (args.out or ed.file).resolve(),
        (args.source or ed.stock).resolve(),
        args.start,
        end,
        args.quick,
        args.hardware,
    )
