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
 return max(.068,strength);
}
fn drive(p:vec3f,id:i32,norm:bool)->vec3f{
 let k=(id-100)*2;let o=mechanisms[k];let spec=mechanisms[k+1];
 let axis=spec.xyz;let operation=i32(spec.w+.1);
 var theta=o.w*time();
 if(operation==1){theta=G.action.y*o.w;}
 if(operation==2){
  return p+axis*select(o.w*G.action.x,0.,norm);
 }
 if(operation==3){theta=G.action.z*o.w;}
 if(operation==4){return p+axis*select(o.w*G.action.w,0.,norm);}
 if(operation==6){theta=G.tales.x*o.w;}
 if(operation==7){theta=(.764*sin(2.177*time()+o.x)+.23*cos(1.419*time()+o.z))*o.w*(.671+.45*G.speed.x);}
  if(operation==5){theta+=.081*sin(time()*.793);}
 if(operation==8||operation==9){
  // A single moving plug anchors the coiled cord to the receiver. Falloff
  // around the other end keeps the jack seated in the payphone housing.
  let left=vec3f(-axis.z,0.,axis.x);let s=sat(G.tales.z);
  let k=smoothstep(0.,.48,s);
  let pickDelta=axis*o.w*s+left*(.316*s*s)+vec3f(0.,.097*k+.061*sin(pi*s),0.);
  if(operation==9){
   let hang=smoothstep(-.81,-.217,p.y-o.y)*smoothstep(-.17,.021,dot(p-o.xyz,axis));
   return p+select(pickDelta*hang,vec3f(0.),norm);
  }
  let q=select(p-o.xyz,p,norm);
  let a=.164*s;let c=cos(a);let h=sin(a);
  let v=q*c+cross(axis,q)*h+axis*dot(axis,q)*(1.-c);
  return select(v+o.xyz+pickDelta,v,norm);
 }
 if(operation>=20&&operation<=23){
    if(norm){return p;}
    let level=G.transit.x;
    let door=select(G.transit.y,G.transit.z,operation==21);
    let translate=select(0.,level*4.36,operation>=22);
    let slide=select(select(door,0.,operation==22),max(G.transit.y,G.transit.z),operation==23);
    return p+vec3f(0.,translate,0.)+axis*o.w*slide;
 }
 if(operation>=35&&operation<=38){
   let side=axis;let fore=vec3f(-side.z,0.,side.x);
   let reach=G.bite.y;let noodles=G.bite.x;
   let pinch=G.bite.z;let dunk=G.bite.w;
   let intoSauce=side*(.1615*dunk)+fore*(.1127*dunk)+vec3f(0.,.128*pinch-.025*dunk,0.);
   let lift=side*(.028*noodles)+fore*(.027*noodles)+vec3f(0.,.125*noodles,0.);
   if(operation==35){
     if(norm){return p;}
     let v=p-o.xyz;let h=sat(v.y/o.w);let flutter=.0085*sin(h*4.71-time()*8.626)*h*(1.-h);
     let q=o.xyz+vec3f(v.x,v.y*(.072+.928*noodles)-.031*(1.-noodles),v.z);
     return q+(side*(.028*h+flutter)+fore*(.027*h-.48*flutter))*noodles;
   }
   if(operation==37){
     let q=select(p-o.xyz,p,norm);
     let a=.569*pinch+.54*dunk;
     let v=q*cos(a)+cross(side,q)*sin(a)+side*dot(side,q)*(1.-cos(a));
     return select(v+o.xyz+intoSauce,v,norm);
   }
   if(norm){return p;}
   let away=1.-reach;
   let fold=sat(dot(p-o.xyz,side)/.194);
   let opening=fore*o.w*(.025*away*(1.-fold));
   let slide=side*.512+fore*.23+vec3f(0.,.209,0.);
   // Park the eating pair completely outside the visible room when not in use.
   if(reach<.0003){return p-vec3f(0.,8.,0.);}
   return p+away*slide+opening+select(intoSauce,lift,operation==36);
 }
 if(operation==30){return p+axis*select(o.w*G.meal.z,0.,norm);}
 if(operation==31){
  if(norm){return p;}
  let s=fract(time()*3.54+o.w*.307+(p.x-o.x)*5.198+(p.z-o.z)*7.71);
  let d=G.meal.z;
  let wet=G.meal.w;
  return p+axis*(.266*d)+vec3f(0.,-.267*d*s*s-.49*(1.-wet),0.);
 }
 if(operation==32){
  let z=sat(G.meal.x);let arc=4.*z*(1.-z);let angle=pi*z;
  let q=select(p-o.xyz,p,norm);
  let v=q*cos(angle)+cross(axis,q)*sin(angle)+axis*dot(axis,q)*(1.-cos(angle));
  return select(v+o.xyz+vec3f(.012*arc,.181*arc,.013*arc),v,norm);
 }
 if(operation==33){
  let a=sat(G.meal.x);
  theta=-(.28*sin(pi*sat(a*1.9))-.027*sin(pi*sat(a*2.-1.)));
 }
 if(operation==34){
  if(norm){return p;}
  let h=sin(time()*12.273+o.w*1.77+(p.x-o.x)*48.+(p.z-o.z)*44.);
  return p+vec3f(0.,.0039*h-.0017,0.);
 }
 if(operation==25){theta=G.table.w;}
 if(operation==26){theta=-G.table.w*o.w;}
 if(operation==24){return p+axis*select(G.table.z*o.w,0.,norm);}
 if(operation==12){theta=sin(time()*3.874)*o.w;}
 if(operation==10){theta=G.tales.w*sin(G.action.z)*o.w;}
 if(operation==11){return p+axis*select(o.w*G.tales.w*(.5-.5*cos(2.333333*G.action.z)),0.,norm);}
 let q=select(p-o.xyz,p,norm);let s=sin(theta);let c=cos(theta);
 let v=q*c+cross(axis,q)*s+axis*dot(axis,q)*(1.-c);
 return select(v+o.xyz,v,norm);
}
struct Vertex{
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
}
fn sway(v:Vertex)->vec3f {
 var p=v.position;let section=i32(v.ids>>21u);
 let lv=inspect();
 if(section>=100){p=drive(p,section,false);}
 if(G.misc.z>0.){
  let layer=i32((v.ids>>10u)&2047u);
  let masonry=select(.067,.138,layer==103||layer==104||layer==105);
  let delay=select(select(select(masonry,.36,layer>105),.546,layer>=301),.642,layer>=401);
  let axial=ss(4.,47.,length(p.xz*vec2f(.987,1.107)));
  let a=ss(delay+.175*axial,delay+.175*axial+select(.284,.132,layer>300),G.misc.z);
  if(layer>101){p.y=p.y*a-.32*(1.-a);}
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
 if(G.screen.w>.5&&((id>>21u)==8u||(id>>21u)==9u)){return true;}
 return level>0&&level<600&&a>level;
}
@vertex fn street(v:Vertex)->Vary{
 let p=sway(v);
 var clip=G.vp*vec4f(p,1.);
 if(invisible(v.ids)){clip=vec4f(0.,0.,-1.,1.);}
 var N=v.normal.xyz;
 if((v.ids>>21u)>=100u){N=drive(N,i32(v.ids>>21u),true);}
 return Vary(clip,p,N,vec2f(v.uv.x,1.-v.uv.y),v.color.rgb*v.color.rgb*1.031,v.ids,v.radiance,vec2f(v.normal.w,v.color.w));
}
struct Cast{
 @builtin(position) pos:vec4f, @location(0) uv:vec2f, @location(1) @interpolate(flat) ids:u32
}
@vertex fn blocker(v:Vertex)->Cast{
 var clip=G.sunVP*vec4f(sway(v),1.);
 if(invisible(v.ids)){clip=vec4f(0.,0.,-1.,1.);}
 return Cast(clip,vec2f(v.uv.x,1.-v.uv.y),v.ids);
}
@fragment fn shadow(i:Cast){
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
fn padEdges(p:vec2f)->f32{
 let u=abs(fract(p)-.5);
 return max(u.x,u.y)*2.;
}
@fragment fn walls(i:Vary)->Surface{
 let m=stock[i.ids&1023u];let kind=i32(m.info.x);let layer=i32(m.info.y);
 let part=i32(i.ids>>21u);
 let test=inspect();
 let p=i.p;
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
 if(kind==1||kind==2||kind==3){
  let project=p.xz;
  var base=select(uv,project*.305,kind==1);if(kind==2){base=project*.234;}
  let tex=tile(base,layer).rgb;
  let micro=scratches(base,layer);let stone=kind==3;
  let index=select(8,6,stone);
  let coarse=tile(project*.11+vec2f(.23,.44),4).r;
  let stains=tile(project*.217,5).g;
  let grit=scratches(project*.772,1);
  let dry=select(vec3f(.225,.218,.20),vec3f(.437,.408,.345),stone||kind==2);
  a=tex*i.tint*select(vec3f(1.088,1.28,1.51),vec3f(1.95,1.842,1.676),kind==2);
  var d=vec3f(.0,.0,1.);roughness=.87;
  var pool=0.;var patching=0.;
  if(kind==1){
   let breakup=tile(project*.333+vec2f(.127,-.147),1).rgb;
   let chip=tile(project*.218,8).rgb;
   let width=value2(project*.382+1.8)*.55+value2(project*.76)*.27+value2(project*2.73)*.18;
   let wheel=abs(length(project)-15.144);
   let courses=ss(.0,.07,abs(sin((wheel-.776)*3.54)));
   let path=invs(.072,.384,abs(wheel-.822));
   let route1=invs(.032,.603,abs(abs(p.y*.35+p.z+13.864)-.812))*ss(16.,29.,-p.x);
   let cracks=abs(tile(project*.16+vec2f(.17,.78),5).r);
   let veins=1.-ss(.075,.131,cracks+.181*stains);
   patching=ss(.651,.674,width+.065*grit.x);
   let circleRoad=abs(length(project)-12.729);
   let gutter=invs(0.,.44,circleRoad);
   a=mix(a,breakup*vec3f(.891,1.064,1.446),.474);
   a*=.712+.9*stains;
   if(test==0||test>=803||test<800){a*=1.-.51*veins;d=micro*.88+grit*.317;}
   if(test==0||test>=804||test<800){
    a=mix(a,mix(.68*a,.682*chip,.37),patching);
    a*=1.-.382*invs(.0,.027,abs(width-.666));
   }
   if(test==0||test>=805||test<800){a*=1.-.169*path-.121*route1-.201*gutter;}
   let trough=clamp(.5*(.51-width)*2.4+.192*stains+.066*patching+.113*gutter+.094*(path+route1)+.34*value2(project*.239)+grit.x*.048-.37*p.y,0.,1.);
   pool=ss(.965-fwet*.709,1.03-fwet*.709,trough);
   // Wheelpaths, fine repair joins and dirty water caught at the low edge.
    let silt=value2(project*1.74+3.)*.42+value2(project*7.24+3.)*.24+.214*grit.y;
    let chaff=ss(.431,.565,silt);
    let curb=ss(.313,.617,silt+.292*gutter+.137*path);
    let repair=tile(project*.215+vec2f(.831,.457),5).r;
    let scar=invs(.072,.176,repair+.031*silt);
    let stain=ss(.51,.763,value2(project*.917)+silt*.191)*ss(.247,.571,silt);
    a=mix(a,a*vec3f(.445,.389,.363),.787*chaff+.074*path);
    a=mix(a,vec3f(.041,.033,.021)*(.531+1.326*coarse),curb*.667);
    a*=1.-.427*scar-.18*stain;
    let meniscus=4.*pool*(1.-pool);
    a*=1.-.129*meniscus;
    pool=sat(pool*(1.-.148*chaff)+.186*meniscus);
    if(debugStep(801,806)){pool=0.;}
   if(test==801){a=dry;}
   if(test==802){a=tex;}
  }else{
   d=micro*.824+grit*.13;
   if(stone){a=mix(a*.9,tex*vec3f(1.371,1.262,1.088),.49);}
   if(kind==2){
    let borders=padEdges(project/.718);
    a*=.74+.54*coarse;
    a*=1.-.431*ss(.976,.996,borders);
    pool=.43*ss(.651,.828,value2(p.xz*.729)+.096*stains)*fwet;
   }
  }
  let moisture=fwet*select(.79,.32,stone)*(.61+.386*value2(p.xz*.527));
  a*=1.-.44*moisture-.173*pool;
  water=sat(moisture*.521+pool*.665);
  if((test==902||test==903||test==0||test>903)&&G.climate.x>.021&&water>.366&&dist<38.){
   let drop=G.climate.x*invs(26.,38.,dist)*water;
   d=vec3f(d.xy*(1.-pool*.962)+.131*drop*droplets(project,time()),1.);
  }else{d=vec3f(d.xy*(1.-pool*.945),1.);}
  if(test==807){water=-water;}
  roughness=mix(.856,.071,smoothstep(.03,.854,abs(water)));
  n=normalU(n+vec3f(d.x,0.,-d.y)*select(.58,.405,stone));
  let shadow=groundContact(p);a*=shadow;
  diffuse.x*=.46+.54*shadow;water*=.42+.58*shadow;
  roughness=mix(.944,roughness,.46+.54*shadow);
 }else if(kind==15){
  let entry=i32(m.info.z);let typ=i32(m.info.w);
  let st=select(uv,vec2f(1.-uv.y,uv.x),m.attr.y>.5);
  let ink=readInk(st,entry).r;
  if(typ==13&&ink<.457){discard;}
  let chips=tile(site*.531,5).r;let tooth=tile(site*1.896,1).b;
  let craze=tile(site*.386+vec2f(.51,.97),4).rgb;
  let chalk=tile(site*.186,3).g;
  let bevel=max(abs(uv.x-.5)*2.,abs(uv.y-.5)*2.);
  let ox=ss(.25,.62,.492-chips+.096*tooth+.183*ss(.889,1.,bevel)+.087*chalk);
  let soot=tile(vec2f(site.x*.863,site.y*.167),5).r;
  let s=select(705,test,debugStep(701,705));
  let bg=m.base.xyz;let pigment=m.ink.rgb;
  a=bg;
  if(s>=702){a=mix(a,pigment,ink);}
  if(s>=703){a=mix(a,vec3f(.53,.455,.374),clamp(chalk*.21+.092*tooth,0.,.241));}
  if(s>=704){
   a*=.744+.45*craze+.241*soot;
   a*=1.-.238*invs(.0,.172,uv.y)*(.5+soot)-.28*ss(.88,.99,uv.y);
  }
  if(s>=705){
   let rustColor=vec3f(.156,.066,.021)*(.5+2.*tooth);
   let mask=ss(.002,.909,ox)*select(.94,.44,typ==3||typ==10);
   a=mix(a,rustColor,mask);
   a*=.775+1.362*min(.247,tooth);
   n=perturb(n,p,site*.865,scratches(site*.865,5),.177+.24*mask);
  }
  if(typ==12||typ==1){
   let g=vec2f(.0034,.0148);
   let worn=readInk(st+g,entry).r;
   let edgeSh=readInk(st-g,entry).r;
   a*=1.-.662*max(.0,edgeSh-ink);
   a+=.311*m.ink.rgb*max(.0,ink-edgeSh);
   n=normalU(n+vec3f(0.,.73*(worn-edgeSh),0.));
   metal=select(.137,.51,typ==12)*ink;roughness=.62-.287*ink;
  }
  else{metal=.122;roughness=mix(.604,.88,ox);}
  if(typ==11){emit+=a*.859*G.climate.z;}
  if(typ==13){a=m.ink.rgb*(.828+.34*chalk);emit=a*.165;}
 }else if(kind==24){
  let c=tile(uv,layer);
  if(c.a<.262){discard;}
  let grain=sin(p.x*45.23+21.7*p.z)*cos(32.21*p.y+15.2*p.z);
  let through=sat(dot(normalU(-eye),G.sun.xyz));
  a=i.tint*c.rgb*vec3f(1.087,1.186,.929)*(.896+.164*grain+.212*through);
  n=normalU(vec3f(n.x*.376,.758+.115*grain+.388*n.y,n.z*.376));
  roughness=.763+.089*grain;
  metal=1.;
 }else if(kind==17||kind==44){
  a=tile(uv,layer).rgb*i.tint*select(.95,1.236,kind==44);
  roughness=.774;
  if(kind==44){emit=a*(.12+.231*G.climate.z);}
  else{n=perturb(n,p,rect*.31,scratches(rect*.31,4),.267);}
 }else if(kind==45||kind==46){
  let rec=readInk(uv,i32(m.info.z));
  if(rec.a<.282){discard;}
  a=pow(max(rec.rgb,vec3f(.0001)),vec3f(2.2))*i.tint;roughness=.73;
 }else if(kind==4||kind==5||kind==6||kind==7||kind==16||kind==21||kind==26||kind==31){
  let grime=site*vec2f(.361,.171);
  let lime=tile(grime,3).rgb;
  let map=select(4,5,kind==6||kind==16);
  let scaling=select(.246,.482,kind==6);
  let plaster=tile(site*scaling,map).rgb;
  let damp=tile(rect*.695,4).rgb;
  let shade=tile(site*.14,5).rgb;
  let roughLayer=tile(site*.548,8).rgb;
  let runoff=tile(site*vec2f(.71,.09),4).r;
  let edge=invs(.073,.654+.98*damp.b,p.y);
  let line=invs(.002,.187,abs(fract((p.y-.667)/3.675)-.101));
  let dark=ss(.32,.601,.714-.558*plaster.g-.25*damp.r-.285*runoff);
  let mildew=ss(.33,.66,.57*dark+.168*runoff+.18*line);
  let oldness=select(.48,.84,kind==6||kind==16||kind==7);
  var tint=i.tint;
  tint*=mix(vec3f(.663)+.864*lime,vec3f(.276)+plaster*1.655,oldness);
  tint*=.764+.497*shade+.213*runoff;
  tint*=1.-.29*mildew-.29*invs(.02,.057,runoff)-.12*line;
  tint=mix(tint,tint*vec3f(.453,.541,.487),sat(edge*(.804+nw*.251)));
  if(kind==4||kind==21){tint=i.tint*(.43+2.81*roughLayer)*(.721+.48*shade);tint*=1.-edge*.34;}
  a=tint;
  n=perturb(n,p,site*scaling,scratches(site*scaling,map),.784);
   if((kind==16||kind==6||kind==7||kind==5)&&abs(n.y)<.873){
    // The ragged edge of an actual plaster coat. Three length scales break
    // up otherwise linearly repeated albedo. Damp starts at ground level.
    let body=tile(rect*vec2f(.312,.259)+vec2f(.116,.547),4).r;
    let rag=tile(rect*.799+vec2f(.077,.314),5).r;
    let rubble=tile(rect*2.653,3).r;
    let stress=.352*value2(rect*.611+3.339)+.147*value2(rect*3.21+3.)+.096*value2(rect*12.882);
    let fall=invs(.04,1.455,p.y-.346*value2(vec2f(rect.x*2.467,4.1)));
    let streak=invs(.047,.231,runoff)*ss(.16,.601,1.-damp.r);
    let shell=stress+.386*(.318-body)+.364*(.312-rag)+.37*(.281-rubble)+.037*streak+.104*fall;
    let innerStore=(i.ids>>21u)==3u && p.y<8.452 && p.x< -11. && p.z>14.;
    let strength=select(.511,.615,kind==5)+select(0.,.066,innerStore);
    let broken=ss(strength-.005,strength+.007,shell);
    let lip=ss(strength-.025,strength-.008,shell)-broken;
    let cut=broken-ss(strength+.006,strength+.027,shell);
    let mortar=vec3f(.287,.249,.216)*(.41+1.128*rag+1.131*body+.498*rubble);
    let cy=floor(rect.y/.084);
    let brick=vec2f(rect.x/.246+cy*.5,rect.y/.084)+.046*vec2f(rag,body);
    let grid=abs(fract(brick)-.5);
    let joint=ss(.438,.493,grid.x)+ss(.384,.461,grid.y);
    let fired=mix(vec3f(.264,.124,.062),vec3f(.139,.066,.043),noise2(floor(brick)));
    let base=mix(fired*(.574+2.25*rubble),mortar*.778,sat(joint));
    let innermost=ss(strength+.071,strength+.094,shell)*select(.237,.891,kind==16||kind==7);
    a=mix(a,mix(mortar,base,innermost),broken);
    a=a*(1.-.598*cut)+vec3f(.129,.111,.087)*lip;
    a*=mix(vec3f(1.),vec3f(.46,.501,.396),sat(.61*fall+.156*streak+.269*nw*fall));
    n=perturb(n,p,rect*2.38,scratches(rect*2.38,3),broken*.612+lip*.492);
   }
  roughness=.814+.124*damp.r-nw*.226*ss(.412,.9,n.y);
 }else if(kind==8||kind==20||layer==6||kind==30||kind==42){
  let wood=tile(site*.637,6).rgb;
  let varnish=tile(site*.447,7).rgb;
  let wear=tile(site*.348,4).r;
  let mtl=select(6,7,kind==20);
  a=i.tint*(vec3f(.55)+wood*vec3f(1.57,2.45,3.15));
  if(kind==20){
   let edge=tile(site*.799,5).r;
   let erode=(invs(.063,.157,edge)*.79+.434*invs(.023,.149,wear))*(.73+.29*value2(site*4.3));
   let pigment=i.tint*vec3f(.465,.193,.176)*(vec3f(.619)+varnish*vec3f(1.23,2.,1.7));
   a=mix(pigment,vec3f(.282,.214,.145),erode)*(.664+.799*wear);
  }
  if(kind==42){a=i.tint*(.739+.624*wood.r);}
  n=perturb(n,p,site*.516,scratches(site*.516,mtl),.47);
  roughness=.497+.381*wear-nw*.152;
 }else if(kind==11||kind==12||kind==27||kind==39){
  let t=tile(rect*.576,5).rgb;
  let rust=invs(.045,.14,t.r)*select(.496,.244,kind==11);
  a=mix(i.tint*(.689+.816*t),vec3f(.14,.064,.023),rust);
  roughness=.476+.31*rust-.12*nw;metal=.54-.362*rust;
  n=perturb(n,p,site*.614,scratches(site*.614,5),.27);
 }else if(kind==25){
  a=tile(uv,10).rgb*i.tint*1.123;
  roughness=.895;n=perturb(n,p,uv,scratches(uv,10),.81);
 }else if(kind==77||kind==78){
   let reg=tile(site*7.361,3);let stipple=tile(site*3.36,5);
   a=i.tint*(.783+.447*reg.r+.19*stipple.g);
   n=perturb(n,p,site*8.16,scratches(site*6.361,3),select(.113,.31,kind==78));
   roughness=select(.236+.189*stipple.g,.781,kind==78);metal=select(.086,.012,kind==78);
  }else if(kind==76){
   let cloth=tile(site*.961,4);let dust=tile(site*3.852,5).r;
   a=mix(i.tint*(.847+.55*cloth.r),vec3f(.238,.232,.155),invs(.074,.158,dust)*.183);
   roughness=.569+.197*cloth.g;n=perturb(n,p,site*4.,scratches(site*4.,3),.293);
  }else if(kind==66||kind==67||kind==68){
  let scratch=tile(site*1.419,5).r;
  let scuff=tile(site*3.309,4).r;
  let chips=invs(.047,.085,scratch)*(.37+.54*scuff);
  let steer=reflect(normalU(-eye),n);
  let sky=ss(-.16,.272,steer.y);
  let spec=G.sky.rgb*(.147+.906*sky)*(.768+.592*scuff);
  if(kind==66){
    a=mix(i.tint*(.78+.29*scuff),vec3f(.209,.119,.064),chips);
    roughness=.194+.16*scratch+.414*chips;metal=.752-.285*chips;
    emit=spec*(.56-.36*chips)*mix(.133,1.,sat(i.radiance.y*2.3));
  }else if(kind==67){
    a=mix(i.tint*(.757+.525*scuff),vec3f(.247,.143,.082),chips*.701);
    roughness=.287+.192*scratch;metal=.267;
    emit=.087*spec;
  }else{
    let grain=tile(site*6.973,6).r;
    a*=.625+.735*scuff+.241*grain;
    roughness=.418+.339*scratch;metal=.042;
    n=perturb(n,p,site*5.61,scratches(site*5.61,4),.182);
  }
 }else if(kind==75){
  let tc=(p.xz+vec2f(39.542,28.51))*7.473;
  let offset=fract(tc)-.5;
  let rim=padEdges(tc);
  let seam=ss(.94,.981,rim);
  let pat=ss(.746,.772,abs(offset.x)+abs(offset.y));
  let border=ss(2.027,2.211,abs(p.x+39.542));
  let green=mix(vec3f(.079,.191,.136),vec3f(.151,.275,.192),noise2(floor(tc)));
  let mixTile=tile(site*.621,4).r;
  a=mix(i.tint*(.703+.212*noise2(floor(tc))),green,abs(pat-border));
  a*=(.664+.671*mixTile)*(1.-.757*seam);
  n=perturb(n,p,p.xz,vec3f(offset*ss(.858,.997,rim),.93),.339);
  roughness=.217+.153*mixTile+.359*seam;metal=.034;
 }else if(kind==74){
  let grain=tile(site*1.793,4).r;
  let age=ss(.895,1.,max(abs(uv.x-.5),abs(uv.y-.5))*2.);
  a=vec3f(.76,.878,.794)*(.837+.217*grain-.263*age);
  metal=.946;roughness=.008;
 }else if(kind==72){
  let band=fract(uv.y*2.63+uv.x);
  let wiggle=max(.002,fwidth(band)*.417);
  let red=ss(.01-wiggle,.01+wiggle,band)*invs(.234-wiggle,.234+wiggle,band);
  let blue=ss(.499-wiggle,.499+wiggle,band)*invs(.749-wiggle,.749+wiggle,band);
  let casing=tile(site*3.17,4).r;
  let stripe=mix(mix(vec3f(.887,.817,.644),vec3f(.885,.035,.027),red),vec3f(.019,.128,.633),blue);
  let falloff=ss(.0,.063,uv.y)*invs(.941,1.,uv.y);
  let shell=pow(1.-abs(dot(n,normalU(eye))),3.);
  a=stripe*(.719+.341*casing);metal=.047;roughness=.182;
  emit=(stripe*falloff*(.358+.742*G.climate.z)+vec3f(.085)*shell)*(.67+.514*casing);
 }else if(kind==73){
  let grain=tile(site*11.71,6).r;
  let flake=tile(site*2.389,4).r;
  let cap=ss(.169,.307,n.y);
  let crack=invs(.041,.099,flake)*ss(.216,.706,grain);
  a=mix(i.tint*(.745+.238*flake+.291*grain),vec3f(.341,.158,.069),.46*crack);
  roughness=.316+grain*.179+.169*crack-.056*cap;metal=.031;
  n=perturb(n,p,site*9.86,scratches(site*9.86,4),.142);
 }else if(kind==71){
  let paint=tile(uv,layer).rgb;
  let st=(uv-.5)*vec2f(6.,7.);
  let seam=ss(.981,.998,padEdges(st));
  let grain=tile(site*1.247,4).r;
  a=paint*(.951+.149*grain)*(1.-.326*seam);
  emit=.022*a;
  roughness=.298+.097*grain+.177*seam;metal=.041;
  n=perturb(n,p,uv,vec3f((fract(st)-.5)*ss(.944,.991,padEdges(st)),.997),.213);
 }else if(kind==69||kind==70){
  let uvw=vec2f(site.x*3.938,site.y*2.117);
  let scuff=tile(uvw,4).g;
  let stain=tile(uvw*.661,5).r;
  let dust=ss(.019,.70,n.y)*(.52+.448*stain);
  let dirty=invs(.092,.174,scuff)*.416+.268*invs(.084,.128,stain);
  let warm=vec3f(.401,.261,.108);
  a=mix(i.tint*(.774+.474*scuff),warm,dirty*.821);
  a=mix(a,vec3f(.328,.285,.186),.313*dust);
  roughness=select(.39,.258,kind==70)+scuff*.083+dirty*.262+dust*.137;
  metal=select(.043,.22,kind==70);
  n=perturb(n,p,uvw,scratches(uvw,4),.043);
 }else if(kind==64){
  let grain=tile(rect*2.18,5).rgb;
  let marks=tile(rect*1.775,4).r;
  let dark=invs(.047,.147,marks)*(.216+.586*grain.r);
  a=i.tint*(.809+.612*grain)*mix(vec3f(1.),vec3f(.36,.288,.092),dark);
  metal=.419;roughness=.307+.165*grain.r;
  emit=a*(.058+.113*G.climate.z);
 }else if(kind==65){
  let dust=tile(site*1.127,4).rgb;
  let rippled=tile(site*.878,3).r;
  let ro=reflect(normalU(-eye),n);
  let sky=ss(.04,.57,ro.y);
  let weather=G.sky.rgb;
  let dim=weather*(.179+.39*sky+.135*rippled);
  a=i.tint*(.81+.529*dust.r);metal=.182;roughness=.275+.181*dust.g;
  emit=dim*(.128+.297*sky)*(.574+.352*sat(2.*abs(ro.x)));
 }else if(kind==96||kind==97){
   let clean=tile(rect*.781,8).rgb;
   let pock=tile(rect*vec2f(1.113,1.319),4).rgb;
   let wash=tile(site*vec2f(.316,.104),3).r;
   let stain=tile(site*vec2f(.514,.323),5).r;
   let drips=tile(site*vec2f(1.82,.137),4).g;
   let grime=invs(.143,.521,.32*wash+.34*stain+.421*drips+.212*pock.r);
   let line=invs(.147,1.327,p.y)+.276*ss(10.425,10.799,p.y);
   let warm=mix(vec3f(1.031,.985,.976),vec3f(.468,.412,.341),sat(.596*grime+.516*line+.178*pock.r));
   a=i.tint*warm*(.604+.285*pock+.731*clean+.296*wash);
   let amt=select(.914,.585,kind==97);
   let nm=scratches(rect*.781,8)*amt+scratches(rect*.616,4)*(1.-amt);
   n=perturb(n,p,rect*.781,nm,select(.467,.216,kind==97));
   if(kind==96){a*=.639+.572*tile(rect*4.85,3).r;}
   roughness=.689+.231*grime-.243*fwet*sat(n.y);
  }else if(kind>=93&&kind<=95){
   let paint=tile(uv,layer);
   if(kind==95&&(G.tales.y<.47||paint.a<.461)){discard;}
   let fiber=tile(site*vec2f(4.127,2.141),3).g;
   let moisture=tile(site*.776,4).r;
   let fox=tile(site*1.73,5).r;
   let stain=ss(.24,.676,.28*moisture+.336*fox+.414*fiber);
   a=i.tint*paint.rgb*(.888+.323*fiber);
   if(kind==93){
     let rub=invs(.068,.196,fox+.073*moisture);
     a=mix(a,vec3f(.781,.621,.412),.067+.363*rub);
     a*=mix(vec3f(1.,.958,.921),vec3f(.467,.383,.276),stain);
     n=perturb(n,p,site*3.491,scratches(site*3.491,3),.127);roughness=.873;
   }else{
     a*=vec3f(1.,.98,.961)*(1.-.24*stain);
     n=perturb(n,p,site*21.1,scratches(site*21.1,3),.067);roughness=.678;
   }
  }else if(kind==60){
  let speck=tile(rect*1.137,8).rgb;
  let marble=tile(rect*.424,8).rgb;
  let age=tile(site*.326,4).r;
  let moss=tile(site*.87,5).g;
  let run=tile(vec2f(rect.x*.657,rect.y*.129),3).g;
  let tide=ss(.21,.65,age+.37*moss+.133*run);
  let soiled=invs(.061,.683,p.y)*.532+invs(.03,.116,moss)*.181;
  let ground=1.-ss(.267,1.47,p.y);
  let wet=fwet*(.48+.31*max(0.,n.y))*(.18+.82*ss(1.96,4.36,length(p.xz)));
  a=i.tint*(.566+1.36*marble+.979*speck)*(.766+.229*tide+.191*run);
  a*=mix(vec3f(1.),vec3f(.45,.483,.424),sat(.855*soiled+ground*(.183+.69*age)));
  a*=1.-wet*.283;
  let micro=scratches(site*.912,8)*.68+scratches(site*1.854,8)*.332;
  n=perturb(n,p,site*.915,micro,.39);
  roughness=.672+.12*age-.339*wet;metal=.018;
 }else if(kind==61){
  let hue=tile(site*.445,7).rgb;
  let abrasion=tile(site*.973,4).r;
  let crack=tile(site*.807,5).r;
  let washed=tile(vec2f(rect.x*.764,rect.y*.117),3).r;
  let thumb=invs(.06,.25,abs(p.y-2.239))*.081;
  let chalk=ss(.697,.847,.847-1.638*crack-.372*abrasion+thumb);
  a=i.tint*(vec3f(.665)+hue*vec3f(.771,1.88,2.31))*(.69+.44*abrasion+.329*washed);
  a=mix(a,vec3f(.275,.197,.145)*(.637+washed),.637*chalk);
  let condense=fwet*(.96-.537*invs(3.81,4.21,length(p.xz)));
  roughness=.575+.31*abrasion-.171*condense;
  n=perturb(n,p,site*.678,scratches(site*.678,7),.308);
 }else if(kind==62){
  let dust=tile(site*.817,3).rgb;
  a=i.tint*(.618+dust*1.086);
  roughness=.652-.161*fwet;metal=.161;
 }else if(kind==63){
  let q=uv*2.-1.;let r=length(q);
  let angle=atan2(q.y,q.x);
  let edge=ss(.69,.739,r)*invs(.756,.818,r)+ss(.875,.918,r);
  let crest=ss(.194,.276,r)*invs(.357,.521,r)*(.5+.5*cos(7.*angle));
  let relief=crest+edge+invs(.126,.167,r);
  let wear=tile(site*2.48,3).rgb;
  a=i.tint*(.679+.84*wear)*(.713+.337*relief);
  roughness=.41-.174*fwet+.043*edge;metal=.092;
  n=perturb(n,p,uv,vec3f(q*.297*relief,1.),.921);
 }else if(kind==22){
  let fleck=tile(site*.406,3).rgb;a=i.tint*(.57+1.08*fleck)*vec3f(.689,.929,.86);
  n=perturb(n,p,site*.479,scratches(site*.479,7),.128);
  roughness=.358-.14*nw;metal=.106;
 }else if(kind==55||kind==56){
   let grain=tile(rect*.638,4).rgb;
   let q=select(p.x,p.z,abs(n.x)>.625);
   let fold=(.877+.109*cos(34.274*q+.148*sin(p.y*7.6))+.057*cos(82.67*q+.371*p.y));
   let fade=.672+.301*value2(rect*.623);
   a=i.tint*(.16+.16*grain.r)*fold;
   if(kind==55){
    emit=i.tint*fold*(.719+.264*grain.r)*fade*(.038+.69*G.climate.z);
    roughness=.29;metal=.167;
   }else{a*=.6;roughness=.263;metal=.226;}
  }else if(kind==57){
   a=i.tint*(.787+.656*tile(rect*.891,4).r);
   roughness=.359;metal=.044;
  }else if(kind==9||kind==33||kind==40){
  a=i.tint*vec3f(.072,.113,.133);roughness=select(.187,.105,kind==33);metal=.286;
  }else if(kind==32){
   let grime=tile(site*.927,5).r;
   let dust=invs(.269,.623+.155*grime,p.y)*(.161+.47*invs(.108,.318,grime));
   a=mix(a*(.933+.184*grime),vec3f(.223,.168,.116),dust*.573);
   roughness=.297-.071*nw+dust*.322;metal=.149;
   let weathered=invs(.049,.095,grime);
   a=mix(a,vec3f(.289,.232,.16),.246*weathered);
   let windowBounce=ss(.19,.843,p.y)*invs(1.58,1.932,p.y);
   emit=a*(.071+.093*windowBounce)*(G.sky.rgb+.066*G.key.rgb*G.sun.w);
   n=perturb(n,p,site*.921,scratches(site*.921,4),.024+.167*dust);
 }else if(kind==58){
   let p0=(uv-.5);let hot=length(p0*vec2f(1.35,.976));
   let amber=i.tint.g<i.tint.r*.63;
   let lampMask=.207+.793*invs(.06,.592,hot);
   let ridges=sin(uv.x*199.+.53*cos(uv.y*39.3))+.332*cos(uv.y*107.);
   let prism=.891+.139*ridges+.113*cos(hot*62.);
   roughness=.203+.041*ridges;metal=.366;
   n=perturb(n,p,uv,vec3f(.173*ridges,.054*sin(uv.y*84.),.97),.955);
   a=i.tint*prism*(.537+.51*lampMask);
   emit=i.tint*G.climate.z*lampMask*prism*select(.459,.133,amber);
 }else if(kind==59){roughness=.274;metal=.628;}
 else if(kind==51){roughness=.137;metal=.817;}
 else if(kind==50||kind==52){a*=.674+.715*tile(site*3.171,3).g;roughness=.791;}
 else if(kind==10||kind==14||kind==18||kind==23||kind==34||kind==35){
  let light=G.climate.z;
  if(kind==10){
   let flicker=.64+.26*sin(floor(p.x*.431)+floor(p.z*.625)+floor(p.y*.615)*1.551);
   emit=light*vec3f(1.,.408,.099)*flicker*.867;a*=.257;
  }else if(kind==18){emit=vec3f(1.,.899,.667)*(.746+light*4.1);}
  else if(kind==34){emit=i.tint*light*.582;roughness=.183;}
  else if(kind==35){emit=i.tint*max(.026,light)*.851;roughness=.21;}
  else{
   let opal=select(1.,.541+.384*sat(dot(n,normalU(eye)))+.201*n.y,kind==23);
   emit=i.tint*max(0.,light-.055)*select(9.84,2.716,kind==23)*vec3f(1.,.701,.369)*opal;
  }
 }else if(kind==19){
  let cotton=tile(site*1.322,3).r;
  a*=.742+.552*cotton;roughness=.874;
  }else if(kind==41){
   let st=rect*vec2f(6.66,6.66);let ed=padEdges(st);
   let pitch=textureSample(tiles,repeatSam,site*.217,5).rgb;
   let k=value2(floor(st));
   let seam=ss(.948,.994,ed);
   let bend=vec2f(sin((st.x-.5)*pi),sin((st.y-.5)*pi));
   n=perturb(n,p,rect*.01,vec3f((fract(st)-.5)*ss(.835,.988,ed),.97),.61);
   roughness=.206+.224*seam+.066*k;metal=.021;
   a*=mix(vec3f(.79+.202*k),vec3f(.263,.244,.172),seam)*(.66+.64*pitch);
 }else if(kind==47||kind==48||kind==29||kind==13){
   let dirt=tile(site*.833,4).r;
   let scar=tile(site*2.642,5).g;
   a*=(.934+.123*dirt+.027*scar);roughness=.114+.145*scar;metal=select(.047,.407,kind==47);
   n=perturb(n,p,site*1.931,scratches(site*1.931,4),.089);
   }else if(kind==112){
    let delta=p.xz-vec2f(24.474,-1.65);
    let board=vec2f(dot(delta,vec2f(.410,-.912)),dot(delta,vec2f(.912,.41)));
    let rack=floor(board.y/.177+.5);
    let wave=value2(vec2f(board.x*3.16,board.y*7.47+rack*7.991));
    let grain=vec2f(board.x*.824+17.824*rack,board.y*8.482+.093*sin(board.x*9.1+rack)+.157*wave);
    let wood=tile(grain,6).rgb;
    let split=tile(grain*vec2f(1.32,3.09),3).r;
    let pore=tile(board*vec2f(7.8,23.7),4).g;
    let worn=tile(board*vec2f(2.452,4.1),5).g;
    let cup1=abs(distance(board,vec2f(.331,-.163))-.0546+.00183*split);
    let cup2=abs(distance(board,vec2f(-.518,.314))-.0612-.00273*split);
    let tea=invs(.0018,.0069,min(cup1,cup2))*ss(.113,.59,worn);
    let scrape=invs(.023,.095,pore)*ss(.127,.269,split);
    let stain=ss(.39,.711,pore+.315*wave+.217*worn);
    a=i.tint*(.547+.134*wave+.671*wood.r+.258*split+.194*worn);
    a*=vec3f(1.16,.92,.81)*(.942+.152*noise2(vec2f(rack,7.14)));
    a=mix(a,vec3f(.454,.252,.119),.357*scrape+.11*stain);
    a*=1.-.385*tea;
    n=perturb(n,p,grain,scratches(grain,6),.141);
    roughness=.352+.248*stain+.136*split-.127*tea;
    let shade=groundContact(p);a*=shade;diffuse.x*=.29+.71*shade;
   }else if(kind==114){
    let strand=sin((site.y*114.+site.x*176.)*6.283+1.21*sin(site.y*124.));
    let fibres=tile(site*21.461,3).r;
    let worn=tile(site*8.672,4).g;
    a=i.tint*(.53+.517*fibres+.533*worn+.108*strand);
    n=perturb(n,p,site*8.,scratches(site*24.112,3),.146);
    roughness=.466+.28*fibres;metal=.013;
  }else if(kind==113){
    // Each tiny bead progresses from a blister to a broken ring with its
    // own period. The oil is confined to the shallow meniscus inside the wok.
    let uv0=p.xz*123.;
    let cell=floor(uv0);
    let phase=fract(time()*(2.72+2.41*noise2(cell+.83))+noise2(cell+2.54));
    let q=fract(uv0)-.5+.43*(vec2f(noise2(cell),noise2(cell+7.1))-.5);
    let d=length(q);
    let bud=(.183+.162*noise2(cell))*sqrt(phase);
    let edge=invs(.013,.09,abs(d-bud))*ss(.014,.265,phase)*invs(.737,1.,phase);
    let ripple=tile(site*7.017,5).g;
    let oil=normalU(vec3f(q.x*edge*2.81,.85,q.y*edge*2.81));
    n=normalU(n+.48*(oil-vec3f(0.,1.,0.)));
    a=i.tint*(.716+.663*ripple);
    let glint=pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.195,.751,.468)))),35.);
    emit=vec3f(1.,.724,.377)*(.094*edge+.058*edge*ripple+1.12*glint);
    roughness=.149+edge*.164;metal=.047;
  }else if(kind==106){
    let layer=tile(site*3.516,4);
    let grain=tile(site*8.7,3).g;
    let soft=sat(abs(dot(n,normalU(eye))));
    let paper=(.71+.381*grain+.39*layer.r)*(.751+.439*soft);
    a=i.tint*paper;
    let pulse=1.12+.013*sin(time()*3.05)+.011*cos(time()*8.54);
    emit=a*vec3f(1.572,1.027,.547)*pulse*max(.128,G.climate.z);
    n=perturb(n,p,site*7.619,scratches(site*7.619,3),.152);roughness=.691;
  }else if(kind==107){
    let spot=tile(site*9.048,4).r;
    let bloom=tile(site*3.425,3).g;
    let grove=tile(site*16.476,5);
    let speckle=ss(.281,.568,grove.g+.326*spot);
    let mature=ss(.184,.554,bloom+.533*spot);
    a=i.tint*mix(vec3f(1.17,1.,.737),vec3f(.689,.756,.717),mature);
    a*=vec3f(1.11,.969,.832)*(.982+.251*bloom-.179*speckle);
    n=perturb(n,p,site*10.41,scratches(site*11.212,3),.544);
    roughness=.374+.255*spot;metal=.018;
    emit=a*.074;
  }else if(kind==108){
    let skin=tile(site*7.761,6).rgb;
    let grain=tile(site*9.41,3).r;
    let groove=sin(uv.y*104.+.597*cos(uv.x*15.)+4.41*skin.g);
    a=i.tint*(.654+skin*1.443+.385*grain+.271*groove);
    n=perturb(n,p,site*9.156,scratches(site*9.156,4),.623);
    roughness=.682+.317*grain;
  }else if(kind==109){
    let crust=tile(site*5.413,4).r;
    let thin=tile(site*8.867,3).r;
    let shards=tile(site*19.21,5).r;
    let flaky=ss(.25,.594,crust*.611+.837*shards+.341*thin);
    a=i.tint*mix(vec3f(1.414,1.632,1.694),vec3f(.667,.459,.291),flaky)*(.834+.769*thin);
    roughness=.351+.097*flaky;metal=.008;
    n=perturb(n,p,site*11.16,scratches(site*11.16,4),.466);
    emit=.064*a;
  }else if(kind==110){
    let view=normalU(eye);
    let wax=pow(1.-sat(dot(n,view)),4.);
    let shine=pow(sat(dot(reflect(-view,n),normalU(vec3f(-.347,.864,.167)))),18.);
    a*=vec3f(.443,.396,.12);
    emit=.117*a+vec3f(1.,.771,.516)*(shine*1.86+.382*wax);
    roughness=.084;metal=.084;
  }else if(kind==116){
    let lime=tile(site*vec2f(.46,.27),3);
    let pock=tile(site*vec2f(.8,.91),4).r;
    let base=tile(site*.283,5).g;
    let wash=tile(site*vec2f(.814,.116),4).g;
    let edge=invs(4.68,4.984,p.y);
    let mark=ss(.523,.628,.45*pock+.39*base+.16*wash);
    a=i.tint*(.788+lime.r*.39+.207*base-.22*edge);
    a=mix(a,a*vec3f(.58,.554,.489),mark*.74);
    n=perturb(n,p,site*.74,scratches(site*.74,3),.224);roughness=.844;
   }else if(kind==115){
   // Behind a convex glass tube: a moving moonrise with analogue line scan.
   let q=(uv-vec2f(.5))*vec2f(1.334,1.);
   let wake=ss(.04,.91,G.shutter.z);
   let scan=.923+.077*sin(uv.y*898.71)+.034*sin(uv.y*61.+time()*91.);
   let lunar=vec2f(.278+.053*cos(time()*.32),.242+.029*sin(time()*.53));
   let waterline=-.078;
   let ripple=.024*sin(q.y*241.+time()*1.27)+.036*sin(q.y*361.+time()*2.14);
   let px=q.x+select(0.,ripple,q.y<waterline);
   let pm=vec2f(px,waterline+abs(q.y-waterline));
   let crest=waterline+.056+.107*sin(pm.x*6.+.98)+.057*sin(17.*pm.x-.046*time())+.044*cos(31.*pm.x-.134*time());
   let sky=mix(vec3f(.73,.299,.151),vec3f(.038,.132,.367),ss(-.122,.492,pm.y));
   var prog=mix(sky,vec3f(1.,.812,.376),invs(.109,.121,distance(pm,lunar)));
   prog=mix(prog,vec3f(.092,.101,.191),invs(crest-.011,crest+.005,pm.y));
   prog*=select(1.,.67+ripple*3.,q.y<waterline);
   let grain=fract(sin(dot(floor(uv*vec2f(211.,134.)),vec2f(52.38,75.33))+floor(time()*24.))*4229.53);
   let feedback=G.shutter.w;
   let picture=mix(prog,vec3f(.051+.43*grain),feedback);
   let line=ss(.003,.773,G.shutter.z)*invs(max(.001,.51*wake),max(.012,.59*wake),abs(q.y));
   a=vec3f(.021,.029,.032)+vec3f(.035,.037,.039)*pow(1.-sat(dot(n,normalU(eye))),1.9);
   emit=picture*scan*line*(1.-.44*dot(q,q))*1.286;roughness=.117;metal=.265;
  }else if(kind==111){
    let weave=tile(site*6.127,3).r;
    a*=.719+.72*weave;roughness=.881;
    n=perturb(n,p,site,scratches(site*6.127,3),.142);
  }else if(kind==102){
    let st=uv-vec2f(.5);let edge=abs(st.y);
    let yellow=tile(site*7.88,4).r;
    let vein=ss(.87,.96,abs(sin(uv.x*39.27-abs(st.y)*5.14)));
    a=i.tint*(.53+2.11*yellow+.156*vein+.242*invs(.005,.029,edge));
    a*=mix(vec3f(1.),vec3f(.46,.367,.294),ss(.29,.487,edge));
    roughness=.576-.298*fwet;
   }else if(kind==103||kind==105){
    let pits=tile(site*vec2f(2.842,3.617),4).r;
    let grit=tile(site*1.423,5).g;
    let rust=ss(.229,.536,grit+.78*pits);
    a=mix(i.tint,vec3f(.129,.074,.032),rust*.678)*(.487+1.212*grit);
    n=perturb(n,p,site*3.792,scratches(site*3.792,4),.547);
    roughness=.622-.317*fwet+.14*rust;metal=select(.27,.037,kind==105);
   }else if(kind==104){
    let stain=tile(site*4.07,4).r;
    a=i.tint*(.446+1.471*stain);
    n=perturb(n,p,site*2.6,scratches(site*2.6,4),.37);
    roughness=.927-.237*fwet;
  }else if(kind==98){
   let tooth=tile(site*6.831,3).r;
   a*=.829+.339*tooth;
   n=perturb(n,p,site*6.2,scratches(site*6.2,3),.111);roughness=.867;
  }else if(kind==100){
   let glass=tile(site*7.335,3);let meal=tile(site*14.19,5);
   let edge=ss(.625,.979,uv.y);
   let oil=ss(.181,.626,glass.b+.482*meal.g);
   let scorch=ss(.221,.626,meal.g+.623*glass.r+.326*edge);
   a=mix(i.tint*vec3f(1.212,1.149,.863),vec3f(.214,.067,.019),scorch)*(.84+.417*glass.g);
   n=perturb(n,p,site*11.091,scratches(site*9.216,3),.529);
   roughness=.381-.214*oil;
   let refl=sat(dot(reflect(-normalU(eye),n),normalU(vec3f(-.31,.822,.44))));
   emit=a*.086+vec3f(1.,.734,.407)*pow(refl,35.)*.578*oil;
  }else if((kind>=79&&kind<=84)||kind==99||kind==101){
   // Subtle forward scattering and a thin continuous coat over the rice starch.
   let cells=tile(site*7.883,3);let wetting=tile(site*2.726,4).r;
   let facing=sat(dot(n,normalU(eye)));
   let rim=pow5(1.-facing);
   let wax=select(.044,.146,kind==79||kind==84||kind==99||kind==101);
   var tint=i.tint*(.747+.395*cells.r+.169*wetting);
   var k=.146;roughness=.218+.103*wetting;metal=.016;
   if(kind==99){
    let cooking=tile(site*5.68,4).r;
    tint*=vec3f(.89,.77,.679)*(.837+.348*cooking);
    k=.061;roughness=.089+.034*cooking;
   }else if(kind==101){
    tint*=vec3f(1.322,1.116,.428);
    k=.146;roughness=.258+.164*cells.r;
   }else if(kind==79){
    let amber=invs(.136,.318,cells.r);
    tint*=vec3f(1.07,1.,.951);
    tint=mix(tint,vec3f(.745,.397,.109),.11*amber);
    k=.073;roughness=.118+.072*wetting;
   }else if(kind==80){
    let fibre=sin(site.y*796.+39.*cells.g+site.x*187.);
    tint=tint*(.936+.181*fibre+.127*cells.r)*vec3f(1.19,.993,.89);
    k=.226;roughness=.164+.096*cells.r;
   }else if(kind==81||kind==82){
    tint=mix(tint,tint*vec3f(1.13,.99,.883),.72*wetting);
    k=.028;roughness=.127;metal=.013;
   }else if(kind==83){k=.273;roughness=.382+.185*wetting;}
   n=perturb(n,p,site*7.469,scratches(site*9.843,3),k);
   let persp=reflect(-normalU(eye),n);
   let ceiling=pow(sat(dot(persp,normalU(vec3f(-.32,.938,.25)))),8.);
   let door=pow(sat(dot(persp,normalU(vec3f(.597,.447,.617)))),5.);
   let bulb=normalU(vec3f(-.25,.847,.536));
   let wide=pow(sat(dot(persp,bulb)),27.);
   let film=pow(sat(dot(persp,bulb)),152.);
   let bright=ss(.957,.99,dot(persp,normalU(vec3f(.216,.766,.608))));
   let soft=(1.-roughness)*(.023+.267*rim+.107*ceiling+.184*door+wide*.178+film*1.147+.339*bright);
   emit=tint*(.114+wax*(1.36-facing))+vec3f(1.,.808,.571)*soft*mix(.578,1.,ss(.112,.41,wetting));
   a=tint;
   if(kind==79||kind==99||kind==101){
      let ellipse=normalU(vec3f(.429,.807,.404));
      let spec=pow(sat(dot(persp,ellipse)),72.);
      let high=pow(sat(dot(persp,normalU(vec3f(.691,.341,.674)))),114.);
      let window=ss(.85,.931,persp.y)*ss(-.42,-.337,persp.x)*invs(.751,.774,persp.x);
      let g=ss(.926,.95,abs(dot(persp,normalU(vec3f(.714,.196,.671)))));
      emit+=vec3f(1.,.917,.723)*(.259*window+spec*.863+high*.683+.056*g)*select(1.,.415,kind==101);
     }
  }else if(kind==85||kind==86||kind==87){
   let smudges=tile(site*vec2f(1.83,1.986),3);
   let crust=tile(site*vec2f(5.691,3.882),4);
   let pits=tile(site*vec2f(4.09,2.19),5);
   let hot=value2(site*5.756+.639)*.39+.23*smudges.r+.34*crust.g+.097*pits.x;
   let burnt=ss(.328,.633,hot);
   let grease=ss(.359,.65,smudges.r*.83+.377*crust.g);
   let rim=pow5(1.-sat(dot(n,normalU(eye))));
   if(kind==85){
    a=i.tint*mix(vec3f(.246,.336,.406),vec3f(1.617,1.323,.975),burnt);
    n=perturb(n,p,site*4.265,scratches(site*5.691,4),.172);
    roughness=.394-.199*grease+.129*burnt;metal=.519;
   }else if(kind==86){
    let runs=tile(site*vec2f(4.121,.671),4).r;
    let sootLine=ss(.361,.69,hot+.216*runs+.183*invs(.36,.791,p.y));
    a*=mix(vec3f(.86,.943,1.03),vec3f(.346,.246,.183),sootLine);
    a=mix(a,vec3f(.096,.041,.017),ss(.553,.75,hot+.207*runs)*.735);
    n=perturb(n,p,site*3.21,scratches(site*vec2f(2.548,1.014),3),.173);
    roughness=.276+.228*sootLine-.083*grease;metal=.488;
   }else{
    a*=vec3f(.927,.761,.507)*(.576+grease*.471);roughness=.214+grease*.159;metal=.066;
   }
   let bounce=reflect(-normalU(eye),n);
   let shine=pow(sat(dot(bounce,normalU(vec3f(.45,.739,.297)))),18.);
   emit=vec3f(1.,.83,.671)*(.124*rim+.32*shine)*(1.-roughness);
  }else if(kind==88){
   let q=site*vec2f(1751.,1163.);
   let weave=sin(q.x+cos(.5*q.y)*1.7)*sin(q.y)*.073;
   a*=vec3f(.772,.722,.668)+weave+.516*tile(site*3.164,4).r;roughness=.826;
   n=perturb(n,p,site*9.82,scratches(site*9.82,3),.344);
  }else if(kind==90||kind==91||kind==92){
   let wash=tile(site*vec2f(.472,.362),3).r;
   let grain=tile(site*vec2f(1.176,.961),4).g;
   let dirt=tile(site*vec2f(3.94,1.723),3).r;
   let grit=tile(site*vec2f(6.1,5.21),3).b;
   let humid=invs(.207,1.67,p.y+.204*grain)*.366;
   let coat=ss(.371,.719,.351*wash+.371*grain+.299*dirt+.242*grit+.224*humid);
   if(kind==90){
    a*=mix(vec3f(.729,.768,.697),vec3f(1.16,1.05,.849),coat);
    n=perturb(n,p,site,scratches(site*2.52,4),.146);
    roughness=.319+.219*grain;
   }else if(kind==91){
    a=i.tint*(.629+.693*grit+.235*grain+.302*wash-.174*coat-humid);
    a=mix(a,vec3f(.097,.087,.053),ss(.472,.763,grain+.096*grit)*.497);
    roughness=.589+.193*wash;
    n=perturb(n,p,site*4.04,scratches(site*4.04,3),.423);
   }else{
    a*=mix(vec3f(1.052,.968,.812),vec3f(.517,.364,.199),coat);
    a*=.781+.459*dirt;roughness=.271+.379*coat;
    n=perturb(n,p,site*1.476,scratches(site*1.476,3),.087);
   }
  }else if(kind==89){
   let line=tile(site*vec2f(1.06,3.189),6);
   let fiber=sin(292.9*site.y+line.x*8.);
   let grain=tile(site*vec2f(3.274,17.443),3).g;
   let soot=tile(site*13.894,5).g;
   a=i.tint*(.533+.851*line.r+.086*fiber+.339*grain+.154*soot);
   roughness=.402+.216*line.g+.119*soot;
   n=perturb(n,p,site,scratches(site*vec2f(1.06,3.189),6),.319);
  }else if(kind==49){
   a*=.566+.811*tile(site*10.,3).r;roughness=.163;metal=.008;
   n=perturb(n,p,site*5.136,scratches(site*5.136,4),.372);
 }else if(kind==36){
   let sheath=tile(site*7.32,3).r;
   let sear=tile(site*8.517,5).g;
   let veins=uv.x*31.3+uv.y*2.86+sin(uv.y*4.73+uv.x*6.)*.53+sear*.19;
   let a1=tile(site*7.,4).r;
   let line=sin(veins*6.283)+.56*sin(veins*21.46+2.);
   let coarse=tile(site*4.136,6).r;
   a*=.851+.569*coarse+.108*line+.45*sear;
   a*=mix(vec3f(.689,.714,.499),vec3f(1.16,1.032,.772),ss(.159,.742,sheath+.61*a1));
   a*=.916+.279*tile(site*3.811,4).g;
   emit=a*vec3f(.133,.144,.093)+vec3f(.076,.075,.052)*pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.31,.79,.238)))),11.);
   n=perturb(n,p,uv,vec3f(sin(veins*6.283),.03,1.),.051);
   n=perturb(n,p,site*10.21,scratches(site*10.46,4),.236);
   let veinwet=ss(.147,.621,tile(site*7.47,4).g+.253*coarse);
   let pin=tile(site*17.,3).g;
   let pearl=ss(.637,.803,pin)*veinwet;
   let refl2=pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.63,.79,-.347)))),28.);
   emit+=vec3f(.62,.543,.419)*refl2*(.173+.251*veinwet+.533*pearl);
   a*=.936-.133*veinwet;
   roughness=.308+.046*line-.117*veinwet-.057*pearl;
 }
 else if(kind==28){a*=.76;roughness=.653;}
 else if(kind==37||kind==38){a*=.784+.674*tile(site*3.1,4).g;roughness=.441;}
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
