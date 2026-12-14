struct Coord { @builtin(position) pos:vec4f,@location(0) uv:vec2f }
@vertex fn full(@builtin(vertex_index) j:u32)->Coord{
 let tri=array(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
 return Coord(vec4f(tri[j],0.,1.),tri[j]*vec2f(.5,-.5)+.5);
}
// UNIFORM
struct Params{
 vp:mat4x4f, inv:mat4x4f, sunVP:mat4x4f, oldVP:mat4x4f,
 eye:vec4f, size:vec4f, sun:vec4f, key:vec4f, sky:vec4f, haze:vec4f,
 climate:vec4f, screen:vec4f, speed:vec4f, refine:vec4f, lens:vec4f,
 gaze:vec4f,anchor:vec4f, misc:vec4f, action:vec4f,tales:vec4f,photo:vec4f, shutter:vec4f
}
@group(0) @binding(0) var<uniform> G:Params;
const pi=3.14159265;
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn ss(a:f32,b:f32,x:f32)->f32{return smoothstep(a,b,x);}
fn invs(a:f32,b:f32,x:f32)->f32{return 1.-smoothstep(a,b,x);}
fn luma(x:vec3f)->f32{return dot(x,vec3f(.2126,.7152,.0722));}
fn sq(x:f32)->f32{return x*x;}
fn pow5(x:f32)->f32{let a=x*x;return a*a*x;}
fn noise2(p:vec2f)->f32{
 var q=fract(p.xyx*vec3f(.1031,.103,.0973));q=q+dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
fn value2(u:vec2f)->f32{
 let p=floor(u);let f=fract(u);let a=f*f*(3.-2.*f);
 return mix(mix(noise2(p),noise2(p+vec2f(1.,0.)),a.x),mix(noise2(p+vec2f(0.,1.)),noise2(p+vec2f(1.)),a.x),a.y);
}
fn uvToPos(st:vec2f,z:f32)->vec3f{
 let p=G.inv*vec4f(st*vec2f(2.,-2.)+vec2f(-1.,1.),z,1.);
 return p.xyz/p.w;
}
fn posToUV(p:vec4f)->vec2f{return p.xy*vec2f(.5,-.5)/p.w+.5;}
fn inspect()->i32{return i32(G.screen.x+.1);}
fn debugStep(lo:i32,hi:i32)->bool{return inspect()>=lo && inspect()<=hi;}
fn time()->f32{return G.eye.w;}
fn fresnel(f:f32,a:f32)->f32{return f+(1.-f)*pow5(1.-a);}
fn normalU(v:vec3f)->vec3f{return v*inverseSqrt(max(dot(v,v),.00000001));}





fn polarFace(d:vec3f)->vec3f{
 let axis=abs(d);
 if(axis.x>=axis.y&&axis.x>=axis.z){
  return vec3f(d.zy/max(axis.x,.0001)*.5+.5,select(1.,0.,d.x>0.));}
 if(axis.y>=axis.z){return vec3f(d.xz/max(axis.y,.0001)*.5+.5,select(3.,2.,d.y>0.));}
 return vec3f(d.xy/max(axis.z,.0001)*.5+.5,select(5.,4.,d.z>0.));
}
const P0=vec3f(-18.359,1.126,.256);
const P1=vec3f(-33.784,1.401,-6.765);
const P2=vec3f(-22.79,1.417,-23.64);
const P3=vec3f(26.851,1.296,269.638);
const P4=vec3f(22.435,1.151,-12.548);
const P5=vec3f(-8.129,1.498,-55.731);
const P6=vec3f(-46.517,1.556,-6.091);
fn province(p:vec3f)->i32{
 if(distance(p.xz,P4.xz)<3.851){return 4;}
 if(distance(p.xz,P5.xz)<3.907){return 5;}
 if(distance(p.xz,P6.xz)<4.185){return 6;}
 if(distance(p.xz,P3.xz)<4.184){return 3;}
 if(distance(p.xz,P0.xz)<3.33){return 0;}
 if(distance(p.xz,P1.xz)<3.33){return 1;}
 if(distance(p.xz,P2.xz)<3.66){return 2;}
 return -1;
}
fn probeDirection(p:vec3f,ray:vec3f,cell:i32)->vec3f{
 let origins=array<vec3f,7>(P0,P1,P2,P3,P4,P5,P6);
 let origin=origins[clamp(cell,0,6)];
 let size=select(vec3f(6.7,12.72,8.81),vec3f(4.1,5.04,4.26),cell==2);
 let plane=select(origin-size,origin+size,ray>vec3f(0.));let y=select(.031,plane.y,ray.y>0.);
 let hit=(vec3f(plane.x,y,plane.z)-p)/select(vec3f(.0001),ray,abs(ray)>vec3f(.0001));
 let dist=min(min(hit.x,hit.z),hit.y);
 return normalU((p-origin)+ray*max(.3,dist));
}
