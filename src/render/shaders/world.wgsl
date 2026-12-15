// All street elements share metric space. The packed attributes describe geometry, not projected views.
struct Material {info:vec4f,base:vec4f,ink:vec4f,attr:vec4f}
@group(0) @binding(1) var<storage,read> stock:array<Material>;
@group(0) @binding(2) var tiles:texture_2d_array<f32>;
@group(0) @binding(3) var repeatSam:sampler;
@group(0) @binding(4) var rough:texture_2d_array<f32>;
@group(0) @binding(5) var letters:texture_2d_array<f32>;
@group(0) @binding(6) var edgeSam:sampler;
@group(0) @binding(7) var<storage,read> shadowsXZ:array<vec4f>;
@group(0) @binding(8) var<storage,read> mechanisms:array<vec4f>;
// Two signs use a single texture layer. Keep derivatives in the local sign UV.
fn readInk(st:vec2f,entry:i32)->vec4f{
 let local=clamp(st,vec2f(.0012,.009),vec2f(.9988,.991));
 return textureSample(letters,edgeSam,vec2f(local.x,(local.y+f32(entry&1))*.5),entry>>1);
}
fn groundContact(p:vec3f)->f32{
 let dressed=select(1.,ss(.617,.857,G.misc.z),G.table.x>1.5 && G.misc.z>0.);
 if(dressed<.001){return 1.;}
 let loc=vec2u(clamp(floor(p.xz/2.25+vec2f(48.,60.)),vec2f(0.),vec2f(143.,214.)));
 let pos=(loc.y*144u+loc.x)*4u;
 var strength=1.;
 for(var j=0u;j<16u;j++){
  let n=u32(shadowsXZ[pos+(j>>2u)][j&3u]);if(n==0u){break;}
  if(inspect()>0&&inspect()<600&&f32(inspect())<shadowsXZ[n+2u].x){continue;}
  let c=shadowsXZ[n];if(abs(p.y-c.y)>.093){continue;}
  let o=shadowsXZ[n+1u];let d=p.xz-c.xz;
  let q=vec2f(d.x*o.w-d.y*o.z,d.y*o.w+d.x*o.z)*o.xy;
  let k=sat(1.-dot(q,q));
  strength*=1.-k*k*c.w;
 }
 return mix(1.,max(.068,strength),dressed);
}
// ASSEMBLY
// MECHANISMS
struct Vertex{
 @builtin(vertex_index) vertex:u32,
 @builtin(instance_index) base:u32,
 @location(0) position:vec3f,
 @location(1) normal:vec4f,
 @location(2) uv:vec2f,
 @location(3) color:vec4f,
 @location(4) ids:u32,
 @location(5) radiance:vec4f
}
struct Vary{
 @builtin(position) coord:vec4f,
 @location(0) p:vec3f,
 @location(1) normal:vec3f,
 @location(2) uv:vec2f,
 @location(3) tint:vec3f,
 @location(4) @interpolate(flat) ids:u32,
 @location(5) radiance:vec4f,
 @location(6) secondary:vec2f,
 @location(7) rest:vec3f,
 @location(8) plane:f32,
}
fn sway(v:Vertex)->vec3f {
 var p=v.position;let section=i32(v.ids>>21u);
 let lv=inspect();
 if(section>=100){p=drive(p,section,false);}
 if(section==39){p=wheeling(p,v.normal.xyz,false);}
 if(G.misc.z>0. && G.table.x<1.5){
  p=assemblyPosition(p,section,i32((v.ids>>10u)&2047u));
 }
 if((section==4||section==5)&&(lv==0||lv>=303)){
  let intensity=select(.648+G.climate.x*.49,1.55,lv==303||lv==304)*G.speed.x;
  let t=time();
  let wind=sin(.77*t+p.x*.117+p.z*.299)*.63+.48*sin(p.y*.312-t*1.297+p.x*.223);
  let wave=sin(p.x*.61+p.z*.883+2.28*t);
  let gust=wind*wave*.78+.48*wind+sin(t*.978+p.z*.117);
  let a=select(.0082,.032,section==4)*ss(.1,5.643,p.y)*intensity;
  p+=vec3f(gust,.28*wave,.52*wind)*a;
  if(section==4){
   p+=a*vec3f(.363*cos(5.2*t+v.uv.y*4.+p.x*5.),.51*sin(3.2*t+v.uv.x*5.917+p.z*3.),.133*wind);
  }
 }
 return p;
}
fn invisible(id:u32)->bool{
 let level=inspect();let a=i32((id>>10u)&2047u);
 if((id>>21u)==39u&&(G.sun.w<.109||(G.misc.z>0.&&G.misc.z<.824))){return true;}
 if(G.misc.z>0. && G.table.x<1.5){
  let sec=i32(id>>21u);
  if(sec==1||sec==19){return G.misc.z<.128;}
  if(roofSection(sec)){
    let tier=select(f32(sec-35),0.,sec==38);
    return G.misc.z<.276+.102*tier;
  }
  if(sec==2){return G.misc.z<.032;}
  if(a>101 && !pavilionPart(sec) && G.misc.z<.278 && G.table.x<.5){return true;}
 }
 if(G.screen.w>.5&&((id>>21u)==8u||(id>>21u)==9u)){return true;}
 return level>0&&level<600&&a>level;
}
@vertex fn street(v:Vertex)->Vary{
 let piece=mount(sway(v),v.vertex+v.base);
 let p=piece.xyz;
 var clip=G.vp*vec4f(p,1.);
 if(piece.w< -9999. || invisible(v.ids)){clip=vec4f(0.,0.,-1.,1.);}
 var N=v.normal.xyz;
 if((v.ids>>21u)==39u){N=wheeling(v.position,N,true);}
 if((v.ids>>21u)>=100u){N=drive(N,i32(v.ids>>21u),true);}
 return Vary(clip,p,N,vec2f(v.uv.x,1.-v.uv.y),v.color.rgb*v.color.rgb*1.031,v.ids,v.radiance,vec2f(v.normal.w,v.color.w),v.position,piece.w);
}
struct Cast{
 @builtin(position) pos:vec4f, @location(0) uv:vec2f, @location(1) @interpolate(flat) ids:u32, @location(2) world:vec3f, @location(3) plane:f32
}
@vertex fn blocker(v:Vertex)->Cast{
 let piece=mount(sway(v),v.vertex+v.base);
 let displaced=piece.xyz;
 var clip=G.sunVP*vec4f(displaced,1.);
 if(piece.w< -9999. || invisible(v.ids)){clip=vec4f(0.,0.,-1.,1.);}
 return Cast(clip,vec2f(v.uv.x,1.-v.uv.y),v.ids,displaced,piece.w);
}
@fragment fn shadow(i:Cast){
 if(i.plane<0.){discard;}
 if(G.misc.z>0. && G.table.x<1.5 && assemblyClipped(i.world,i.ids)){discard;}
 if((i.ids>>21u)==4u){
  let m=stock[i.ids&1023u];
  let q=textureSampleLevel(tiles,repeatSam,i.uv,i32(m.info.y),2.6);
  if(q.a<.245){discard;}
 }
}
struct Surface {
 @location(0) color: vec4f,
 @location(1) normal: vec4f,
 @location(2) light: vec4f,
 @location(3) gloss: vec4f
}
fn tri(p:vec3f,n:vec3f)->vec2f{
 let b=abs(n);if(b.y>=b.x&&b.y>b.z){return vec2f(p.x,p.z);}
 if(b.x>b.z){return vec2f(p.z,-p.y);}
 return vec2f(p.x,-p.y);
}
fn tile(u:vec2f,idx:i32)->vec4f{return textureSample(tiles,repeatSam,u,idx);}
fn scratches(u:vec2f,idx:i32)->vec3f{return textureSample(rough,repeatSam,u,idx).xyz*2.-1.;}
fn perturb(n:vec3f,p:vec3f,uv:vec2f,nm:vec3f,k:f32)->vec3f{
 let U=dpdx(uv);let V=dpdy(uv);let a=cross(dpdy(p),n);let b=cross(n,dpdx(p));
 let tangent=a*U.x+b*V.x;let bitangent=a*U.y+b*V.y;
 let scale=inverseSqrt(max(1.e-13,max(dot(tangent,tangent),dot(bitangent,bitangent))));
 return normalU(n+(tangent*nm.x-bitangent*nm.y)*k*scale);
}
fn droplets(uv:vec2f,time:f32)->vec2f{
 let p=uv*vec2f(1.754);
 var m=vec2f(0.);
 for(var x=-1;x<=1;x++){for(var y=-1;y<=1;y++){
  let cell=floor(p)+vec2f(f32(x),f32(y));
  let tick=time*(.91+.261*noise2(cell*2.))+noise2(cell)*8.;
  let lifetime=fract(tick);let s=cell+floor(tick)*.3127;
  let diff=fract(p)-vec2f(f32(x),f32(y))-vec2f(noise2(s),noise2(s+49.));
  let d=length(diff);let radius=.55*sqrt(lifetime);
  let front=d-radius;
  let a=(1.-lifetime)*exp(-abs(front)*17.)*sin(front*121.)*ss(0.,.118,lifetime);
  m+=a*diff/(d+.01);
 }}
 return m;
}
// Continuous noise in the rest coordinates of a curved object. Projecting
// chopped greens onto just one plane creates streaks down the pleats.
fn crumb(p:vec3f)->f32{
 let b=floor(p.y);let h=fract(p.y);let blend=h*h*(3.-2.*h);
 let offset=vec2f(11.74,-17.372);
 return mix(value2(p.xz+offset*b),value2(p.xz+offset*(b+1.)),blend);
}
fn padEdges(p:vec2f)->f32{
 let u=abs(fract(p)-.5);
 return max(u.x,u.y)*2.;
}
@fragment fn walls(i:Vary)->Surface{
 let m=stock[i.ids&1023u];let kind=i32(m.info.x);let layer=i32(m.info.y);
 let part=i32(i.ids>>21u);
 let test=inspect();
 let p=i.p;
 if(i.plane<0.){discard;}
 if(G.misc.z>0. && G.table.x<1.5 && assemblyClipped(i.p,i.ids)){discard;}
 if(G.screen.y>.5&&G.screen.y<1.5&&(p.y<.068||kind==2||kind==3)){discard;}
 if(G.screen.y>1.5&&(dot(p,G.mirrorClip.xyz)+G.mirrorClip.w<.005||kind==74||kind==118)){discard;}
 var n=normalU(i.normal);let eye=G.eye.xyz-p;
 if(dot(n,eye)<0.){n=-n;}
 let uv=i.uv;
 let rect=tri(p,n);let site=rect+vec2f(p.y*.004,.029);
 let nw=G.climate.y;
 let fwet=select(nw,select(0.,.92,test>=806),debugStep(801,808));
 var a=i.tint;var roughness=m.base.w;var metal=m.ink.w;
 var emit=vec3f(0.);var water=0.;var diffuse=i.radiance;
 let crown=part==4;let dist=length(eye);
 // SURFACE_CHAIN
 // DETAIL_SURFACES
 if(i.secondary.x>.001&&kind!=24&&kind!=74&&kind!=118){
    let tr=vec3f(i.radiance.z,i.secondary.xy);
    let backlight=tr*tr*.684;
    let diffuseSource=G.sky.rgb*.971+G.key.rgb*G.sun.w*.241;
    let exchange=a*backlight*diffuseSource*(.521+.517*diffuse.x)*(1.-.771*metal);
    emit+=exchange;
    diffuse.z=.199*diffuse.y+.316*diffuse.x;
   }
   if((test>0&&test<105)||test==601){a=vec3f(.678,.661,.624);metal=0.;roughness=.81;emit=vec3f(0.);water=0.;}
 let alpha=select(.0,1.,crown);
 return Surface(vec4f(clamp(a,vec3f(.0007),vec3f(1.)),metal),vec4f(n*.5+.5,roughness),vec4f(diffuse.xyz,diffuse.w),vec4f(sqrt(max(emit,vec3f(0.))*.05),max(0.,water)));
}
