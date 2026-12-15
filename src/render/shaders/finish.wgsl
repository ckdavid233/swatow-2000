@group(0) @binding(1) var current:texture_2d<f32>;
@group(0) @binding(2) var old:texture_2d<f32>;
@group(0) @binding(3) var bilinear:sampler;
@group(0) @binding(4) var hDepth:texture_depth_2d;
@group(0) @binding(5) var silver:texture_2d<f32>;
fn resolve(v:vec3f)->vec3f{return v/(1.+luma(v));}
fn expand(v:vec3f)->vec3f{return v/max(1.-luma(v),.0004);}
// Five bilinear taps approximate separable Catmull-Rom and retain narrow dark
// lines across fractional-pixel pans, especially spokes and overhead wires.
fn historyCubic(st:vec2f)->vec3f{
 let coord=st*G.size.xy;
 let origin=floor(coord-.5)+.5;
 let t=coord-origin;
 let a=t*(-.46+t*(.92-.46*t));
 let b=1.+t*t*(-2.54+1.54*t);
 let c=t*(.46+t*(2.08-1.54*t));
 let d=.46*t*t*(t-1.);
 let m=b+c;let center=(origin+c/m)*G.size.zw;
 let l=(origin-1.)*G.size.zw;let r=(origin+2.)*G.size.zw;
 let y0=textureSampleLevel(old,bilinear,vec2f(center.x,l.y),0.).rgb;
 let x0=textureSampleLevel(old,bilinear,vec2f(l.x,center.y),0.).rgb;
 let q=textureSampleLevel(old,bilinear,center,0.).rgb;
 let x1=textureSampleLevel(old,bilinear,vec2f(r.x,center.y),0.).rgb;
 let y1=textureSampleLevel(old,bilinear,vec2f(center.x,r.y),0.).rgb;
 let color=(y0*a.y+y1*d.y)*m.x+(x0*a.x+x1*d.x)*m.y+q*m.x*m.y;
 return max(vec3f(.0),color/max(.93,1.-(a.x+d.x)*(a.y+d.y)));
}
fn domain(col:vec3f)->vec3f{return sqrt(resolve(max(col,vec3f(0.))));}
@fragment fn temporal(i:Coord)->@location(0) vec4f{
 let uv=i.uv;let pixel=vec2i(i.pos.xy);
 let now=textureLoad(current,pixel,0);
 if(G.shutter.x>.5){
  if(G.shutter.x<1.5){return now;}
  let accum=textureLoad(old,pixel,0);
  return vec4f(mix(accum.rgb,now.rgb,1./G.shutter.x),now.a);
 }
 let centreDepth=textureLoad(hDepth,pixel,0);
 // A wire in front of sky and a spoke in front of the street should inherit the
 // nearby foreground velocity. Resolve front-most depth over a one pixel neighbourhood.
 var z=centreDepth;
 for(var ux=-1;ux<=1;ux++){for(var uy=-1;uy<=1;uy++){
  z=min(z,textureLoad(hDepth,clamp(pixel+vec2i(ux,uy),vec2i(0),vec2i(G.size.xy)-1),0));
 }}
 let p=uvToPos(uv,z);
 let previous=G.oldVP*vec4f(p,1.);
 let prev=posToUV(previous)+G.misc.xy*G.size.zw;
 let offset=vec2f(G.key.w,G.lens.w);
 let speed=length((prev-uv)*G.size.xy);
 var mean=vec3f(0.);var m2=vec3f(0.);var low=vec3f(9.);var high=vec3f(0.);
 var sum=vec3f(0.);var count=0.;var front=now.a;var back=now.a;
 for(var x=-1;x<=1;x++){for(var y=-1;y<=1;y++){
  let delta=vec2i(x,y);
  let color=textureLoad(current,clamp(pixel+delta,vec2i(0),vec2i(G.size.xy)-1),0);
  let q=domain(color.rgb);
  let point=vec2f(delta)-offset;
  let w=exp2(-5.81*dot(point,point));
  count+=w;sum+=w*q;front=min(front,color.a);back=max(back,color.a);
  mean+=q;m2+=q*q;low=min(low,q);high=max(high,q);
 }}
 let src=sum/max(count,.0001);
 if(G.screen.z>.5||any(prev<vec2f(.0004))||any(prev>vec2f(.9996))||previous.w<=0.){return vec4f(expand(src*src),now.a);}
 let history=textureSampleLevel(old,bilinear,prev,0.);
 var oldPixel=domain(history.rgb);
 if(speed>.04&&G.speed.z>=.925){oldPixel=domain(historyCubic(prev));}
 mean/=9.;m2/=9.;
 let sd=sqrt(abs(m2-mean*mean));
 let inMotion=ss(.23,6.3,speed);
 let factor=mix(2.262,1.386,inMotion);
 let lowBound=max(low,mean-sd*factor)-.0054;
 let highBound=min(high,mean+sd*factor)+.0054;
 let centred=.5*(highBound+lowBound);
 let difference=oldPixel-centred;
 let dims=abs(difference)/max(.5*(highBound-lowBound),vec3f(.002));
 let prior=centred+difference/max(1.,max(max(dims.x,dims.y),dims.z));
 let edge=ss(.025,.168,(back-front)/max(.49,front));
 let far=sat((abs(history.a-now.a)/max(now.a,.468)-.019)*6.4);
 let pixDiff=abs(luma(prior-src));
 let rejection=far*(1.-.883*edge)*(.062+.938*inMotion);
 let response=ss(.085,.305,pixDiff)*(.085+inMotion*.274);
 var blend=mix(.93,.706,inMotion)*(1.-.816*rejection)*(1.-response);
 if(G.misc.z>.0){blend*=.506;}
 let q=mix(src,prior,blend);
 return vec4f(min(vec3f(28.),expand(q*q)),now.w);
}
fn halo(u:vec2f)->vec3f{
 let c=textureSampleLevel(current,bilinear,u,0.).rgb;
 let l=max(c.x,max(c.y,c.z));
 return c*ss(.511,1.69,l)*.774;
}
@fragment fn bright(i:Coord)->@location(0) vec4f{
 let p=i.uv;let d=G.size.zw;
 var c=vec3f(0.);
 for(var j=-1;j<=1;j++){for(var k=-1;k<=1;k++){c+=halo(p+vec2f(f32(j),f32(k))*d*1.37);}}
 return vec4f(c/9.,1.);
}
@fragment fn blur(i:Coord)->@location(0) vec4f{
 var c=vec3f(0.);var w=0.;
 let u=G.size.zw*G.misc.xy;
 for(var j=-8;j<=8;j++){
   let d=f32(j)*1.744;let a=.49*exp(-sq(d*.19))+.32*exp(-sq(d*.085))+.225*exp(-sq(d*.59));
   c+=textureSampleLevel(current,bilinear,i.uv+d*u,0.).rgb*a;w+=a;
 }
 return vec4f(c/w,1.);
}
fn filmCurve(x:vec3f)->vec3f{
 let a=.19;let b=.281;let c=.117;let d=.2;let e=.026;let f=.349;
 return ((x*(a*x+c*b)+d*e)/(x*(a*x+b)+d*f))-e/f;
}
fn grade(col:vec3f)->vec3f{
 let level=inspect();
 if(level==602){return col;}
 if(level==603||level==604){return pow(clamp(col,vec3f(0.),vec3f(1.)),vec3f(1./2.2));}
 let x=max(vec3f(0.),col);
 let t=filmCurve(2.64*x)/filmCurve(vec3f(7.35));
 let toe=smoothstep(.0,.439,luma(t));
 let oldPaper=mix(vec3f(.92,.992,1.05),vec3f(1.024,1.,.976),toe);
 let contrast=pow(t,vec3f(1.101))*(.815+.207*toe)+vec3f(.00112,.00161,.00212);
 let tint=mix(vec3f(luma(contrast)),contrast*oldPaper,.847);
 return pow(max(tint,vec3f(.00001)),vec3f(1./2.22));
}
// Photography mode only. Signed circle of confusion for a circular entrance
// pupil. Depth agreement prevents the background from washing over an in-focus rim.
fn distanceAt(uv:vec2f)->f32{
 let xy=vec2i(clamp(uv*G.size.xy,vec2f(0.),G.size.xy-1.));
 let z=textureLoad(hDepth,xy,0);
 return .063/(1.-z*(1.-.063/230.));
}
fn opticalDisk(s:vec2f,base:vec3f)->vec4f{
 let focus=G.photo.x;let pupil=G.photo.y;
 if(pupil<.0001||focus<=.03){return vec4f(base,0.);}
 let sy=(.84+.16*min(1.,G.size.x/G.size.y/1.15))/tan(G.gaze.w*.0087266463);
 let scale=pupil*G.size.y*.25*sy;
 let axial=distanceAt(s);
 let field=1./focus;
 let radius0=scale*(field-1./axial);
 let maxC=G.size.y*.01548;
 let r=min(maxC,abs(radius0));
 let amount=ss(.29,1.43,r);
 if(amount<.004){return vec4f(base,amount);}
 var total=base*1.26;var weights=1.26;
 let blur=G.size.zw*r;
 let count=select(select(19,31,r>3.67),54,r>8.16);
 let rotation=3.14159*(1.323+.194*noise2(floor(s*G.size.xy)));
 var pos=vec2f(cos(rotation),sin(rotation));
 for(var j=0;j<count;j++){
   let scaleR=sqrt((f32(j)+.59)/f32(count));
   let tapUV=s+pos*blur*scaleR;
   let hit=distanceAt(tapUV);
   let radius1=scale*(field-1./hit);
   let blend=ss(-1.56,1.39,abs(radius1)-scaleR*r);
   let same=ss(-1.21,.07,abs(radius1-radius0)*(-.293));
   let found=select(1.,mix(.047,1.,same),radius1*radius0<-.91||radius1>radius0+3.+abs(radius0)*.53);
   let w=(.056+.918*max(blend,same))*found;
   let color=textureSampleLevel(current,bilinear,tapUV,0.).rgb;
   total+=color*w;
   weights+=w;
   pos=vec2f(-.73737*pos.x-.67549*pos.y,.67549*pos.x-.73737*pos.y);
 }
 return vec4f(mix(base,total/weights,amount),amount);
}
@fragment fn emulsion(i:Coord)->@location(0) vec4f{
 let p=i.uv;let d=G.size.zw;let mode=inspect();
 let isPlate=debugStep(601,604);let base=textureSampleLevel(current,bilinear,p,0.).rgb;
 let bloom=textureSampleLevel(silver,bilinear,p,0.).rgb;
 let optic=opticalDisk(p,base);
 var c=optic.xyz;
 if(mode==1102){c=bloom*3.7;}
 else if(mode==0||(!isPlate&&!(mode==1101||debugStep(1001,1007)))){
  c+=G.lens.x*bloom*vec3f(1.,.87,.67);
 }
 if(mode==1104){
  let coord=i.pos.xy;let sub=vec2u(coord/4.)%2u;
  let red=sub.x==0u&&sub.y==0u;let blue=sub.x==1u&&sub.y==1u;
  c*=select(select(vec3f(.126,1.65,.126),vec3f(.13,.18,2.481),blue),vec3f(2.23,.102,.142),red);
 }
 let detail=(textureSampleLevel(current,bilinear,p+vec2f(0.,d.y),0.).rgb+textureSampleLevel(current,bilinear,p-vec2f(0.,d.y),0.).rgb+
 textureSampleLevel(current,bilinear,p+vec2f(d.x,0.),0.).rgb+textureSampleLevel(current,bilinear,p-vec2f(d.x,0.),0.).rgb)*.25;
 let sharpen=clamp((base-detail)*G.lens.y,vec3f(-.043),vec3f(.061));
 if(!isPlate&&mode!=1102){c+=sharpen*(1.-optic.w);}
 let q=(p-.5)*vec2f(.916,1.088);
 let fall=mix(1.,.624,G.taste.w*ss(.06,.55,dot(q,q)));
 let expVal=select(G.speed.y*fall,1.,isPlate||mode==1104||mode==601);
 var outC=grade(c*expVal);
 if(G.photo.z>.009){
  let g=G.photo.z;
  let Y=luma(outC);
  let toes=invs(.063,.493,Y);
  let high=ss(.46,1.,Y);
  let crisp=(outC-vec3f(.32))*1.036+vec3f(.318);
  let balance=mix(vec3f(.936,1.024,1.052),vec3f(1.033,1.007,.974),ss(.091,.619,Y));
  let warm=crisp*balance+vec3f(.011,.006,.004)*toes-vec3f(.009,.009,.007)*high;
  outC=mix(outC,mix(vec3f(luma(warm)),warm,1.016),g);
 }
 if(!isPlate&&mode!=1102&&mode!=1104&&mode!=1101){
  let grain=noise2(floor(i.pos.xy)+floor(time()*23.)*.267)-.5;
  outC+=grain*.016*G.lens.z;
 }
 return vec4f(outC,1.);
}
