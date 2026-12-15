"""Headless, time-resolved capture of the composed WebGPU world. No desktop input."""
import sys, os, re, socket, json, time, threading, argparse
from pathlib import Path
import subprocess as sp
from http.server import ThreadingHTTPServer
from PIL import Image
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tests"))
from check import Handler, PROJECT, browser, client, start


class Exposure(Handler):
    def do_POST(self):
        if not re.fullmatch(r"/print/[0-9]{5}\.jpg", self.path):
            return self.send_error(404)
        count = int(self.headers.get("Content-Length", 0))
        if count < 1200 or count > 26000000:
            return self.send_error(422)
        data = self.rfile.read(count)
        if len(data) != count or not data.startswith(b"\xff\xd8") or not data.endswith(b"\xff\xd9"):
            return self.send_error(422)
        dst = self.server.target / self.path.rsplit("/", 1)[-1]
        tmp = dst.with_suffix(".part")
        tmp.write_bytes(data)
        os.replace(tmp, dst)
        self.send_response(204)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def setup(self):
        super().setup()
        self.connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, True)


def plan(*args, sequence="tools/film/manifest.mjs"):
    cmd = ["node", str(sequence)] + [str(a) for a in args]
    return json.loads(sp.check_output(cmd, cwd=PROJECT))


def valid(dst, res):
    if not dst.exists():
        return False
    try:
        with Image.open(dst) as im:
            if im.size != res or im.format != "JPEG":
                return False
            im.verify()
        return True
    except (ValueError, OSError):
        return False


def shoot(out, indices, width, samples=0, resume=False, height=None, sequence="tools/film/manifest.mjs"):
    assert re.fullmatch("[a-z0-9-]+", out)
    assert width >= 162 and (height or width % 9 == 0)
    res = (width, height or width * 16 // 9)
    folder = PROJECT / "build" / "tests" / out
    folder.mkdir(parents=True, exist_ok=True)
    files = [n for n in indices if not resume or not valid(folder / f"{n:05d}.jpg", res)]
    if not files:
        print("All requested frames already present")
        return
    parallel = os.environ.get("SWATOW_CAMERA") == "vulkan"
    if parallel:
        for resource in ("index.html", "client.js", "compiled/scaffold.gz"):
            if not (PROJECT / "build" / resource).is_file():
                raise FileNotFoundError(f"Prepare the scene before starting cameras. Missing {resource}")
    else:
        client()
    http = ThreadingHTTPServer(("127.0.0.1", 0), Exposure)
    http.target = folder
    threading.Thread(target=http.serve_forever, daemon=True).start()
    total = len(files)
    print("Frames", total, res, "samples", samples or "by scene", flush=True)
    try:
        with sync_playwright() as pp:
            if parallel:
                from linux_camera import start_camera, warm_up

                b = start_camera(pp)
                probe = warm_up(b, "http://127.0.0.1:%d/" % http.server_port)
            else:
                b = browser(pp, True)
            variant = (
                "&assembly=1" if any(s.get("construction") for s in plan("cuts", sequence=sequence)) else ""
            )
            page = start(b, "http://127.0.0.1:%d/index.html?qa=1" % http.server_port + variant, 540, 960)
            if parallel:
                probe.close()
            origin = time.monotonic()
            chunk = 20
            for i in range(0, total, chunk):
                block = files[i : i + chunk]
                payload = plan("frame", res[1], samples, ",".join(map(str, block)), width, sequence=sequence)
                qty = page.evaluate("async t=>window.test.captureRoll(t)", {"res": res, "frames": payload})
                assert qty == len(block)
                elapsed = time.monotonic() - origin
                progress = i + qty
                print(
                    f"{progress:4}/{total} - source {block[-1]:04d} - {elapsed:.2f}s - remaining {(total/progress-1)*elapsed:.1f}s",
                    flush=True,
                )
            b.close()
    finally:
        http.shutdown()
        http.server_close()
    failed = [i for i in files if not valid(folder / f"{i:05d}.jpg", res)]
    if failed:
        raise RuntimeError(f"Incomplete frames {failed}")
    print("Verified", len(indices), folder.name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder")
    parser.add_argument("indices", nargs="*")
    parser.add_argument("--width", type=int, default=540)
    parser.add_argument("--samples", type=int, default=5)
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--master", action="store_true")
    parser.add_argument("--sequence", default="tools/film/manifest.mjs", help="Path relative to the project")
    parser.add_argument("--height", type=int, help="Override the portrait aspect ratio")
    parser.add_argument("--wide", action="store_true", help="Use the landscape cut at 16:9")
    args = parser.parse_args()
    if args.wide:
        if args.sequence == "tools/film/manifest.mjs":
            args.sequence = "tools/film/panorama/manifest.mjs"
        if args.master:
            args.width = 3840
        elif args.width == 540:
            args.width = 960
        assert args.width % 16 == 0
        args.height = args.width * 9 // 16
    shots = plan("cuts", sequence=args.sequence)
    if args.indices:
        frames = []
        for x in args.indices:
            parts = x.split(":")
            if len(parts) == 1 and x.isdigit():
                frames.append(int(x))
            elif len(parts) > 1:
                frames.extend(range(*map(int, parts)))
            else:
                entry = next(s for s in shots if s["name"] == x)
                for position in (0, 0.17, 0.34, 0.5, 0.66, 0.83, 1):
                    frames.append(round(entry["inPoint"] + (entry["end"] - 1 - entry["inPoint"]) * position))
    elif args.master:
        frames = range(shots[-1]["end"])
    else:
        frames = [
            round(s["inPoint"] + (s["end"] - 1 - s["inPoint"]) * p) for s in shots for p in (0.01, 0.45, 0.99)
        ]
    if args.master:
        args.samples = 0
        if not args.height:
            args.width = 2160
    shoot(args.folder, sorted(set(frames)), args.width, args.samples, args.resume, args.height, args.sequence)


if __name__ == "__main__":
    main()
