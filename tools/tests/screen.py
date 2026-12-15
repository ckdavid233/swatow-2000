"""Hardware checks for the split ESM page and the portable file, in a private headless browser."""
import argparse
import json
import os
import subprocess as sp
from contextlib import contextmanager
from urllib.request import urlopen
from check import PROJECT, P, browser, start, sync_playwright
from corner import WALK


@contextmanager
def site(variant):
    if variant == "offline":
        yield (PROJECT / "dist/swatow-2000.html").as_uri()
        return
    with sp.Popen(
        ["node", "tools/serve.mjs", "--web"],
        cwd=PROJECT,
        stdout=sp.PIPE,
        encoding="utf8",
        env={**os.environ, "PORT": "0"},
    ) as server:
        try:
            url = server.stdout.readline().strip().split()[-1]
            assert url.startswith("http://127.0.0.1:")
            with urlopen(url + "manifest.json", timeout=10) as res:
                print("Build", json.load(res)["id"][:12], flush=True)
            yield url
        finally:
            server.terminate()
            server.wait(timeout=10)


def check_walk(page):
    script = """import {jointPlans,shopLayout} from './src/shared/shop-joints.js'
    const p=jointPlans.get('arcade-100')
    console.log(JSON.stringify({bay:p.bay,...shopLayout(p)}))"""
    plan = json.loads(sp.check_output(["node", "--input-type=module", "-e", script], cwd=PROJECT))
    for run in page.evaluate(WALK, plan):
        assert run["open"] and run["solid"] and run["enter"][1] < -1.36 and -0.64 < run["side"][0] < -0.39
        assert 0.012 < run["till"][1] < 0.31 and -1.04 < run["shelf"][0] < -0.79
    print("Gate, counter, aisle, standing and crouching verified", flush=True)


def check_screen(page, out, vertical=False):
    page.wait_for_function("document.getElementById('projection').dataset.frame!==undefined")
    page.evaluate("""()=>{const b=document.querySelector('#playCut');if(b.title==='暂停')b.click()}""")
    page.wait_for_function("!document.querySelector('#reelSound').disabled")
    assert page.locator("#cutList option").count() == 16
    assert page.locator("#hud").is_hidden()
    for frame in (
        [1086, 2393, 5562, 6407, 7118]
        if vertical
        else [
            369,
            729,
            1086,
            2170,
            2393,
            2870,
            3120,
            3820,
            4358,
            4780,
            4981,
            5562,
            5641,
            5923,
            6213,
            6407,
            7118,
        ]
    ):
        page.evaluate(
            """t=>{const p=document.querySelector('#shuttle')
        p.value=String(t);p.dispatchEvent(new Event('input'))}""",
            round((frame + 0.1) / 60, 2),
        )
        page.wait_for_function(
            """n=>Math.abs(Number(document.querySelector('#projection').dataset.frame)-n)<=1&&
        document.querySelector('#projection').dataset.still==='yes'""",
            arg=frame,
            timeout=60000,
        )
        if frame in [369, 1086, 2393, 2870, 3820, 4358, 4780, 4981, 5562, 5641, 5923, 6213, 6407, 7118]:
            page.screenshot(path=out / f"{frame:05d}.jpg", type="jpeg", quality=97, timeout=30000)
        assert not page.evaluate("window.failure")
    page.locator("#cutList").select_option(index=1)
    page.wait_for_function("document.getElementById('projection').dataset.frame==='270'")
    page.locator("#reelSound").click()
    page.wait_for_function(
        """document.querySelector('#reelSound').getAttribute('aria-pressed')==='true'&&
     Number(document.getElementById('projection').dataset.frame)>290""",
        timeout=30000,
    )
    page.locator("#reelSound").click()
    page.locator("#playCut").click()
    assert page.locator("#playCut").get_attribute("title") == "放映"
    print("Seek, assembly, switch, audio and pause verified", flush=True)


def inspect(variant, vertical):
    folder = P("tests") / ("projection-" + variant + ("-phone" if vertical else ""))
    folder.mkdir(parents=True, exist_ok=True)
    w, h = (540, 960) if vertical else (1280, 720)
    with site(variant) as url, sync_playwright() as pp:
        b = browser(pp)
        try:
            page = start(b, url + "?audit=1", w, h)
            page.screenshot(path=folder / "00000.jpg", type="jpeg", quality=96)
            assert page.locator("#startFilm").is_visible()
            assets = page.evaluate("performance.getEntriesByType('resource').map(r=>r.name)")
            if variant == "web":
                assert len([f for f in assets if "/modules/" in f]) > 40
            assert not [f for f in assets if f.endswith("scaffold.gz")]
            check_walk(page)
            page.locator("#startFilm").click(timeout=20000)
            page.wait_for_url("**cinema=1**", timeout=30000)
            page.wait_for_function("window.failure || document.body.dataset.loaded==='yes'", timeout=100000)
            assert not page.evaluate("window.failure")
            check_screen(page, folder, vertical)
        finally:
            b.close()


if __name__ == "__main__":
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("variant", choices=["web", "offline"])
    arg.add_argument("--portrait", action="store_true")
    opts = arg.parse_args()
    inspect(opts.variant, opts.portrait)
