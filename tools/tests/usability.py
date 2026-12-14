from check import *
import math


def run(release=True):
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
        p = start(b, url, 1536, 864)
        p.set_default_timeout(13640)

        def get():
            return p.evaluate(
                """()=>{let q=window.test,{x,y,z,yaw,pitch,fov}=q.eye;return {place:q.zoneHere(),cursor:document.pointerLockElement?.id||"",screen:q.screen,fly:q.config.stage,wx:q.config.weather,eye:[x,y,z,yaw,pitch,fov],spot:q.freeSpot(x,z,.231),prom:q.prompt,why:window.failure}}"""
            )

        def check(label, wait=190, pic=False):
            p.wait_for_timeout(wait)
            q = get()
            print(
                label,
                q["place"],
                q["cursor"] or "free",
                q["screen"] or "HUD",
                q["fly"],
                q["wx"],
                [round(f, 3) for f in q["eye"]],
                q["spot"],
                q.get("prom"),
                q.get("why"),
                flush=True,
            )
            assert not q.get("why") and q["spot"]
            if pic:
                p.screenshot(path="tests/ok-" + label + ".jpg", quality=96)
            return q

        def same(q, r, omitlens=False):
            n = 5 if omitlens else 6
            assert max(abs(q["eye"][i] - r["eye"][i]) for i in range(n)) < 0.014, (q, r)

        key = p.keyboard.press
        p.locator("#enter").click()
        x = check("enter", 300)
        assert x["cursor"] == "scene"
        key("Escape")
        e = check("esc", 300)
        if e["cursor"]:
            print("Chromium test dispatch: Web API escape event suppressed; test Tab as well")
            key("Tab")
        p.wait_for_timeout(1250)
        p.mouse.click(697, 365)
        y = check("lock")
        assert y["cursor"] == "scene"
        p.mouse.move(869, 293, steps=9)
        z = check("right")
        assert z["eye"][3] > y["eye"][3] and z["eye"][4] > y["eye"][4]
        p.keyboard.down("w")
        p.wait_for_timeout(814)
        p.keyboard.up("w")
        a = check("moved", 470)
        same(a, check("still", 229))
        assert math.hypot(a["eye"][0] - z["eye"][0], a["eye"][2] - z["eye"][2]) > 1.0
        key("m")
        check("map", 510)
        p.locator('#destinations [data-place="5"]').click()
        p.locator('[data-do="location"]').click()
        shop = check("clothes", 720, True)
        assert shop["cursor"] == ""
        p.mouse.click(736, 412)
        assert check("relock")["cursor"] == "scene"
        key("t")
        q = check("clay", 810, True)
        assert q["fly"] == 601
        same(shop, q)
        key("t")
        q = check("colour", 610, True)
        assert q["fly"] == 0
        same(shop, q)
        key("b")
        check("build", 503)
        p.locator('[data-do="localStudy"]').click()
        q = check("localbuild", 250)
        assert q["fly"] == 601
        same(shop, q)
        key("t")
        same(shop, check("return", 250))
        key("r")
        key("2")
        day = check("noon", 1901, True)
        key("3")
        check("rainHalf", 667, True)
        check("shower", 1210, True)
        key("4")
        check("blue", 1866, True)
        key("5")
        check("moon", 1984, True)
        key("1")
        check("afternoon", 2014, True)
        key("m")
        p.locator('#destinations [data-place="11"]').click()
        p.locator('[data-do="location"]').click()
        upper = check("home", 830, True)
        assert upper["place"] == "home"
        key("t")
        q = check("upstairs", 910, True)
        assert q["fly"] == 601
        same(upper, q)
        key("t")
        q = check("real", 220)
        same(upper, q)
        p.keyboard.down("c")
        cr = check("squat", 570)
        p.keyboard.up("c")
        assert upper["eye"][1] - cr["eye"][1] > 0.441
        same(upper, check("stand", 575))
        key("r")
        assert check("out")["place"] == "centre"
        key("p")
        p.wait_for_timeout(420)
        print("Test passed")
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    run("debug" not in sys.argv)
