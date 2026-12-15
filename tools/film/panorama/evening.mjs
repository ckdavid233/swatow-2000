import { exposure } from '../lens.mjs'
import { picture, line, ramp } from '../shots/optics.mjs'
import { defaults } from '../timeline.mjs'
const [mode,h,n,order,w]=process.argv.slice(2)
const edits=[{name:'crossroads',inPoint:0,end:90,angle:168,samples:12},{name:'blueHour',inPoint:90,end:270,angle:150,samples:12}]
function shot(e,f){
 const dusk=e.inPoint===90
 const t=Math.max(0,Math.min(1,(f-e.inPoint)/(e.end-1-e.inPoint)))
 const z=ramp(0,1,t), b=dusk?ramp(.055,.941,t):0
 const pose=dusk? [16.885,16.839,-22.874,-2.25,5.892,2.615,56.36]:
 line([23.18,40.497,-21.3,-2.42,3.148,1.803,63.9],[25.012,38.627,-19.188,-2.42,3.171,1.803,62.23],.47*z+.53*t)
 const v=picture(pose,{...defaults,weather:0,arrivalSky:3,changeSky:b,exposure:1.173+.135*b,manualSun:dusk?22.7-29*z:28.8,azimuth:dusk?105+39*z:118,lights:dusk?(.49+1.046*ramp(.31,.79,t)):1.14,rainOverride:dusk?.098*ramp(.68,.95,t):0,wet:.978+.26*b,bloom:1.025,moon:b*.681,wind:.647,mist:.674+.063*b,vignette:.619,flightTime:1.89},.011)
 return {...v,clock:10.57+f/30}
}
if(mode==='cuts')console.log(JSON.stringify(edits))
else console.log(JSON.stringify(order.split(',').map(Number).map(f=>exposure(f,+h,+n,edits[+(f>=90)],shot,+w/+h))))
