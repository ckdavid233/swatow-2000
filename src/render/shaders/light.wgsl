struct Bulb {location:vec4f, energy:vec4f, axis:vec4f}
@group(0) @binding(1) var paint:texture_2d<f32>;
@group(0) @binding(2) var normalR:texture_2d<f32>;
@group(0) @binding(3) var bake:texture_2d<f32>;
@group(0) @binding(4) var glows:texture_2d<f32>;
@group(0) @binding(5) var metric:texture_depth_2d;
@group(0) @binding(6) var shadowAtlas:texture_depth_2d;
@group(0) @binding(7) var blocker:sampler_comparison;
@group(0) @binding(8) var skybox:texture_2d_array<f32>;
@group(0) @binding(9) var clamped:sampler;
@group(0) @binding(10) var bounced:texture_2d<f32>;
@group(0) @binding(11) var<storage,read> bulbs:array<Bulb>;
@group(0) @binding(12) var<storage,read> grid:array<u32>;
@group(0) @binding(13) var distanceMap:texture_2d_array<f32>;
@group(0) @binding(14) var probes:texture_2d_array<f32>;
@group(0) @binding(15) var dressing:texture_2d<f32>;
@group(0) @binding(16) var elevation:texture_2d<f32>;
fn shadeLocal(d:vec3f,layer:u32,nl:f32)->f32{
 let face=polarFace(d);let faceNo=i32(face.z);
 let w=i32(textureDimensions(distanceMap).x)/2;
 let faceOrigin=vec2i(faceNo%2,faceNo/2+3*((i32(layer)-1)%2))*w;
 let c=face.xy*f32(w)-.5;
 let threshold=length(d);
 let bias=.021+threshold*(.012+.031*(1.-nl));
 let index=vec2i(floor(c));let f=fract(c);
 var visibility=0.;
 for(var j=0;j<4;j++){
  let t=vec2i(j%2,j/2);
  let pixel=faceOrigin+clamp(index+t,vec2i(0),vec2i(w-1));
  let closest=textureLoad(distanceMap,pixel,(i32(layer)-1)/2,0).r;
  let visible=ss(threshold-bias*1.69,threshold-bias*.42,closest);
  let weight=mix(vec2f(1.)-f,f,vec2f(t));
  visibility+=weight.x*weight.y*visible;
 }
 return mix(.068,1.,visibility);
}
const taps=array<vec2f,12>(
 vec2f(.029,-.124),vec2f(.957,.195),vec2f(-.478,-.836),vec2f(-.456,.782),
 vec2f(.615,-.695),vec2f(-.94,-.273),vec2f(.433,.452),vec2f(-.185,-.427),
 vec2f(.152,-.863),vec2f(-.533,.037),vec2f(-.088,.394),vec2f(.174,.851)
);
fn shadowCoord(p:vec3f)->vec3f {
 let a=G.sunVP*vec4f(p,1.);
 return vec3f(posToUV(a),a.z/a.w);
}
fn sunlight(p:vec3f,n:vec3f,px:vec2f,d:f32)->f32{
 let cosine=sat(dot(n,G.sun.xyz));
 let uv=shadowCoord(p+n*(.012+.022*(1.-cosine)));
 let e=abs(uv.xy-.5);
 if(max(e.x,e.y)>.5||G.refine.y<.5){return 1.;}
 var R=(1.34+1.09*G.climate.x)*G.refine.x;
 let angle=6.283*fract(52.982*fract(px.x*.06711+px.y*.005837));
 let u=vec2f(cos(angle),sin(angle));let v=vec2f(-u.y,u.x);
 var z=uv.z-.000042-.000042*(1.-cosine);
  // Estimate the angular penumbra from receiver/blocker separation. The
  // orthographic light frustum is 118 m across and spans 217 m in depth.
  if(G.speed.z>1.1&&G.screen.y<.5&&d<52.&&G.sun.w>.1){
   var count=0.;var span=0.;
   let dim=vec2f(textureDimensions(shadowAtlas));
   let probe=max(3.47*G.refine.x,.082/118.);
   for(var j=0;j<6;j++){
    let tap=taps[j];
    let cc=clamp(uv.xy+(tap.x*u+tap.y*v)*probe,vec2f(0.),vec2f(.99995));
    let depth=textureLoad(shadowAtlas,vec2i(cc*dim),0);
    let gap=(z-depth)*217.;
    if(gap>.065){count+=1.;span+=min(32.,gap);}
   }
   let separation=span/max(1.,count);
   let softness=(.0059+.0041*G.climate.x)*separation/118.;
   R=clamp(.819*R+softness,.932*G.refine.x,6.8*G.refine.x);
  }
  var s=0.;let ns=select(select(8,12,G.speed.z>1.1),4,G.screen.y>.5||d>57.||G.speed.z<1.);
 for(var k=0;k<ns;k++){
  let o=taps[k];s+=textureSampleCompareLevel(shadowAtlas,blocker,uv.xy+(o.x*u+o.y*v)*R,z);
 }
 return mix(s/f32(ns),.81,ss(.454,.5,max(e.x,e.y)));
}
fn environment(d:vec3f,spec:f32)->vec3f{
 let v=normalU(d);let a=fract(atan2(v.x,-v.z)/6.283185+G.sky.w);
 let uv=vec2f(a,.5-asin(clamp(v.y,-.998,.998))/pi);
 let daylight=pow(max(vec3f(0.),textureSampleLevel(skybox,clamped,uv,0,spec).rgb),vec3f(2.66))*4.882;
 let cloud=pow(max(vec3f(0.),textureSampleLevel(skybox,clamped,vec2f(fract(a-.037+time()*.000269),uv.y),1,spec).rgb),vec3f(2.66))*4.869;
 let noon=daylight*vec3f(1.29,1.218,1.216);
 let cold=cloud*vec3f(1.176,1.332,1.453);
 let sunset=ss(.064,.95,G.sun.w);
 let glow=pow(sat(dot(v,G.sun.xyz)),54.)*.281+pow(sat(dot(v,G.sun.xyz)),1190.)*2.94;
 let sky=mix(noon,cold,G.climate.w)*G.refine.z+glow*G.key.rgb*.916*sunset;
 var veil=mix(sky,G.haze.xyz,(1.-ss(.0,.39,v.y))*.65);
 // Cool skylight persists after the shop signs come on. Keep the silvery
 // cloud edges, without letting the whole evening sky shoulder into white.
 let dusk=invs(.044,.123,G.sun.w)*ss(.068,.09,G.sky.b);
 let twilight=veil*mix(vec3f(.335,.519,.728),vec3f(.138,.235,.422),ss(.035,.5,v.y));
 veil=mix(veil,twilight,.91*dusk*ss(.061,.194,G.refine.z));
 if(G.photo.w>.001&&v.y>.02){
  let dir=normalize(vec3f(-.918,.397,.077));
  let angle=distance(v,dir);let r=.0179;
  let pen=.00074+.00061*spec;
  let moon=invs(r-pen,r+pen,angle);
  let u=vec2f(v.z-dir.z,(v.y-dir.y)*1.08)/r;
  let maria=ss(.188,.764,value2(u*4.25)+.24*value2(u*10.43));
  let nimbus=.021*exp(-angle*8.3)+.084*exp(-angle*24.6)+.128*exp(-angle*59.7);
  let wisp=value2(vec2f(a*95.+time()*.034,uv.y*151.3));
  let halo=vec3f(1.,.836,.638)*(nimbus*(.583+.52*wisp)+moon*(1.224+.45*maria)*(.894+.143*wisp));
  veil+=halo*G.photo.w;
 }
 return veil;
}
fn contactAO(p:vec3f,n:vec3f,uv:vec2f,d:f32,seed:f32)->f32{
 if(d>55.||G.screen.y>.5||G.speed.z<.4){return 1.;}
 let angle=6.283*seed;
 let cs=vec2f(cos(angle),sin(angle));let sn=vec2f(-cs.y,cs.x);
 // Macro shots need a millimetre-scale occlusion lobe. The city-scale
 // kernel otherwise washes away contact between a pork slice and noodles.
 let closeRange=invs(.64,1.52,d)*ss(.75,.94,p.y);
 let nearRadius=clamp(.027*G.size.y/max(.12,d),12.,214.);
 let pixelRadius=mix(clamp(.848*G.size.y/(d+.55),3.4,112.),nearRadius,closeRange);
 var ground=0.;
 let N=select(12,7,G.speed.z<1.);
 for(var i=0;i<N;i++){
  let j=(i*7)%12;
  let c=uv+(cs*taps[j].x+sn*taps[j].y)*G.size.zw*pixelRadius*(.026+.78*sq(f32(i)/f32(N)));
  let z=textureLoad(metric,vec2i(c*G.size.xy),0);
  let delta=uvToPos(c,z)-p;let hit=length(delta);
  let near=max(0.,dot(n,delta)/(mix(.006,.00077,closeRange)+hit)-.118)*ss(mix(.005,.00024,closeRange),mix(.038,.00189,closeRange),hit)*invs(mix(.07,.012,closeRange),mix(1.05,.067,closeRange),hit);
  ground+=near;
 }
 return max(.31,1.-ground*mix(2.755,2.179,closeRange)/f32(N));
}
fn reflectance(f0:vec3f,rough:f32,n:vec3f,v:vec3f,l:vec3f)->vec3f{
 let h=normalU(l+v);let nh=sat(dot(n,h));let nl=sat(dot(n,l));let nv=sat(dot(n,v));
 let k=.125*sq(rough+1.);let a2=sq(max(.034,rough*rough));
 let F=f0+(vec3f(1.)-f0)*pow5(1.-sat(dot(h,v)));
 let D=a2/(pi*sq(1.+nh*nh*(a2-1.))+.00001);
 return min(vec3f(9.),F*D/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k)+.0001));
}
fn mist(ray:vec3f,dist:f32,seed:f32)->vec3f{
 let t=min(dist,74.);let steps=select(7,13,G.speed.z>1.1);let stepSize=t/f32(steps);let forward=pow(sat(dot(G.sun.xyz,ray)),5.);
 var weight=0.;
 for(var j=0;j<steps;j++){
  let p=G.eye.xyz+ray*((f32(j)+.05+.89*seed)*stepSize);
  let q=shadowCoord(p);
  weight+=textureSampleCompareLevel(shadowAtlas,blocker,q.xy,q.z-.000107)*invs(10.,21.,p.y);
 }
 return G.key.rgb*(.00058+.00593*forward)*G.sun.w*weight*stepSize*G.refine.w;
}
// Construction lines are evaluated in site metres. The diagram and the model
// share the same eight bays, the island kerb, central landing and road axes.
fn engraved(q:vec2f,spacing:f32,pixel:f32)->f32{
 let d=abs(fract(q/spacing+.5)-.5)*spacing;
 return invs(.008,.013+pixel,min(d.x,d.y));
}
fn traceModel(p:vec3f,d:f32,st:vec2f,z:f32,paper:vec3f)->vec3f{
 let step=G.misc.z;
 let f=G.size.zw;
 let pixel=clamp(d*f.y*1.05,.007,.159);
 let q=p.xz;let radius=length(q);
 let sweep=ss(.028,.186,step-.0042*radius);
 let shade=vec3f(.063,.088,.084);
 let cotton=vec3f(.814,.716,.543);
 var tone=paper*vec3f(1.11,1.035,.866);
 let rAngle=atan2(q.x,q.y);
 let s=abs(fract(rAngle/(pi*.25)+.5)-.5)*pi*.25;
 let oct=radius*cos(s);
 let mark=min(abs(radius-10.721),abs(radius-11.228));
 let track=min(abs(oct-4.85),min(abs(oct-4.26),abs(oct-5.537)));
 let points=abs(length(vec2f(radius*sin(s),oct-4.081))-.21);
 let blue=vec3f(.093,.178,.19);
 if(p.y<.43){
  // Do not print the occlusion of props before those props have risen.
  if(G.table.x>.5){tone=mix(tone,cotton,.831*invs(.397,.619,step));}
  let graph=engraved(q,2.5,pixel)*.135+engraved(q,10.,pixel)*.135;
  let guides=1.-.173*engraved(q*vec2f(.94,1.14),.625,pixel)*invs(.056,.152,pixel);
  let dash=ss(.37,.49,fract(oct*1.588));
  let spokes=invs(.013,.019+pixel,radius*sin(s))*dash*invs(16.,21.,radius);
  let arcWidth=invs(.028,.04+pixel,min(min(mark,track),points));
  let outside=invs(.01,.024+pixel,abs(radius-13.388))*ss(.114,.286,fract(rAngle*68.75));
  // A clockwise compass sweep marks the curb. A second hand marks the
  // draft in red, just ahead of the first stones coming out of the plan.
  let phase=fract(.5+rAngle/(2.*pi));
  let advance=sat((step-.034)/.069);
  let draw=ss(-.008,.008,advance-phase);
  let tick=invs(.013,.045,abs(radius-9.108))*invs(.087,.169,step);
  let mainTicks=invs(.01,.04,radius*sin(s))*ss(8.64,8.77,radius)*invs(9.454,9.512,radius);
  let ink=sat(.881*arcWidth*(.44+.56*draw)+.496*spokes+.714*outside+.818*mainTicks+.742*tick*draw);
  let diagram=mix(cotton*guides,blue,graph+ink*invs(13.46,18.,radius));
  let meridian=invs(.019,.041,abs(radius-9.106))*invs(.002,.072,abs(phase-advance))*invs(.091,.121,step);
  let red=vec3f(.413,.078,.041);
  let markPoint=invs(.058,.087,abs(length(vec2f(radius*sin(s),oct-4.081))-.191));
  let pencilMark=ss(.05,.101,step)*invs(.115,.182,step);
  let page=mix(diagram,red,sat(meridian+pencilMark*.786*markPoint));
  tone=mix(tone,page,invs(.147,.476,step));
 }
 // Derive the edges of the actual scene from the depth buffer. Delicate
 // lines break up into render materials along the advancing construction front.
 var outline=0.;
 let m=vec2i(st*G.size.xy);
 for(var ix=0;ix<4;ix++){
  let axis=array<vec2i,4>(vec2i(-1,0),vec2i(1,0),vec2i(0,-1),vec2i(0,1));
  let dz=abs(z-textureLoad(metric,m+axis[ix],0))*d*d/.063;
  outline=max(outline,ss(pixel*1.953,pixel*5.861,dz));
 }
 let fine=ss(.065,.301,step)*invs(.553,.978,step);
 tone=mix(tone,shade,outline*(.62*fine+.138));
 return tone;
}
// SILVERING
@fragment fn illuminate(i:Coord)->@location(0) vec4f{
 let pix=vec2i(i.pos.xy);let st=i.uv;let z=textureLoad(metric,pix,0);
 let p=uvToPos(st,z);let view=G.eye.xyz-p;let d=length(view);
 let v=view/max(d,.001);let sun=G.sun.xyz;
 let lv=inspect();
 let ricochet=G.screen.y>.5;
 let hash=fract(52.982*fract(i.pos.x*.06711056+i.pos.y*.00583715+G.anchor.w*.417));
 if(z>.999998){
  if(debugStep(601,604)||debugStep(1001,1006)||debugStep(101,104)){return vec4f(select(vec3f(.186,.209,.205),vec3f(0.),lv>=1001),220.);}
  let color=environment(-v,0.);
  if(G.table.x>1.5 && G.misc.w>0.){
    let k=ss(.312,.681,G.misc.z);
    return vec4f(addDrawing(st,220.,mix(vellum(st),color,k)),220.);
  }
  return vec4f(mix(color,vec3f(.587,.632,.654),sat(G.misc.w*3.1)),220.);
 }
 let m=textureLoad(paint,pix,0);let f=textureLoad(normalR,pix,0);var ir=textureLoad(bake,pix,0);
 // Precomputation describes a fully served table. On an empty plate use
 // view-space contact only; add the baked fine crevices at set-down.
 let isTray=G.table.x==5.||G.table.x==6.;
 let blank=select(.0,invs(.717,.953,G.misc.z),isTray&&G.misc.z>0.);
 let service=blank;
 if(blank>.001){
   let clean=vec4f(.868,.036,.251,.044);
   ir=mix(ir,clean,service);
 }
 let n=normalU(f.xyz*2.-1.);let rough=f.w;
 let h=textureLoad(glows,pix,0);let lamp=h.rgb*h.rgb*20.;
 let wet=h.w;
 if(lv==602){return vec4f(f.xyz,d);}
 if(lv==603){return vec4f(m.rgb,d);}
 if(lv==604){return vec4f(vec3f(rough*rough),d);}
 let ao=contactAO(p,n,st,d,hash);
 let vis=ir.x;let ambientOcclusion=(.237+.763*vis)*ao;
 let foliage=m.w>.994;let metal=select(m.w,.013,foliage);let albedo=m.xyz;
 let nv=select(max(dot(v,n),.028),.34+.57*abs(dot(v,n)),foliage);
 let f0=mix(vec3f(.028),albedo,metal);
 let specR=reflect(-v,n);
 let fres=f0+(vec3f(1.)-f0)*pow5(1.-nv);
 let normalSky=.44+.56*max(0.,n.y);
 let skyI=G.sky.rgb*(.147+1.129*pow(ir.y,.67))*(.691+.452*normalSky);
 let trapped=G.sky.rgb*vec3f(.237,.205,.159)*(.1+ir.z)*(1.-.56*ir.y);
 let bounce=vec3f(1.,.546,.228)*G.climate.z*(.017*ir.x+.047*ir.z)*invs(3.4,7.0,p.y);
 let ambient=(skyI+trapped+bounce)*ambientOcclusion*albedo*(1.-.688*metal);
 let shadowed=select(0.,sunlight(p,n,i.pos.xy,d),G.sun.w>.021);
 let sunny=shadowed*G.sun.w;
 let nl=sat(dot(n,sun));
 let solar=G.key.xyz*(sunny*nl)*(1.-metal*.82)*albedo;
 var shine=G.key.xyz*sunny*nl*reflectance(f0,rough,n,v,sun);
 var fill=vec3f(0.);
 // The stores kept fluorescent work lights on while the street lamps slept.
 let dining=ss(4.9,7.,p.x)*invs(2.42,3.036,abs(p.z+79.25));
 let shops=ss(22.5,24.72,-p.z)*ss(-43.33,-41.87,p.x)*invs(-20.143,-18.47,p.x);
 let dX=p.xz-vec2f(136.22,36.23);
 let xg=ss(2.6,4.91,-dot(dX,vec2f(.631,.776)))*invs(2.463,3.371,abs(dot(dX,vec2f(.776,-.631))));
 let foyer=ss(239.45,241.57,p.z)*invs(258.31,260.51,p.z)*invs(5.661,6.518,abs(p.x-15.685))*invs(4.667,5.493,p.y);
 let dd=p.xz-vec2f(-14.75313,31.53904);
 let sales=ss(3.51,5.2,-dot(dd,vec2f(.963315,-.268372)))*invs(13.44,14.4,abs(dot(dd,vec2f(-.268372,-.963315))))*invs(8.49,8.67,p.y);
 let guopingSouth=ss(104.32,106.812,p.x)*invs(116.331,117.19,p.x)*invs(3.794,4.671,abs(p.z-199.827));
 let shangping=ss(-79.11,-77.65,p.x)*invs(-67.495,-65.803,p.x)*invs(2.67,3.575,abs(p.z-128.32));
 let kitchen=max(guopingSouth,shangping);
 let interior=max(sales,max(foyer,max(kitchen,max(xg,max(dining,shops)))*invs(3.49,4.17,p.y)));
 let streetLight=G.climate.z+interior*(.967*invs(.196,1.19,G.climate.z)+.137)*ss(.0,.107,G.climate.z);
 if(streetLight>.001&&p.y<16.8){
  let loc=vec2u(clamp(floor(p.xz/2.25+vec2f(48.,60.)),vec2f(0.),vec2f(143.,214.)));
  let upper=select(0u,144u*215u,p.y>=4.44&&sales>.45);
  let base=(loc.y*144u+loc.x+upper)*12u;let maxIndex=select(12u,6u,d>36.||ricochet||G.speed.z<1.);
  var prevLight=vec3f(0.);
  for(var j=0u;j<maxIndex;j++){
   let id=grid[base+j];if(id==0u){break;}let s=bulbs[id];
   if(lv>0&&lv<600&&s.axis.w>f32(lv)){continue;}
   let to=s.location.xyz-p;let r2=dot(to,to)+.028;
   if(r2>sq(s.location.w)){continue;}
   let l=to*inverseSqrt(r2);let cosine=sat(dot(l,n));
   let cut=sq(sat(1.-r2/sq(s.location.w)));
   let angular=select(1.,.24+.76*ss(-.36,.788,-dot(l,s.axis.xyz)),dot(s.axis.xyz,s.axis.xyz)>.18);
   let lightShadow=workShadow(p,n,id,cosine,hash,mix(shadeLocal(-to,id,cosine),.907,blank));
   let energy=s.energy.xyz*(cut*angular*s.energy.w/(.432+r2))*lightShadow;
   fill+=energy*(.036+.877*cosine);
   shine+=energy*(cosine*streetLight)*reflectance(f0,rough,n,v,l);
  }
 }
 let bakedLight=ir.w*1.73/max(.05,1.-ir.w);
 let local=streetLight*(fill*(.402+.255*ir.x)+bakedLight*vec3f(.363,.217,.124))*albedo*ambientOcclusion*(1.-.636*metal);
 var env=environment(specR,rough*7.0)*(.227+.62*ir.y)*(.63+.37*ambientOcclusion);
 let cell=province(p);
 if(G.screen.w<.5&&cell>=0&&rough<.497&&(metal>.163||cell>=indoorProbe)&&p.y>.168){
  let dir=probeDirection(p,specR,cell);let q=polarFace(dir);
  let image=textureSampleLevel(probes,clamped,q.xy,i32(q.z)+cell*6,0.).rgb;
  let caboff=p.xz-vec2f(-28.731114,38.3087);
  let back=dot(caboff,vec2f(.963315,-.268373));
  let cabinSkin=abs(dot(caboff,vec2f(-.268373,-.963315)))<1.194 && back< -.084 && back> -2.46;
  let damped=mix(image,vec3f(.179,.139,.09),select(0.,.942,cabinSkin));
  env=mix(env,damped,select(.929,.784,cell>=indoorProbe));
 }
 if(!ricochet&&wet>.031&&p.y<.27){
  let excursion=clamp(.062+1.206/d,.05,.112);
  let flow=(n.xz+vec2f(.016,.015)*sin(33.*p.zx))*vec2f(1.395,3.245)*excursion;
  let centre=st+mix(flow,vec2f(0.),.17);
  let margin=ss(.002,.067,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
  let dr=vec2f(1.18,1.91)*G.size.zw*(.37+rough*rough*29.);
  var c=textureSampleLevel(bounced,clamped,centre,0.).rgb*2.;
  for(var j=0;j<5;j++){c+=textureSampleLevel(bounced,clamped,centre+dr*taps[j+2],0.).rgb;}
  env=mix(env,c*(.199+.081*wet),ss(.065,.762,wet)*margin);
 }
 shine+=env*fres*max(.046,1.-rough*.92)*(.32+.68*ao);
 let ray=-v;
 let density=G.haze.w*(.46+.54*invs(2.,25.,p.y));
 // Keep the near facade crisp. The distant roofs share the horizon's
 // humidity; a top-down view does not add a street of horizontal haze.
 let span=length(G.eye.xz-p.xz)+.257*abs(G.eye.y-p.y);
 let seaAir=ss(63.,196.,span);
 let fog=1.-exp(-(density*d)*(.028+.00882*d)-3.522*seaAir*seaAir);
 var veil=G.haze.rgb;
 if(span>32.){
   // At dusk distant masonry converges to the twilight horizon. Using
   // the daytime haze colour here made the sky cut out in white blocks.
   let horizon=environment(normalU(vec3f(ray.x,max(.001,ray.y),ray.z)),.271);
   let tint=mix(veil,veil*vec3f(.542,.677,.853),invs(.064,.293,G.sun.w));
   veil=mix(veil,mix(tint,horizon,ss(48.,132.,span)),ss(32.,64.,span));
 }
 var scattering=veil*fog;
 if(!ricochet&&G.sun.w>.01&&G.refine.w>.0&&G.speed.z>=1.){scattering+=mist(ray,d,hash);}
 let leafScatter=select(vec3f(0.),albedo*vec3f(.24,.29,.087)*G.key.xyz*pow(sat(-dot(v,sun)),3.)*sunny,foliage);
 // Direct illumination through the moving aperture of the bamboo steamer.
 var emerging=vec3f(0.);
 if(G.action.y>.0001){
  let s=p-vec3f(132.49616,1.649,34.63087);
  let open=G.action.y;
  let edge=dot(s.xz,vec2f(.762,-.648));
  let aperture=ss(.011,.84,open*(1.073+edge*.974));
  let nearBowl=invs(.277,.317,length(s.xz))*ss(-.213,-.118,s.y)*invs(.051,.167,s.y);
  let lightDir=normalU(vec3f(.267,.874,-.293));
  let pool=nearBowl*aperture*.417;
  let wrap=sat(.421+.712*dot(n,lightDir));
  emerging=pool*(albedo*vec3f(1.298,1.185,.947)*(.326+.864*wrap)+vec3f(1.,.778,.531)*(.042*wrap+.335*pow(sat(dot(specR,lightDir)),26.)));
 }
 let materialStack=(solar+ambient+local+shine*select(1.,.175,foliage)+lamp+leafScatter+emerging);
 var sum=materialStack*(1.-fog)+scattering;
 if(p.x>102.&&p.z>187.){sum=stockBetween(p,v,sum);}
 // The cabin lamp travels with the car. Static light probes cannot follow it.
 if(p.x< -26.&&p.x> -33.&&p.z>36.&&p.z<42.){
   let localXZ=p.xz-vec2f(-28.731114,38.3087);
   let cabin=vec3f(dot(localXZ,vec2f(-.268373,-.963315)),p.y-.193-G.transit.x*4.36,dot(localXZ,vec2f(.963315,-.268373)));
   let inside=invs(1.008,1.175,abs(cabin.x))*ss(-2.475,-2.264,cabin.z)*invs(-.059,.152,cabin.z)*ss(-.045,.032,cabin.y)*invs(2.208,2.377,cabin.y);
   let lvec=vec3f(.0,2.179,-1.17)-cabin;
   let cn=vec3f(dot(n.xz,vec2f(-.268373,-.963315)),n.y,dot(n.xz,vec2f(.963315,-.268373)));
   let power=inside*(.251+.941*sat(dot(normalU(lvec),cn)))/(1.+dot(lvec,lvec)*.311);
   sum+=vec3f(1.,.803,.601)*power*(albedo*(1.-.488*metal)+.028);
 }
 if(rough<.015&&metal>.898&&!ricochet&&G.screen.w<.5){
  if(p.z>14.&&p.x< -23.){
   let uv=landingRay(p,G.eye.xyz);
   let reflected=textureSampleLevel(dressing,clamped,uv,0.).rgb;
   let edge=ss(0.,.023,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
   let viewed=reflected*albedo*vec3f(.964,.981,.996)+.024*ambient+vec3f(.004,.005,.004);
   sum=mix(.109*ambient,viewed,edge);
  }else{
   let reflection=textureSampleLevel(dressing,clamped,st,0.).rgb;
   sum=reflection*albedo*vec3f(.964,.899,.972)+vec3f(.009,.012,.011)+.018*ambient;
  }
 }
 if(lv==601||debugStep(101,104)){
  sum=vec3f(.821,.802,.753)*(.159+.622*shadowed*nl+.303*max(.0,n.y)+select(.04,.139*ir.y,lv==601))*select(ao,ambientOcclusion,lv==601);
  if(lv<=104&&p.y<.084){sum*=.481;}
 }
 if(G.table.x>1.5 && G.misc.w>0.){
   sum=addDrawing(st,d,engraving(p,n,st,z,d,sum,ambientOcclusion,shadowed));
 }else if(G.misc.w>0.){
  var mask=ss(-.019,.052,G.misc.w-.683*(1.-st.y)-.195*st.x);
  if(G.table.x>.5){
    // A physical wavefront travels from the foundation to the street mouths.
    // World coordinates prevent a contour from slipping along the roofs.
    let reveal=G.misc.z-.488-.00346*min(length(p.xz),77.)-.00284*min(p.y,28.);
    mask=invs(-.025,.04,reveal);
  }
  let porcelain=vec3f(.678,.701,.695)*(.153+shadowed*nl*.431+.258*max(.0,n.y)+.309*ir.y)*ambientOcclusion;
  sum=mix(sum,traceModel(p,d,st,z,porcelain),mask)+vec3f(.121,.072,.019)*mask*(1.-mask);
  if(G.table.x>.5){
    let ink=ss(.09,.47,mask)*(1.-ss(.71,.992,mask));
    sum+=vec3f(.059,.034,.012)*ink;
  }
 }
 if(lv==1001){sum=solar;}
 if(lv==1002){sum=ambient;}
 if(lv==1003){sum=local+lamp;}
 if(lv==1004){sum=shine;}
 if(lv==1005){sum=materialStack;}
 if(lv==1006){sum=scattering*2.35;}
 return vec4f(min(max(sum,vec3f(.0002)),vec3f(34.)),d);
}
