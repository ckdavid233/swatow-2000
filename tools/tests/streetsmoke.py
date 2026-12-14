"""Independent, headless Chromium walkthrough. No desktop input or profile."""
from check import *
import math


def run(release=False):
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
        w, h = 1440, 810
        p = start(b, url, w, h)
        p.set_default_timeout(9671)
        ev = lambda fragment: p.evaluate("async()=>{let q=window.test;" + fragment + "}")

        def report(name, shots=True, time=220):
            p.wait_for_timeout(time)
            info = ev(
                """let {x,y,z,yaw,pitch}=q.eye;
   return [q.screen||'walk',q.zoneHere(),q.prompt||'-',Boolean(q.player.room),[x,y,z,yaw,pitch].map(n=>+n.toFixed(2)),q.freeSpot(x,z,.232),document.pointerLockElement?.id||'-',window.failure||q.lighting.err||'']"""
            )
            print(name, *info, flush=True)
            if shots:
                p.screenshot(path="tests/sc-" + str(name) + ".jpg", quality=96)
            assert not info[-1]
            return info

        def click(sel):
            p.locator(sel).first.click()

        def key(k):
            p.keyboard.press(k)

        def go(j, which=False):
            if not ev("return q.screen==='map'"):
                key("m")
            click('#destinations [data-place="' + str(j) + '"]')
            if which:
                click("[data-do=altDoor]")
            if j in (0, 5, 6, 7, 9, 11) and not which:
                report("map" + str(j), True, 306)
            click("[data-do=location]")
            report("dest" + str(j) + ("b" if which else ""))

        report("hello", True, 656)
        click("#enter")
        report("entry", True, 519)
        for j in range(12):
            go(j)
            if j in [6, 7, 8, 11]:
                go(j, True)
        print(
            "Sound", ev("return [q.lighting.ready,q.lighting.progress,q.lighting.fx?.length,q.lighting.err]")
        )
        # Probe the natural first-person action prompts.
        for i, j, k, d in [
            (28, "telephone", 1, 857),
            (260, "sew", 2, 554),
            (276, "steam", 0, 1281),
            (320, "post", 1, 842),
            (395, "letter", 4, 760),
            (392, "television", 4, 943),
            (394, "day", 4, 273),
            (145, "cut", 2, 215),
        ]:
            ev("q.warp(%d);q.applyWeather(%d)" % (i, k))
            row = report(j + "-before", False, 235)
            key("e")
            report(j, True, d)
            print(
                "  action",
                j,
                "applied",
                ev(
                    'return [q.prompt,q.config.lid,q.config.stamp,q.config.inked,q.config.handset,q.config.ring,q.config.tv,document.getElementById("toast").textContent]'
                ),
            )
        key("r")
        key("j")
        report("tour", True, 600)
        print(
            "guided run",
            ev(
                """q.pause();let tour=[],errs=[],panels=[];
  let last=-1,steps=0;
  for(let i=0;i<9000&&q.trail.story;i++){
   let came=q.trail.path.length,id=q.trail.chapter;
   q.simulation(1/30);steps++;
   if(!q.freeSpot(q.eye.x,q.eye.z,.229))errs.push([i,q.eye.x,q.eye.z])
   if(!q.trail.path.length&&came){
    let p=q.itinerary[id],error=Math.hypot(q.eye.x-p.to[0],q.eye.z-p.to[1]);tour.push([id,+error.toFixed(2)]);
   }
  }
  return [steps,tour,errs.slice(0,4),q.trail.story,q.player.room,q.eye]"""
            ),
        )
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    run("release" in sys.argv)
