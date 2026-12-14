"""Read a finished master after the source stills have been retired.
Keep colour signalling and decoded timecodes independent of the title edit.
"""
import json
import os
import subprocess as sp
from fractions import Fraction
from functools import lru_cache
from PIL import Image


@lru_cache(maxsize=8)
def inspect_master(file, frames, fps):
    data = sp.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-of", "json", file]
    )
    stream = json.loads(data)["streams"][0]
    if (stream["width"], stream["height"]) != (2160, 3840) or int(stream["nb_frames"]) != frames:
        raise ValueError("Expected a complete 2160x3840 master")
    if (
        Fraction(stream["avg_frame_rate"]) != fps
        or Fraction(stream["r_frame_rate"]) != fps
        or stream["color_space"] != "bt709"
        or stream["color_range"] != "tv"
    ):
        raise ValueError("Unexpected master timing or colour space")


def take_still(src, master, n, count, fps):
    if not (0 <= n < count):
        raise IndexError("Frame outside film")
    original = src / f"{n:05d}.jpg"
    if original.is_file():
        with Image.open(original) as pic:
            return pic.convert("RGB"), False
    inspect_master(master, count, fps)
    # Seek after the previous frame, before the requested one, to avoid
    # rounding a non-representable frame boundary to the next frame.
    t = max(0.0, (n - 0.25) / fps)
    rgb = sp.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-xerror",
            "-ss",
            f"{t:.8f}",
            "-i",
            master,
            "-map",
            "0:v:0",
            "-an",
            "-frames:v",
            "1",
            "-vf",
            "scale=iw:ih:in_color_matrix=bt709:in_range=tv:out_range=pc:flags=lanczos+accurate_rnd+full_chroma_int",
            "-pix_fmt",
            "rgb24",
            "-f",
            "rawvideo",
            "pipe:1",
        ]
    )
    return Image.frombytes("RGB", (2160, 3840), rgb), True


def signal_rec709(src, dst):
    """Check both colour descriptions after encoding. FFmpeg can inherit
    unspecified primaries from an overlaid still. The actual conversion is
    already done in colour(). A stream copy only corrects the headers here.
    """

    def tagged(file):
        fields = "color_range,color_primaries,color_transfer,color_space"
        data = sp.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=" + fields,
                "-of",
                "json",
                file,
            ]
        )
        video = json.loads(data)["streams"][0]
        return video.get("color_range") == "tv" and all(
            video.get(k) == "bt709" for k in fields.split(",")[1:]
        )

    if tagged(src):
        if src != dst:
            os.replace(src, dst)
        return
    print("Writing Rec.709 to the MP4 and H.264 headers without recompression", flush=True)
    temp = dst.with_suffix(".vui.mp4")
    sp.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-y",
            "-i",
            src,
            "-map",
            "0:v:0",
            "-map",
            "0:a:0",
            "-map_metadata",
            "0",
            "-c",
            "copy",
            "-bsf:v",
            "h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
            "-color_range:v",
            "tv",
            "-colorspace:v",
            "bt709",
            "-color_primaries:v",
            "bt709",
            "-color_trc:v",
            "bt709",
            "-movflags",
            "+faststart+write_colr",
            temp,
        ],
        check=True,
    )
    if not tagged(temp):
        raise RuntimeError("Inconsistent colour tags on the H.264 stream")
    os.replace(temp, dst)
    if src != dst and src == dst.with_suffix(".tmp.mp4"):
        src.unlink()
