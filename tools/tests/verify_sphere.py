"""Offline playback smoke test on a fresh headless browser profile."""
import argparse
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
REPORT = ROOT / "build" / "tests" / "vr-player"
REPORT.mkdir(exist_ok=True, parents=True)


def exercise(file, quick):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            channel=os.getenv("SWATOW_BROWSER", "chrome"),
            headless=True,
            args=["--no-first-run", "--mute-audio", "--disable-extensions"],
        )
        page = browser.new_page(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        errors = []
        external = []
        page.on(
            "request",
            lambda request: external.append(request.url) if request.url.startswith("http") else None,
        )
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("console", lambda msg: print(msg.type, msg.text[:147]) if msg.type == "error" else None)
        page.set_default_timeout(35000)
        page.goto(file.resolve().as_uri(), wait_until="load", timeout=90000)
        page.wait_for_function(
            "!document.querySelector('#open').disabled || !document.querySelector('#fail').hidden",
            timeout=60000,
        )
        assert page.locator("#fail").is_hidden(), page.locator("#fail").text_content()
        print(
            "Ready",
            page.evaluate(
                "()=>[film.videoWidth,film.videoHeight,film.duration,document.querySelectorAll('#chapters button').length]"
            ),
        )

        def save(name):
            page.wait_for_timeout(215)
            page.screenshot(path=str(REPORT / (name + ".jpg")), type="jpeg", quality=92)

        save("opening")
        page.set_viewport_size({"width": 390, "height": 844})
        save("portrait")
        page.set_viewport_size({"width": 1400, "height": 788})
        page.locator("#open").click()
        page.wait_for_function("!film.paused && film.currentTime>.39")
        page.keyboard.press("Space")
        page.wait_for_function("film.paused")
        print("Playback", page.evaluate("()=>film.currentTime"))
        for i in range(page.locator("#chapters button").count()) if not quick else [1, 3, 4, 5, 6]:
            page.locator("#chapters button").nth(i).click()
            page.wait_for_function(
                "(i)=>!film.seeking && film.readyState>=2 && Math.abs(film.currentTime-STOPS[i].start)<.03 && step===i",
                arg=i,
            )
            save(f"stop-{i}")
            assert page.locator("#chapters button").nth(i).get_attribute("aria-current") == "true"
            if i == 1:
                page.keyboard.down("ArrowUp")
                page.wait_for_function("pitch>.89")
                page.keyboard.up("ArrowUp")
                save("high")
                page.keyboard.press("r")
                assert page.evaluate("()=>pitch===STOPS[1].pitch")
            if i == 5:
                page.keyboard.down("a")
                page.wait_for_function("yaw<-.6")
                page.keyboard.up("a")
                save("left")
                page.keyboard.press("r")
                assert page.evaluate("()=>Math.abs(yaw)<.001")
        page.keyboard.press("v")
        assert page.evaluate("()=>film.muted")
        page.keyboard.press("Space")
        page.wait_for_function("!film.paused")
        if not quick:
            page.wait_for_function("document.querySelector('main').classList.contains('hide')")
            save("running")
            page.wait_for_function("film.ended")
            page.keyboard.press("Space")
            page.wait_for_function("!film.paused&&film.currentTime<1")
        assert not errors, errors
        assert not external, external
        assert page.evaluate("()=>!document.querySelector('#pack')")
        print("Passed local playback, seeking, orientation, mute, no network")
        browser.close()


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("film", type=Path, nargs="?", default=ROOT / "dist" / "film" / "汕头小公园·环顾街心.html")
    p.add_argument("--quick", action="store_true")
    args = p.parse_args()
    exercise(args.film, args.quick)
