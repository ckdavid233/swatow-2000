struct Emitter {place:vec4f,prop:vec4f}
struct StreetLamp {p:vec4f,col:vec4f,axis:vec4f}
@group(0) @binding(1) var geometry:texture_depth_2d;
@group(0) @binding(2) var ceiling:texture_2d<f32>;
@group(0) @binding(3) var air:texture_3d<f32>;
@group(0) @binding(4) var repeat:sampler;
@group(0) @binding(5) var<storage,read> origins:array<Emitter>;
@group(0) @binding(6) var<storage,read> lights:array<StreetLamp>;
@group(0) @binding(7) var<storage,read> tiles:array<u32>;
const corners=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.));
struct Sheet {
 @builtin(position) clip:vec4f,@location(0) uv:vec2f,
 @location(1) @interpolate(flat) origin:vec4f,
 @location(2) @interpolate(flat) data:vec4f,
 @location(3) @interpolate(flat) color:vec4f
}
fn roof(xz:vec2f)->f32{
 let wh=vec2f(textureDimensions(ceiling));
 let p=vec2i(clamp((xz+vec2f(96.,145.))/vec2f(308.,471.),vec2f(0.),vec2f(.99995))*wh);
 return textureLoad(ceiling,p,0).r;
}
fn sampleS(i:u32)->vec4f{
 var v=vec4u(i,233u+i,1962u+i,54317u+i)*747796405u+2891336453u;
 let x=((v>>((v>>vec4u(28u))+4u))^v)*277803737u;
 return vec4f((x>>vec4u(22u))^x)/4294967296.;
}
fn localColor(p:vec3f)->vec3f{
 let loc=vec2u(clamp(floor(p.xz/2.25+vec2f(48.,60.)),vec2f(0.),vec2f(143.,214.)));let base=(loc.y*144u+loc.x)*12u;
 var c=vec3f(0.);
 for(var k=0u;k<5u;k++){
  let id=tiles[base+k];if(id==0u){break;}
  let bulb=lights[id];let d=p-bulb.p.xyz;let r2=dot(d,d);
  c+=bulb.col.xyz*(sq(sat(1.-r2/sq(bulb.p.w)))*bulb.col.w/(.916+r2));
 }
 return c;
}
@vertex fn rainVertex(@builtin(vertex_index) vertex:u32,@builtin(instance_index) id:u32)->Sheet{
 let uv=corners[vertex];let s=sampleS(id);
 let t=time();let cam=G.eye.xyz;
 let right=normalize(cross(G.gaze.xyz,vec3f(0.,1.,0.)));
 let up=cross(right,G.gaze.xyz);
 var q=vec3f(0.);var anchor=vec3f(0.);
 var tint=vec3f(0.);var alpha=1.;var data=vec4f(0.);var family=0.;
 var enabled=true;
 let wet=G.climate.x;
 if(id>=300000u){
  // The impacts share a grid and clock with the water normal field. The leading
  // streak lands, fractures into an expanding crown and leaves a fading ripple.
  let cellIndex=(id-300000u)/6u;let bead=(id-300000u)%6u;
  let cell=floor(cam.xz*1.754)+vec2f(f32(cellIndex%47u),f32(cellIndex/47u))-23.;
  let freq=.91+.261*noise2(cell*2.);
  let tick=t*freq+noise2(cell)*8.;let age=fract(tick);
  let seed=cell+(floor(tick)+select(0.,1.,bead==5u))*.3127;
  let point=(cell+vec2f(noise2(seed),noise2(seed+49.)))/1.754;
  let surf=roof(point);
  anchor=vec3f(point.x,max(.005,surf)+.007,point.y);
  let dist=distance(anchor,cam);
  let hash=noise2(seed+vec2f(45.,36.)*(f32(bead)+1.));
  let weight=wet*invs(8.,12.5,dist);
  if(bead<5u){
   family=2.;
   let advance=age/freq;let direction=f32(bead)*1.256637+6.283*noise2(seed+57.)+hash*.58;
   let height=advance*(.65+.49*hash-4.905*advance);
   let radius=(.51-.287*hash)*advance;
   anchor+=vec3f(cos(direction)*radius,height,sin(direction)*radius);
   q=anchor+up*uv.y*(.004+.006*hash)+right*uv.x*(.0033+.0027*hash);
   enabled=surf<.32&&height>0.&&weight>.015;
   alpha=(.43+.42*hash)*weight*invs(.098,.223,advance);
  }else{
   let h=(1.-age)/freq*(8.53+1.56*hash);
   let axis=vec3f(-.077*G.speed.x,1.,-.036*G.speed.x);
   anchor+=axis*h;
   q=anchor+axis*uv.y*(.04+.062*hash)+right*uv.x*max(.0019,.00076*dist);
   enabled=surf<.32&&h>.016&&weight>.015&&anchor.y>roof(anchor.xz);
   alpha=(.207+.125*hash)*weight;
  }
 }else if(id>=100000u){
  let hit=id>=200000u;
  let range=select(43.,23.,hit);let wind=G.speed.x;
  var jitter=vec2f(.59,.263)*t;
  let y=fract(s.y-t*(.468+s.w*.185))*18.6;
  if(!hit){jitter+=vec2f(.218,-.218)*sin(.39*t+s.x*9.58);}
  let xz=(fract(s.xz+(jitter*wind-cam.xz)/range+.5)-.5)*range+cam.xz;
  let high=roof(xz);
  if(!hit){
   anchor=vec3f(xz.x,y,xz.y);
   let width=max(.0021,(.000572+.000825*s.w)*distance(anchor,cam));
   let len=.032+.086*s.w;
   let motion=vec3f(-.088*wind,1.,-.037*wind);
   q=anchor+motion*uv.y*len+right*uv.x*width;
   enabled=y>high+len&&abs(dot(G.gaze.xyz,anchor-cam))>.461;
   alpha=(.138+.216*s.w)*sat(.169+wet*.94)*ss(.52,2.43,distance(anchor,cam));
  }else{
   family=2.;
   let a=fract(t*(1.13+.29*s.w)+s.y*33.);
   let h=.051*4.*a*(1.-a);
   let radius=.056*(1.+1.32*s.w)*a;
   let sc=vec2f(cos(45.*s.y),sin(45.*s.y));
   anchor=vec3f(xz.x,high+.007,xz.y)+vec3f(sc.x*radius,h*(.38+.51*s.y),sc.y*radius);
   q=anchor+up*uv.y*(.0056+.011*s.y)+right*uv.x*(.006+.004*s.x);
   enabled=a<.348&&high<.283;
   alpha=.266*wet*invs(.116,.364,a);
  }
 }else{
  let e=origins[id];anchor=e.place.xyz;data=e.prop;family=e.place.w;
  if(family==1.){
   let freq=.621+data.z*.388;
   let tick=(t*freq+data.x)*select(.377,1.,wet>.015);
   let u=fract(tick);
   let h=anchor.y;
   anchor.y-=u*u*(h-.03)*1.659;
   anchor.x+=.045*u*(.4+G.speed.x)+.006*data.x;
   anchor.z+=.061*u*G.speed.x;
   let w=max(.0036,.00079*distance(anchor,cam))*(.84+.402*data.z);
   q=anchor+right*uv.x*w+vec3f(-.027,1.,.016)*uv.y*(.011+.086*u);
   enabled=anchor.y>.076&&distance(anchor,cam)<31.&&data.x<wet+.143;
   alpha=(.26+.11*data.x)*(.67+wet*.4);
  }
  if(family==3.){
   let h=data.y;
   q=anchor+vec3f(0.,h*.514,0.)+right*uv.x*(data.x*2.73)+up*uv.y*h*.868;
   enabled=distance(cam,anchor)<36.;
  }
  if(family==4.){
   let lamp=lights[u32(data.z+.1)];
   let d=distance(cam,anchor);
   let radius=data.x*(.817+.014*d);
   q=anchor+right*uv.x*radius+up*uv.y*radius;
   tint=lamp.col.rgb;
   alpha=clamp(.046*data.y,.089,.56)*G.climate.z*invs(43.,72.,d);
   enabled=G.climate.z>.14&&(inspect()==0||f32(inspect())>=data.w);
  }
  if(family==5.){
   let count=select(.382,1.,inspect()==304);
   let t0=t*G.speed.x*(.106+.13*data.z);
   let u=fract(t0+data.y);
   let angle=data.w*14.+t0*1.31;
   anchor.x+=sin(angle)*1.66+2.301*u+.674*sin(19.*u);
   anchor.z+=cos(angle)*1.173+.57*sin(t*1.59+data.x*6.28);
   anchor.y=max(.01,anchor.y*(1.-u)+.126*sin(22.*u));
   let h=roof(anchor.xz);
   let a=t*3.69+data.x*6.;
   let k=.064+data.w*.036;
   q=anchor+k*uv.x*vec3f(cos(a),.5*sin(a*.61),sin(a))+.433*k*uv.y*vec3f(-.25*sin(a),cos(a*.921),.56);
   tint=mix(vec3f(.137,.084,.021),vec3f(.643,.416,.105),data.z);
   alpha=ss(.011,.163,u)*invs(.935,1.,u);
   enabled=data.w<count&&h+.108<anchor.y&&distance(anchor,cam)<39.;
  }
 }
 if(family<2.5){
  let d=length(anchor-cam);
  let strength=ss(.135,.394,d)*invs(14.,25.,d);
  alpha*=strength;
  tint=.196*vec3f(.69,.773,.967)+1.41*G.sky.rgb+.12*G.key.rgb*G.sun.w+.792*localColor(anchor)*G.climate.z;
 }
 let projection=G.vp*vec4f(q,1.);
 if(!enabled||alpha<.001){return Sheet(vec4f(0.,0.,-1.,1.),uv,vec4f(anchor,family),data,vec4f(tint,0.));}
 return Sheet(projection,uv,vec4f(anchor,family),data,vec4f(tint,alpha));
}
fn steamWorld(q:vec3f,s:vec4f,t:f32)->f32{
 let y=q.y/s.y;
 if(y<.0||y>1.12){return 0.;}
 let f=t*(.496+.61*s.w);
 let kitchen=invs(.473,.717,s.y);
 let radius=s.x*(.452+.373*y)*(.883+.183*cos(t*3.336-s.w*12.7+y*1.43));
 let pos=q.xz+vec2f(.111*sin(f*1.11+s.w*9.1-y*5.206)+.093,.075*cos(.606*t-y*6.418))*y*(1.-kitchen*.534);
 let coarse=textureSampleLevel(air,repeat,(vec3f(q.x,q.y-.284*f,q.z)*4.56+vec3f(f*.146,28.*s.w,f*.062))/48.,0.);
 let waft=textureSampleLevel(air,repeat,(vec3f(q.x,q.y-.268*f,q.z)*10.13+coarse.xyz*1.738)/48.,0.);
 let d=length(pos+(coarse.zy-.5)*(.069+.264*y)+(waft.yx-.5)*.056);
 let wave=textureSampleLevel(air,repeat,(vec3f(q.x,q.y-.226*f,q.z)*24.96+waft.rgb*2.481)/48.,0.);
 let filament=length(pos+vec2f(waft.g-.57,coarse.b-.51)*(.117+.211*y)+.052*(wave.xz-.5));
 let reach=(exp(-sq(d/radius)*1.641)+.683*exp(-sq(filament/radius)*3.717))*invs(.337,1.01,y)*ss(.009,.119,y);
 let body=ss(.223,.814,.396*wave.g+.345*waft.r+.259*coarse.x);
 return reach*body*body;
}
@fragment fn atmosphere(i:Sheet)->@location(0) vec4f{
 let pixel=vec2i(i.clip.xy);let uv=i.uv;
 let kind=i32(i.origin.w+.1);
 let center=i.origin.xyz;
 let z=textureLoad(geometry,pixel,0);
 let st=i.clip.xy*G.size.zw;
 let forming=G.table.x>1.5&&G.misc.z>0.;
 let mistIn=select(1.,ss(.692,.986,G.misc.z),forming);
 var alpha=i.color.w*mistIn;var c=i.color.rgb;
 if(kind==3){
  let q=uvToPos(st,z);let delta=q-G.eye.xyz;let farD=length(delta);
  let view=delta/farD;
  let size=i.data;let origin=center+vec3f(0.,size.y*.457,0.);
  let mid=dot(origin-G.eye.xyz,view);
  let R=.717*size.y+.392*size.x;
  let start=max(.051,mid-R);let end=min(farD,mid+R);
  if(start>=end){discard;}
  let n=select(select(25,44,G.speed.z>1.1),14,G.speed.z<.8);
  let h=(end-start)/f32(n);
  var weight=0.;let noise=fract(52.982*fract(i.clip.x*.06711+i.clip.y*.00583715+G.anchor.w*.339));
  for(var j=0;j<n;j++){
   let p=G.eye.xyz+view*(start+(f32(j)+noise)*h);
   var deltaSteam=p-center;
   if(size.w>1.1){
    let k=G.action.y;
    let offset=(.207-.148*ss(.117,.968,k))*invs(.19,.741,deltaSteam.y);
    deltaSteam-=vec3f(.762,0.,-.648)*offset;
    deltaSteam.y+=.019*ss(.0,.332,k);
   }
   weight+=steamWorld(deltaSteam,size,time());
   if(size.y>.68&&center.z>190.&&center.z<213.&&G.meal.z>.007){
     // Steam issues from just inside the wire rim as the wet noodles rise.
     let lifted=deltaSteam-vec3f(-.039,.253,-.045)*G.meal.z;
     let slim=vec4f(.091,.391,size.z,.707);
     weight+=G.meal.z*1.143*steamWorld(lifted,slim,time()+.294);
   }
  }
  let burst=select(select(1.,.714,G.eye.z< -65.),.125+1.23*G.action.y+1.66*sin(G.action.y*pi),size.w>1.1);
  let hotSteam=select(1.,1.+1.13*G.meal.z,center.z>190.&&center.z<213.&&size.y>.51);
   let wok=select(1.,1.+1.93*G.meal.y,center.z>115.&&center.z<138.&&size.y>.49);
   let tray=select(1.,2.18,center.z< -73.&&center.z> -86.&&size.y<.316&&size.x<.056);
   alpha=1.-exp(-mistIn*weight*h*size.z*3.256*burst*hotSteam*wok*tray*select(1.,3.391,size.y<.456&&center.z>110.));
  let illum=localColor(origin+vec3f(0.,.382,0.))*G.climate.z;
  c=(vec3f(.438,.403,.369)+.105*illum+.147*G.sky.rgb)*mix(1.,.518,ss(4.,26.,mid));
  return vec4f(c*alpha,alpha);
 }
 if(kind==4){
  let clip=G.vp*vec4f(center,1.);
  let pLight=posToUV(clip);
  let site=vec2i(pLight*G.size.xy);let depth=textureLoad(geometry,site,0);
  let sampleP=uvToPos(pLight,depth);
  let d=distance(center,G.eye.xyz);
  if(clip.w<.03||distance(sampleP,G.eye.xyz)<d-.576||any(pLight<vec2f(.0))||any(pLight>vec2f(1.))){discard;}
  let r=length(uv);
  let fog=ss(.144,.88,G.climate.x);
  let halo=(.09*exp(-r*2.4)+.376*exp(-r*6.18)+.1*exp(-r*1.3))*invs(.622,1.,r);
  let coax=exp(-abs(uv.x)*95.)*exp(-r*6.4)+exp(-abs(uv.y)*92.)*exp(-r*4.2);
  let star=.076*coax*invs(.34,.9,r);
  let flare=alpha*(halo*(.496+.48*fog)+star)*ss(.524,2.,d);
  return vec4f(c*flare,.0);
 }
 if(i.clip.z>z){discard;}
 if(kind==5){
   let v=vec2f(uv.x,uv.y+.105*sin(uv.x*4.));
   let shape=dot(v,v);
   if(shape>1.){discard;}
   c*=.47+2.14*G.sky.y+G.sun.w*.43;c*=select(.923,.61,v.y<0.);
   return vec4f(c*alpha,alpha);
 }
 let x=uv.x;let y=uv.y;
 let falloff=invs(.038,1.,abs(x))*invs(.09,1.,abs(y));
 if(kind==2){alpha*=invs(.077,.92,length(uv));}
 else{alpha*=falloff;}
 let haze=select(.22,.071,kind==0);
 return vec4f(c*alpha,alpha*haze);
}
