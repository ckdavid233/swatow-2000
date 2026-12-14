"""Check the real navigator against the baked two-storey shop, including the doors."""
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
        page = start(b, url, 1248, 784)
        page.locator("#enter").click()
        page.keyboard.press("m")
        page.locator('#destinations [data-place="13"]').first.click()
        page.wait_for_timeout(450)
        page.screenshot(path="tests/hallmap.jpg", quality=94)
        page.locator("[data-do=location]").click()
        page.wait_for_timeout(361)
        page.evaluate("test.pause()")
        page.evaluate(
            """()=>{
          const q=test, h=q.doorways[410], a=1.8425, c=Math.cos(a),s=Math.sin(a);
          const locate=()=>{let x=q.player.x-h[0],z=q.player.z-h[2];return [x*c-z*s,x*s+z*c-1.6]}
          const move=(x,z)=>q.groundedStep(x*c+z*s,z*c-x*s)
          const snap=()=>{q.proximal();return [...locate(),q.player.y,q.player.deck,q.config.liftBottom||0,q.config.liftTop||0,q.config.liftHeight||0, q.freeSpot(q.player.x,q.player.z,.23)?1:0].map(x=>+x.toFixed(3)).concat(q.prompt||'-')}
          const step=(n=16)=>{for(let j=0;j<n;j++)q.simulation(1/60);return snap()}
          window.H={locate,move,step,snap}
        }"""
        )

        def do(tag, js="", shot=False):
            result = page.evaluate(
                "async()=>{const q=test;const {move,locate,step,snap}=H;"
                + js
                + ";q.proximal();return snap()}"
            )
            print(tag, result, flush=True)
            if shot:
                page.evaluate("()=>{ for(let i=0;i<5;i++)test.draw() }")
                page.wait_for_timeout(130)
                page.screenshot(path="tests/dt-" + tag + ".jpg", quality=96)
            return result

        valid = []
        for j in [*range(410, 418), 419, 420, 422, 426]:
            result = do("door" + str(j), "q.warp(%d,false);step(5)" % j)
            valid.append(result[-2])
        do("toy", "q.warp(419,false);step(36);q.touchObject();step(54)", True)
        assert page.evaluate("test.config.toy>0.2")
        do("radio", "q.warp(422,false);step(27);q.touchObject();step(96)", True)
        assert page.evaluate("test.config.tray>0.6")
        do("street", "q.warp(410,false);step();move(0,-9.53);step()")
        do("base", "q.warp(413,false);step();move(0,-3.32);step()")
        do("flight", "move(0,-4.9);step(45)", True)
        do("landing", "move(2.061,0);step(26)")
        s = do("upper", "move(0,6.778);step(52)", True)
        do("retrace", "move(0,-6.7);move(-2.07,0);step(18)")
        back = do("return", "move(0,6.69);step(40)")
        call = do("call", "q.warp(412,false);step()", True)
        do("barrier", "move(0,-5.6);step()")
        do("waiting", "q.warp(412,false);step(27);q.touchObject();step(96)", True)
        rider = do("enter", "move(0,-5.748);step(35);q.player.yaw+=Math.PI;step(21)", True)
        mid = do("ride", "q.touchObject();step(136);move(0,2.6);step(8)", True)
        top = do("arrived", "step(205)", True)
        leave = do("out", "move(0,5.39);step()", True)
        do("cabin2", "move(0,-5.63);step();q.touchObject();step(324)")
        bottom = do("end", "move(0,4.8);step(39)")
        b.close()
    srv.shutdown()
    assert all(valid)
    assert s[3] == 1 and s[1] > -10 and back[3] == 0 and back[1] > -10
    assert call[-1] == "lift" and rider[1] < -15.58 and mid[1] < -15.58 and 0.1 < mid[6] < 0.95
    assert top[3] == 1 and top[5] == 1 and leave[1] > -12.24 and bottom[3] == 0 and bottom[1] > -13


if __name__ == "__main__":
    run()
