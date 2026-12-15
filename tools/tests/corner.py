"""Walk against the actual clearance field, jambs and counter at the south bend."""
import json
import subprocess as sp
import sys
from check import PROJECT, P, browser, client, server, start, sync_playwright

WALK = """
({bay, counter, rack, aisle})=>{
 const q=window.test
 q.pause()
 q.config.stage=0
 const a=bay.angle,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[bay.x+u*c+(v-3)*s,bay.z+(v-3)*c-u*s]
 const local=()=>{const x=q.player.x-bay.x,z=q.player.z-bay.z
   return [+((x*c-z*s).toFixed(4)),+((x*s+z*c+3).toFixed(4))]}
 function reset(u,v,short=false){
   const [x,z]=at(u,v)
   q.districtSpawn([x,1.766,z,x-s,1.54,z-c,69],false,false)
   q.player.crouch=short
   if(!q.freeSpot(x,z,.234,true))throw Error('invalid test start '+[u,v])
 }
 const move=(u,v)=>{q.groundedStep(u*c+v*s,v*c-u*s);return local()}
 const out=[]
 for(const short of [false,true]){
   reset(aisle.x,1.56,short)
   const enter=move(0,-3.01), stop=move(0,-4), exit=move(0,3.08)
   reset(counter.x,1.32,short)
   const till=move(0,-3.86)
   reset(aisle.x,-.535,short)
   const side=move(2.88,0)
   reset(aisle.x,-.57,short)
   const shelf=move(-2.6,0)
   reset(aisle.x,1.42,short)
   const left=move(-3.69,-4.52)
   reset(aisle.x,1.42,short)
   const right=move(4.88,-6.74)
   const free=(u,v)=>q.freeSpot(...at(u,v),.236,true)
   const open = Array.from({length:31},(_,i)=>free(aisle.x,1.53-i*.098)).every(Boolean)
   const solid=[counter,rack].every(({x,z})=>!free(x,z))
   out.push({short,enter,stop,exit,till,side,shelf,left,right,open,solid})
 }
 return out
}
"""


def run():
    release = "release" in sys.argv
    web = "web" in sys.argv
    if not release and not web:
        client()
    srv = server()
    script = """import {jointPlans, shopLayout} from './src/shared/shop-joints.js'
    const p=jointPlans.get('arcade-100')
    console.log(JSON.stringify({bay:p.bay,...shopLayout(p)}))"""
    plan = json.loads(sp.check_output(["node", "--input-type=module", "-e", script], cwd=PROJECT))
    url = (
        P("../dist/swatow-2000.html").resolve().as_uri()
        if release
        else f"http://127.0.0.1:{srv.server_port}/index.html"
    )
    if web:
        url = sys.argv[sys.argv.index("web") + 1]
    try:
        with sync_playwright() as pp:
            b = browser(pp)
            p = start(b, url + "?audit=1", 1280, 800)
            data = p.evaluate(WALK, plan)
            print(json.dumps(data, ensure_ascii=False))
            for run in data:
                assert run["open"] and run["solid"], run
                assert run["enter"][1] < -1.36 and -2.1 < run["stop"][1] < -1.46
                assert run["exit"][1] > 1.1
                assert 0.012 < run["till"][1] < 0.31
                assert -0.64 < run["side"][0] < -0.39
                assert -1.04 < run["shelf"][0] < -0.79
                assert all(point[1] > -2.42 for point in [run["left"], run["right"]])
            assert not p.evaluate("window.failure")
            b.close()
    finally:
        srv.shutdown()
        srv.server_close()
    print("Corner walk passed for standing and crouching visitors.")


if __name__ == "__main__":
    run()
