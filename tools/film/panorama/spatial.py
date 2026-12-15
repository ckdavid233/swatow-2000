"""Label a full monoscopic sphere in a nonfragmented FFmpeg AVC or HEVC MP4 export.

Follow both spatial-media specifications, including the track-level XML for
legacy players. Only moov is rewritten. Chunk offsets in every track move
together, including the interleaved AAC. Never apply this to a flat video.
"""
import argparse
from io import BytesIO
from pathlib import Path
import shutil
import struct

GUID = bytes.fromhex("ffcc8263f8554a938814587a02521fdd")
SOURCE = b"Swatow 2000, six synchronized WebGPU views"
XML = b"""<?xml version="1.0" encoding="UTF-8"?>
<rdf:SphericalVideo xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:GSpherical="http://ns.google.com/videos/1.0/spherical/">
<GSpherical:Spherical>true</GSpherical:Spherical>
<GSpherical:Stitched>true</GSpherical:Stitched>
<GSpherical:StitchingSoftware>Swatow 2000</GSpherical:StitchingSoftware>
<GSpherical:ProjectionType>equirectangular</GSpherical:ProjectionType>
<GSpherical:StereoMode>mono</GSpherical:StereoMode>
</rdf:SphericalVideo>"""


def box(kind, payload):
    return struct.pack(">I4s", len(payload) + 8, kind) + payload


def full(kind, payload):
    return box(kind, bytes(4) + payload)


def projection():
    angles = full(b"prhd", bytes(12))
    bounds = full(b"equi", bytes(16))
    info = full(b"svhd", SOURCE + b"\0")
    return full(b"st3d", b"\0") + box(b"sv3d", info + box(b"proj", angles + bounds))


def atoms(stream, limit):
    pos = 0
    while pos < limit:
        stream.seek(pos)
        size, kind = struct.unpack(">I4s", stream.read(8))
        h = 8
        if size == 1:
            h = 16
            size = struct.unpack(">Q", stream.read(8))[0]
        if size == 0:
            size = limit - pos
        if size < h or size + pos > limit:
            raise ValueError(f"Invalid {kind!r} extent at {pos}")
        yield pos, size, kind, h
        pos += size


def children(payload):
    for i, n, k, h in atoms(BytesIO(payload), len(payload)):
        yield k, payload[i + h : i + n]


def adjust(kind, payload, change):
    # Fast-start in a single mdat. Do not touch sample sizes or durations.
    fmt = "I" if kind == b"stco" else "Q"
    n = struct.unpack_from(">I", payload, 4)[0]
    f = struct.Struct(f">{n}{fmt}")
    offsets = f.unpack(payload[8:])
    return payload[:8] + f.pack(*(p + change for p in offsets))


def rebuild(track, change):
    edited = 0

    def copy(group):
        nonlocal edited
        out = []
        for kind, payload in children(group):
            if kind in (b"mdia", b"minf", b"stbl"):
                payload = copy(payload)
            elif kind == b"stsd":
                payload = payload[:8] + copy(payload[8:])
            elif kind in (b"avc1", b"avc3", b"hvc1", b"hev1"):
                w, h = struct.unpack_from(">HH", payload, 24)
                if w != 2 * h:
                    raise ValueError(f"Expected a full 2:1 sphere, got {w}x{h}")
                if any(name in (b"sv3d", b"st3d") for name, _ in children(payload[78:])):
                    raise ValueError("Spherical sample entry already present")
                payload += projection()
                edited += 1
            elif kind == b"uuid" and payload.startswith(GUID):
                raise ValueError("Already has spherical XML")
            elif kind in (b"stco", b"co64") and change:
                payload = adjust(kind, payload, change)
            out.append(box(kind, payload))
        return b"".join(out)

    base = copy(track)
    return base + (box(b"uuid", GUID + XML) if edited else b""), edited


def patch(movie, change):
    total = 0
    out = []
    for name, content in children(movie):
        if name == b"trak":
            content, changed = rebuild(content, change)
            total += changed
        out.append(box(name, content))
    if total != 1:
        raise ValueError(f"Expected one video sample description, got {total}")
    return box(b"moov", b"".join(out))


def label(src, dest):
    src = Path(src)
    dest = Path(dest)
    if src.resolve() == dest.resolve():
        raise ValueError("Use a new file for the labelled MP4")
    tmp = dest.with_suffix(".sphere.partial.mp4")
    if tmp.resolve() == src.resolve():
        raise ValueError("Cannot replace input")
    limit = src.stat().st_size
    with src.open("rb") as inp:
        index = list(atoms(inp, limit))
        if any(k in (b"moof", b"sidx") for _, _, k, _ in index):
            raise ValueError("Fragmented movies are unsupported")
        ((p, size, _, h),) = [ent for ent in index if ent[2] == b"moov"]
        ((media, _, _, _),) = [ent for ent in index if ent[2] == b"mdat"]
        inp.seek(p + h)
        original = inp.read(size - h)
        new = patch(original, 0)
        delta = len(new) - size
        if media > p:
            new = patch(original, delta)
            assert len(new) == size + delta
        with tmp.open("wb") as sink:
            inp.seek(0)
            left = p
            while left:
                block = inp.read(min(left, 4 * 1024**2))
                if not block:
                    raise EOFError("Missing data before moov")
                sink.write(block)
                left -= len(block)
            sink.write(new)
            inp.seek(p + size)
            shutil.copyfileobj(inp, sink, 4 * 1024**2)
    if tmp.stat().st_size != limit + delta:
        raise IOError("Output length changed")
    tmp.replace(dest)


if __name__ == "__main__":
    arg = argparse.ArgumentParser()
    arg.add_argument("src", type=Path)
    arg.add_argument("dst", type=Path)
    cfg = arg.parse_args()
    label(cfg.src, cfg.dst)
