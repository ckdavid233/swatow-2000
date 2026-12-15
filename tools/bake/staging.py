"""Derive production cues from the same vertices as the playable district.

The header and the eight words per occurrence are little-endian. A descriptor
is shared across repeated materials. No proxy objects or second street model.
"""
from __future__ import annotations
import json
import struct
import numpy as np


class Plan:
    def __init__(self, tags):
        self.tags = tags
        self.books = {}
        self.parts = []

    def collect(self, item, stage, section, material, pos, vertices, instances):
        section = section.partition("/")[0]
        points = pos[: vertices * instances].reshape(instances, vertices, 3)
        lo, hi = points.min(axis=1), points.max(axis=1)
        added = len(pos) - vertices * instances
        # The cavity cutter appends triangulated wall returns. Every new
        # triangle uses the appended vertices only; never split a triangle.
        part = np.empty((instances + bool(added), 8), "<f4")
        part[:instances, :3] = (lo + hi) * 0.5
        part[:instances, 3:6] = hi - lo
        part[:instances, 6] = vertices

        def number(tag):
            key = (int(stage), section, material, tag)
            return self.books.setdefault(key, len(self.books))

        labels = self.tags.get(str(item))
        if labels is not None:
            assert len(labels) == instances
            part[:instances, 7] = [number(s) for s in labels]
        else:
            part[:instances, 7] = number("")
        if added:
            extra = pos[-added:]
            low, high = extra.min(axis=0), extra.max(axis=0)
            part[-1, :3] = (low + high) * 0.5
            part[-1, 3:6] = high - low
            part[-1, 6:] = (added, number(""))
        self.parts.append(part)

    def bytes(self, vertices):
        records = np.concatenate(self.parts)
        assert np.isfinite(records).all()
        assert records[:, 6].astype("i8").sum() == vertices
        assert (records[:, 6] > 0).all()
        book = json.dumps(list(self.books), ensure_ascii=False, separators=(",", ":")).encode("utf8")
        head = struct.pack("<4sIII", b"STW1", vertices, len(records), len(book))
        return head + records.tobytes() + book


def main():
    from baker import mesh, meta, gzipData, log, B

    if "units" not in meta:
        raise RuntimeError("Generate the scene before recording its construction cues.")
    plan = Plan(meta["units"])
    vertices = len(mesh(plan.collect)[0])
    world = json.loads((B / "world.json").read_text(encoding="utf8"))
    if vertices != world["vertices"]:
        raise RuntimeError("Rebuild the geometric bake before recording assembly.")
    log("Occurrence batches", len(plan.parts), "semantic descriptors", len(plan.books))
    gzipData(plan.bytes(vertices), "scaffold.gz", 5)


if __name__ == "__main__":
    main()
