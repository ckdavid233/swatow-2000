from check import *

with sync_playwright() as pp:
    b = browser(pp, True)
    p = start(b, P("../dist/swatow-2000.html").resolve().as_uri(), 1088, 648)
    failures = []
    p.on("pageerror", lambda err: failures.append(str(err)))
    p.locator("#startFilm").click()
    p.wait_for_timeout(730)
    t = time.monotonic()
    stops = []
    pictures = 0
    chapters = []
    nextPic = 0.0
    while True:
        elapsed = time.monotonic() - t
        q = p.evaluate(
            """()=>[document.querySelector('#tourState').hidden, document.querySelector('#tourWords').textContent,document.querySelector('#district').textContent,document.querySelector('#tourLine').style.width, window.failure]"""
        )
        if not stops or stops[-1] != q[3]:
            stops.append(q[3])
            print(round(elapsed, 1), q, flush=True)
        if q[1] not in chapters:
            chapters.append(q[1])
        assert not q[-1] and not failures
        if elapsed >= nextPic or q[0]:
            p.screenshot(path="tests/lived-%02d.jpg" % pictures, quality=94)
            pictures += 1
            nextPic = elapsed + 8.45
        if q[0] or elapsed > 185:
            break
        p.wait_for_timeout(210)
    print("Tour", stops, chapters, "elapsed", time.monotonic() - t, "pictures", pictures, "issues", failures)
    assert q[0] and len(chapters) == 6 and len(stops) >= 24
    p.keyboard.press("t")
    p.wait_for_timeout(550)
    p.keyboard.press("t")
    p.keyboard.press("r")
    p.wait_for_timeout(840)
    print("At finish", p.locator("#district").text_content())
    assert not failures
    b.close()
