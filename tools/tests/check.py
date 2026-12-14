import os, time, sys, json, subprocess as sp, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path as P
from playwright.sync_api import sync_playwright

PROJECT = P(__file__).resolve().parents[2]
os.chdir(PROJECT / "build")
P("tests").mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def client():
    sp.run(["node", "tools/build.mjs", "client"], cwd=PROJECT, check=True)


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    protocol_version = "HTTP/1.1"


def server():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    while srv.server_port in {6000, 6566, 6665, 6666, 6667, 6668, 6669, 6697, 10080}:
        new = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        srv.server_close()
        srv = new
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def browser(play, normal=False):
    channel = os.environ.get("SWATOW_BROWSER", "chrome" if sys.platform == "win32" else "")
    return play.chromium.launch(
        headless=True,
        channel=channel or None,
        args=["--enable-gpu", "--no-first-run", "--disable-extensions"],
    )


def start(b, url, w, h):
    t = time.time()
    page = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
    page.on("pageerror", lambda msg: print("pageerror", str(msg)[:430], flush=True))
    page.on(
        "console",
        lambda msg: print(msg.type, msg.text[:1050], flush=True)
        if msg.type in ["error", "log", "warning"]
        else None,
    )
    page.goto(url, wait_until="load", timeout=120000)
    page.wait_for_function("window.failure || document.body.dataset.loaded==='yes'", timeout=100000)
    problem = page.evaluate("window.failure")
    if problem:
        raise RuntimeError(problem)
    print("First visible %.2fs" % (time.time() - t), flush=True)
    return page


def capture(p, name, pose, weather=0, stage=0, props={}, frames=5, **kw):
    d = {"set": {"weather": weather, "stage": stage, **props}, "pose": pose, "frames": frames, **kw}
    perf = p.evaluate("async t=>await window.test.shot(t)", d)
    print(name, perf, flush=True)
    p.screenshot(path="tests/" + name + ".jpg", type="jpeg", quality=95, timeout=35000)
    return perf


def do():
    params = sys.argv[1:]
    release = "release" in params
    if not release:
        client()
    srv = server()
    url = (
        P("../dist/swatow-2000.html").resolve().as_uri()
        if release
        else "http://127.0.0.1:%d/index.html" % srv.server_port
    ) + "?qa=1"
    (P("tests")).mkdir(exist_ok=True)
    with sync_playwright() as pp:
        b = browser(pp, "normal" in params)
        w, h = ((1920, 1080) if "full" in params else (1280, 720)) if "phone" not in params else (440, 880)
        page = start(b, url, w, h)
        shots = [k for k in params if ":" in k] or ["0:0", "0:3", "1:2", "6:0"]
        for k in shots:
            a = k.split(":")
            name = "p" + "_".join(a)
            capture(
                page,
                name,
                int(a[0]),
                int(a[1]),
                int(a[2]) if len(a) > 2 else 0,
                props={
                    **({"lid": float(a[3])} if len(a) > 3 else {}),
                    **(
                        {"stamp": float(a[4]), "inked": int(a[5])} if len(a) > 5 else {"stamp": 0, "inked": 0}
                    ),
                },
                frames=9 if "full" in params else 5,
            )
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    do()
