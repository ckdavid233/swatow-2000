from check import *


def inspect(release=True):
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
        p = start(b, url, 1080, 632)
        p.set_default_timeout(9000)
        p.locator("#startFilm").click()
        p.keyboard.press("j")
        p.keyboard.press("b")
        a = p.evaluate(
            """()=>{let q=window.test;q.pause();return q.steps.map(s=>[s.id,s.pose,s.title,s.weather])}"""
        )
        print("steps", len(a), flush=True)
        for i, (s, k, n, r) in enumerate(a):
            t = p.evaluate(
                """async j=>{let q=window.test;q.groupMode(j);q.simulation(.02);
   let [pos,r]=[q.eye,q.config];let el=document.querySelector('#scene')
   let t=await q.shot({frames:5});
   if(window.failure)throw Error(window.failure);
   return [el.toDataURL('image/jpeg',.958).split(',')[1],[pos.x,pos.y,pos.z,r.stage,t.ms]]}""",
                i,
            )
            import base64

            P("tests/part%d.jpg" % s).write_bytes(base64.b64decode(t[0]))
            print(s, k, n, t[1], flush=True)
        p.evaluate("window.test.uiAction('endStage')")
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    inspect("debug" not in sys.argv)
