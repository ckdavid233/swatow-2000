"""Exercise the diner, both food streets and the walk to each counter."""
from check import *


def run():
    if "release" not in sys.argv:
        client()
    srv = server()
    url = (
        P("../dist/swatow-2000.html").resolve().as_uri()
        if "release" in sys.argv
        else "http://127.0.0.1:%d/index.html" % srv.server_port
    ) + "?audit=1"
    with sync_playwright() as pp:
        b = browser(pp)
        phone = "phone" in sys.argv
        page = start(b, url, *((452, 895) if phone else (1280, 760)))
        page.locator("#enter").click()
        page.keyboard.press("m")
        page.locator('#destinations [data-place="18"]').first.click()
        page.wait_for_timeout(480)
        page.screenshot(path="tests/eat-map.jpg", quality=93)
        page.locator("[data-do=location]").click()
        page.wait_for_timeout(392)
        page.evaluate("test.pause()")
        page.evaluate(
            """()=>{
          let q=test
          window.run=(n)=>{for(let j=0;j<n;++j)q.simulation(1/60);q.proximal()}
          window.summary=()=>{
            const {player:p,config:c}=q
            let vec=[p.x,p.y,p.z,q.bodyClearance(p.x,p.z),c.noodles,c.pan,c.reach,c.pickup,c.pinch,c.dunk]
            return [q.zoneHere(),q.prompt||'-',...vec.map(x=>+(x||0).toFixed(3))]
          }
        }"""
        )

        def act(label, js="", save=False):
            data = page.evaluate("()=>{let q=test;" + js + ";run(0);return summary()}")
            print(label, data, flush=True)
            if save:
                page.evaluate("()=>{for(let k=0;k<6;++k)test.draw()}")
                page.wait_for_timeout(97)
                page.screenshot(path="tests/eat-" + label + ("-phone" if phone else "") + ".jpg", quality=95)
            return data

        valid = []
        for name, k, code, ck in [
            ("aixi", 440, "skimmer", "tasteNoodles"),
            ("shangping", 450, "griddle", "tasteCake"),
        ]:
            for j in [0, 1, 2, 7]:
                pos = act("door" + str(k + j), f"q.warp({k+j},false);run(30)")
                valid.append(pos[0] == name and pos[5] > 0.212)
            at = act(name + "-street", f"q.warp({k},false);run(22)", True)
            tour = act(
                name + "-walk",
                f"let p=q.doorways[{k+1}];q.sendWalker([p[0],p[2]],p.slice(3,6));run(532)",
                True,
            )
            p = act(name + "-counter", f"q.warp({k+1},false);run(26)")
            valid.append(p[1] == code)
            page.keyboard.press("e")
            d = act(name + "-chef", "run(57)" if k == 440 else "run(30)", True)
            valid.append(d[6] > 0.822 if k == 440 else 0.26 < d[7] < 0.82)
            act(name + "-reset", "run(168)")
            seat = act(name + "-seat", f"q.warp({k+2},false);run(30)", True)
            valid.append(seat[1] == ck)
            page.keyboard.press("e")
            act(name + "-grab", "run(81)", True)
            motion = act(name + "-lift", "run(64)" if k == 440 else "run(39)", True)
            valid.append(motion[9] > 0.92 if k == 440 else motion[10] > 0.91)
            act(name + "-eat", "run(30)", True)
            if k == 450:
                act(name + "-dipped", "run(25)", True)
            end = act(name + "-up", "run(188)")
            valid.append(all(x == 0 for x in end[8:]))
            act(name + "-retry", "q.touchObject();run(90);q.keyBank.add('KeyS');run(47);q.keyBank.clear()")
            assert page.evaluate("test.config.reach===0")
        b.close()
    srv.shutdown()
    print("Checks", valid, flush=True)
    assert all(valid)


if __name__ == "__main__":
    run()
