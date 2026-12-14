from check import *


def runUI(release=False, mobile=False):
    if not release:
        client()
    srv = server()
    url = (
        P("../dist/swatow-2000.html").resolve().as_uri()
        if release
        else "http://127.0.0.1:%d/index.html" % srv.server_port
    ) + "?audit=1"
    with sync_playwright() as pp:
        b = browser(pp, True)
        w, h = (412, 866) if mobile else (1536, 864)
        p = start(b, url, w, h)
        p.set_default_timeout(6500)

        def screenshot(f):
            p.wait_for_timeout(640)
            p.screenshot(path="tests/" + ("m_" if mobile else "u_") + f + ".jpg", quality=95)
            problem = p.evaluate("window.failure")
            if problem:
                raise RuntimeError(problem)

        def status():
            return p.evaluate(
                """()=>{let a=window.test,el=document.querySelector('#panel');return [a.stamp,document.querySelector('#fps').textContent,a.screen,a.config.stage,a.lighting.ctx?.state,a.lighting.progress,a.eye.x.toFixed(3),a.eye.z.toFixed(3),a.eye.yaw.toFixed(2),a.eye.pitch.toFixed(2),a.lighting.err,Math.max(0,el.scrollHeight-el.clientHeight)]}"""
            )

        def click(btn):
            p.locator(btn).first.click()

        screenshot("open")
        print("opened", status())
        click("#enter")
        screenshot("go")
        print("start", status())
        p.keyboard.press("m")
        screenshot("map")
        print("map", status())
        click('#destinations [data-place="6"]')
        click('[data-do="location"]')
        screenshot("zong")
        print("store", status())
        p.keyboard.down("w")
        p.wait_for_timeout(510)
        p.keyboard.up("w")
        p.wait_for_timeout(240)
        print("walked", status())
        p.mouse.move(w * 0.415, h * 0.397)
        p.mouse.down()
        p.mouse.move(w * 0.671, h * 0.276, steps=8)
        p.mouse.up()
        print("look", status())
        p.keyboard.press("r")
        p.keyboard.press("b")
        screenshot("startbuild")
        print("build", status())
        p.locator("#pickGroup").select_option("8")
        click("#lines button:nth-child(7)")
        screenshot("roads")
        print("road", status())
        click('#panel [data-do="next"]')
        print("next", status())
        click('[data-do="lock"]')
        click('[data-do="close"]')
        screenshot("smallbar")
        click('#workBrief [data-do="endStage"]')
        print("stop", status())
        p.keyboard.press("l")
        click('[data-sky="0"]')
        screenshot("light")
        print("light", status())
        p.keyboard.press("v")
        screenshot("sound")
        print("audio", status())
        p.keyboard.press("i")
        screenshot("settings")
        p.keyboard.press("Escape")
        p.keyboard.press("j")
        screenshot("tour")
        print("tour", status())
        p.keyboard.press("h")
        screenshot("hid")
        p.keyboard.press("h")
        p.keyboard.press("j")
        print("final", status())
        with p.expect_download() as dl:
            p.keyboard.press("p")
        path = P("tests/real_photo.png")
        dl.value.save_as(path)
        print("photo", path.stat().st_size)
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    runUI("release" in sys.argv, "phone" in sys.argv)
