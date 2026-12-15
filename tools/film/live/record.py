"""Capture the portable app's own Chromium tab and Web Audio bus in real time."""
import argparse
import asyncio
import base64
import json
import os
import statistics
import sys
from pathlib import Path

from playwright.async_api import async_playwright

from route import play
from audio import START, save_audio

ROOT = Path(__file__).resolve().parents[3]
APP = ROOT / "dist" / "swatow-2000.html"
OUT = ROOT / "build" / "live"


async def record(b, folder, portrait, native):
    w, h = (1080, 1920) if portrait else (1920, 1080)
    page = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    await page.goto(APP.as_uri() + "?audit=1", timeout=110000)
    await page.wait_for_function("window.failure || document.body.dataset.loaded==='yes'", timeout=115000)
    if error := await page.evaluate("window.failure"):
        raise RuntimeError(error)
    page.set_default_timeout(6500)
    await page.evaluate("document.fonts.ready")
    if native:
        await page.evaluate("""document.querySelector('#quality [data-q="1"]').click()""")
    await asyncio.sleep(0.71)
    meta = await page.evaluate(
        """()=>({adapter:test.adapter,quality:document.querySelector('#quality .selected')?.textContent,
        size:[document.querySelector('#scene').width,document.querySelector('#scene').height]})"""
    )
    print(meta, flush=True)
    cdp = await page.context.new_cdp_session(page)
    frames = []
    spool = []
    events = []
    acks = []

    def received(event):
        job = asyncio.create_task(cdp.send("Page.screencastFrameAck", {"sessionId": event["sessionId"]}))
        acks.append(job)
        # Writing JPEGs during the walk can stall input on busy disks.
        spool.append(event["data"])
        frames.append(event["metadata"]["timestamp"])

    async def note(title):
        state = await page.evaluate(
            """()=>({
          area:document.querySelector('#district').textContent,
          x:+test.eye.x.toFixed(2),z:+test.eye.z.toFixed(2),action:test.prompt||'',
          at:(performance.timeOrigin+performance.now())/1000,game:test.time,draws:test.stamp
        })"""
        )
        events.append(dict(name=title, **state))
        print(title, round(state["at"] - events[0]["at"], 2), state, flush=True)

    async def start_sound():
        await page.evaluate(START)

    cdp.on("Page.screencastFrame", received)
    await cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 90, "everyNthFrame": 1})
    try:
        await play(page, note, start_sound)
        if errors or await page.evaluate("window.failure"):
            raise RuntimeError(errors or "WebGPU device failure")
        cdp.remove_listener("Page.screencastFrame", received)
        await cdp.send("Page.stopScreencast")
        await save_audio(page, folder / "mixer.wav", meta)
    except BaseException:
        await note("interrupted")
        await page.screenshot(path=folder / "failure.jpg", quality=95)
        raise
    finally:
        if acks:
            await asyncio.gather(*acks)
        meta.update(frames=frames, events=events)
        (folder / "record.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf8")
    for n, data in enumerate(spool):
        (folder / f"{n:05d}.jpg").write_bytes(base64.b64decode(data))
    elapsed = frames[-1] - frames[0]
    dt = [b - a for a, b in zip(frames, frames[1:])]
    print(
        len(frames),
        "%.3fs %.2f fps median %.1fms p99 %.1fms max %.1fms"
        % (
            elapsed,
            (len(frames) - 1) / elapsed,
            1000 * statistics.median(dt),
            1000 * statistics.quantiles(dt, n=100)[-1],
            1000 * max(dt),
        ),
        flush=True,
    )
    print("Tab / audio", frames[0], meta["audioStart"], frames[-1], meta["audioEnd"], flush=True)


async def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("take", help="A new subfolder of build/live")
    a.add_argument("--portrait", action="store_true")
    a.add_argument("--native", action="store_true", help="Choose the app's native resolution setting")
    opt = a.parse_args()
    if not opt.take.replace("-", "").isalnum():
        a.error("Choose a short name using letters, digits or hyphens")
    if not APP.is_file():
        a.error("Build the portable application first")
    target = OUT / opt.take
    target.mkdir(parents=True, exist_ok=False)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(
            headless=True,
            channel=os.environ.get("SWATOW_BROWSER", "chrome" if sys.platform == "win32" else None),
            args=["--enable-gpu", "--no-first-run", "--disable-extensions"],
        )
        try:
            await record(b, target, opt.portrait, opt.native)
        finally:
            await b.close()


if __name__ == "__main__":
    asyncio.run(main())
