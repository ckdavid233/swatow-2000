"""Split the same 7,200 exposures across verified Linux WebGPU adapters.

Rendering stills only. No instance provisioning, remote access or uploads.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import subprocess as sp
import sys
from time import monotonic

from devices import environment

ROOT = Path(__file__).resolve().parents[3]
CAMERA = ROOT / "tools/film/capture.py"
SEQUENCE = ROOT / "tools/film/shower/manifest.mjs"
SIZES = {"wide": (3840, 2160), "phone": (1440, 2560)}
BENCH = (
    70,
    693,
    983,
    1245,
    1756,
    2371,
    2698,
    3070,
    3633,
    4335,
    4661,
    4911,
    5281,
    5583,
    5822,
    6007,
    6151,
    6423,
    6719,
    7171,
)


def load_cuts():
    return json.loads(sp.check_output(["node", str(SEQUENCE), "cuts"], cwd=ROOT))


def schedule(cuts, count, bounds):
    """Balance short, contiguous camera runs by their actual sample count."""
    first, end = bounds
    bins = [[] for _ in range(count)]
    loads = [0] * count
    if count < 1 or not 0 <= first < end <= cuts[-1]["end"]:
        raise ValueError("Invalid camera count or interval")
    runs = []
    for cut in cuts:
        lo, hi = max(first, cut["inPoint"]), min(end, cut["end"])
        for i in range(lo, hi, 120):
            tail = min(hi, i + 120)
            runs.append(((tail - i) * cut["samples"], i, tail))
    for cost, a, b in sorted(runs, reverse=True):
        n = loads.index(min(loads))
        bins[n].append((a, b))
        loads[n] += cost
    return [sorted(parts) for parts in bins]


def spans(keys):
    return [f"{lo}:{hi}" for lo, hi in keys]


def job(variant, folder, ranges, env, label):
    w, h = SIZES[variant]
    cmd = [
        sys.executable,
        "-u",
        str(CAMERA),
        folder,
        *ranges,
        "--width",
        str(w),
        "--height",
        str(h),
        "--samples",
        "0",
        "--sequence",
        str(SEQUENCE),
    ]
    if folder.startswith("feature-"):
        cmd.append("--resume")
    log = ROOT / "build/cameras" / f"{label}.log"
    print("Camera", label, folder, "→", log.relative_to(ROOT), flush=True)
    with log.open("w", encoding="utf8") as sink:
        rc = sp.run(cmd, cwd=ROOT, env=env, stdout=sink, stderr=sp.STDOUT).returncode
    if rc:
        raise RuntimeError(f"Camera {label} failed. See {log}")
    print("Finished", label, flush=True)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode", choices=("plan", "bench", "render"))
    p.add_argument("--cards", nargs="+", type=int, default=[0, 1])
    p.add_argument("--cameras", type=int, choices=[1, 2, 3], default=1, help="Simultaneous cameras per GPU")
    p.add_argument("--lens", choices=("wide", "phone", "both"), default="both")
    p.add_argument("--range", type=int, nargs=2, metavar=("START", "END"))
    p.add_argument("--icd", type=Path, default=Path("/etc/vulkan/icd.d/nvidia_icd.json"))
    p.add_argument("--egl", action="store_true", help="Use the NVIDIA EGL ICD for a displayless machine")
    p.add_argument("--prepared", action="store_true", help="Use the existing build/client.js and index.html")
    args = p.parse_args()
    if len(set(args.cards)) != len(args.cards) or min(args.cards) < 0:
        p.error("List each GPU exactly once")
    if args.mode == "bench" and args.range:
        p.error("The benchmark uses a fixed mix of shots")
    cuts = load_cuts()
    bounds = args.range or (0, cuts[-1]["end"])
    slots = args.cards * args.cameras
    lenses = list(SIZES) if args.lens == "both" else [args.lens]
    plan = schedule(cuts, len(slots), bounds)
    if args.mode == "plan":
        for i, items in enumerate(plan):
            print("GPU", slots[i], "camera", i, "frames", sum(b - a for a, b in items), *spans(items))
        return
    if not sys.platform.startswith("linux"):
        p.error("The multi-GPU launcher targets Linux. Use capture.py for a single desktop GPU.")
    if not args.prepared:
        sp.run(["node", "tools/build.mjs", "client"], cwd=ROOT, check=True)
    for name in ("index.html", "client.js", "compiled/scaffold.gz"):
        if not (ROOT / "build" / name).is_file():
            p.error("Prepare the full scene before rendering. Missing " + name)
    envs = {card: environment(card, ROOT, args.icd, args.egl) for card in args.cards}
    for lens in lenses:
        start = monotonic()
        with ThreadPoolExecutor(max_workers=len(slots)) as pool:
            futures = []
            for i, card in enumerate(slots):
                label = f"{args.mode}-{lens}-card{card}-camera{i}"
                if args.mode == "bench":
                    requested = [str(n) for n in BENCH]
                    folder = label
                else:
                    requested = spans(plan[i])
                    folder = "feature-" + lens
                if requested:
                    futures.append(pool.submit(job, lens, folder, requested, envs[card], label))
            for future in futures:
                future.result()
        wall = monotonic() - start
        if args.mode == "bench":
            seconds = []
            for i, card in enumerate(slots):
                log = ROOT / "build/cameras" / f"bench-{lens}-card{card}-camera{i}.log"
                line = next(k for k in reversed(log.read_text().splitlines()) if " - remaining " in k)
                seconds.append(float(line.split(" - ")[2].removesuffix("s")))
            throughput = len(slots) * len(BENCH) / max(seconds)
            print(
                f"{lens} sustained estimate {throughput:.2f} fps, {bounds[1]/throughput/60:.1f} min for stills"
            )
            print("A short mixed-shot sample excludes startup, I/O between hosts and encoding.")
        print(lens, f"{wall:.2f}s elapsed", flush=True)


if __name__ == "__main__":
    main()
