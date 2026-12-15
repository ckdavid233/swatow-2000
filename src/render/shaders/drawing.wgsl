// A lithograph of the *current* depth and normal buffers. Its ruler marks
// and silhouettes never come from a still of the finished scene.
fn vellum(uv:vec2f)->vec3f {
 let point=(uv-.5)*vec2f(G.size.x/G.size.y,1.);
 let delta=length(point);
 let sky=vec3f(.285,.381,.393);
 let paper=vec3f(.768,.651,.475);
 let skyWash=ss(-.257,.494,uv.y*.623-point.x*.166);
 let dusk=G.table.x==7. || G.table.x==8. || G.table.x==9. || G.table.x==11.;
 var page=mix(sky,paper,skyWash)*(.98-.209*delta);
 if(dusk){page=mix(vec3f(.019,.052,.076),vec3f(.158,.205,.207),skyWash)*(.889-.216*delta);}
 let f=1.25*G.size.w;
 let st=point*12.;
 let edge=abs(fract(st+.5)-.5);
 let crosshair=invs(.002,.001+27.*f,min(edge.x,edge.y))*invs(.029,.051,max(edge.x,edge.y));
 let dot=ss(.022,.18,abs(point.x))*ss(.03,.21,abs(point.y));
 return page*(1.-.151*crosshair*dot);
}
fn engraving(p:vec3f,n:vec3f,st:vec2f,z:f32,d:f32,color:vec3f,ao:f32,shadow:f32)->vec3f{
 let step=G.misc.z;
 let setup=i32(G.table.x);
 let dusk=setup==7 || setup==8 || setup==9 || setup==11;
 let survey=setup==11;
 let grain=clamp(d*G.size.w,.001,.22);
 let texel=vec2i(st*G.size.xy);
 let ir=vec3f(.033,.063,.066);
 let pale=vec3f(.661,.557,.398);
 let deep=vec3f(.016,.042,.058);
 var art=select(vec3f(.552,.471,.35),vec3f(.115,.187,.209),dusk);
 let sunlit=sat(dot(n,normalU(vec3f(.48,.791,.382))));
 art*=mix(.52,.92,sunlit)*(.357+.628*ao)*(.693+.298*shadow);
 var outline=0.;
 var crease=0.;
 let offsets=array<vec2i,4>(vec2i(-1,0),vec2i(1,0),vec2i(0,-1),vec2i(0,1));
 for(var i=0;i<4;i++){
  let t=texel+offsets[i];
  let delta=abs(z-textureLoad(metric,t,0))*d*d/.063;
  let local=textureLoad(normalR,t,0).xyz*2.-1.;
  outline=max(outline,ss(2.45,6.1,delta/grain));
  crease=max(crease,ss(.174,.427,1.-dot(n,local)));
 }
 let line=max(outline,.53*crease);
 let until=select(.248,.445,survey);
 if(p.y<.344){
  let grid=engraved(p.xz,2.5,grain)*.209+engraved(p.xz,10.,grain)*.246;
  let base=select(vec3f(.506,.427,.331),vec3f(.028,.063,.071),dusk);
  let ink=select(ir,vec3f(.381,.409,.324),dusk);
  let s=ss(.113,.387,step);
  var floor=mix(base,ink,grid*.65);
  if(survey){
    let r=length(p.xz);
    let a=atan2(p.x,p.z);
    let around=fract(a/(2.*pi)+.5);
    let sector=abs(fract(a/(.25*pi)+.5)-.5)*.25*pi;
    let hex=r*cos(sector);
    let letter=min(abs(hex-4.36),min(abs(hex-4.78),abs(hex-5.49)));
    let radial=min(abs(r-10.798),abs(r-11.289));
    let edge=invs(.016,.038+grain,min(letter,radial));
    let tick=invs(.019,.063+grain,r*sin(sector))*invs(14.,22.,r)*ss(.17,.39,fract(hex*1.28));
    let cursor=invs(.018,.198,abs(around-step*6.93))*invs(.1,.2,step);
    let pencil=ss(-.009,.011,step*7.-around);
    floor=mix(floor,pale*(.797+1.79*cursor),sat(edge*(.379+.549*pencil)+.295*tick));
  }
  let flat=select(mix(vellum(st),floor,.551),floor,survey);
  art=mix(flat,art,s*.623);
 }
 let india=select(ir,pale,dusk);
 let fadeOut=ss(19.,54.,d)*invs(.283,.51,step);
 if(!survey){art=mix(art,vellum(st),fadeOut);}
 art=mix(art,india,line*select(.83,.612,dusk)*(1.-.698*fadeOut));
 let wave=select(.174*st.x-.075*st.y,.00335*min(length(p.xz),79.)+.0037*max(.0,p.y),survey);
 let advance=step-wave;
 if(!survey && step<.154){art=mix(vellum(st),art,ss(.0,.119,step));}
 var finish=ss(until-.045,until+.212,advance);
 let resin=ss(.047,.544,finish)*invs(.646,1.,finish);
 let small=vec3f(.078,.047,.015)*(1.+line*2.391)*resin;
 return mix(art,color,finish)+small;
}

// Four taps on the complete, unbuilt model give the true perspective of
// every lintel and opening, even during a moving shot. Draw dry graphite
// first, then withdraw it once the mason reaches that part of the street.
fn addDrawing(uv:vec2f,near:f32,current:vec3f)->vec3f {
 let k=G.misc.z;
 let mode=i32(G.table.x);
 if(k>=.689||G.screen.y>.5||mode==11){return current;}
 let printed=select(.109,.116,mode==3);
 let direction=select(uv.x,1.-uv.x,mode==4||mode==8);
 let pressure=.117*direction+.048*(1.-uv.y);
 let traced=ss(-.021,.02,k-pressure+printed*.56);
 let lineFade=invs(.313,.574,k-.079*(1.-uv.y));
 let px=vec2i(uv*G.size.xy);
 let a=textureLoad(elevation,px,0);
 let off=array<vec2i,4>(vec2i(1,0),vec2i(0,1),vec2i(-1,0),vec2i(0,-1));
 var boundary=0.;
 var crease=0.;
 var point=1000.;
 for(var j=0;j<4;j++){
   let b=textureLoad(elevation,px+off[j],0);
   let same=select(.0,1.,min(a.w,b.w)>.0);
   let dz=abs(a.w-b.w);
   let pixel=G.size.w*max(a.w,b.w)+.00001;
   boundary=max(boundary,ss(2.85,6.6,dz/pixel));
   crease=max(crease,same*ss(.211,.693,1.-abs(dot(a.xyz,b.xyz))));
   if(b.w>0.){point=min(point,b.w);}
 }
 let depth=select(point,min(point,a.w),a.w>0.);
 let empty=ss(.019,.132,near-depth);
 let stroke=empty*max(boundary,.818*crease)*traced*lineFade;
 let stylus=invs(.007,.041,abs(k-pressure+printed*.56));
 let dusk=mode>=7;
 let lead=select(vec3f(.036,.064,.067),vec3f(.591,.492,.34),dusk);
 let shine=vec3f(.791,.272,.067);
 let fill=select(.0,1.,a.w>0.)*empty*lineFade*traced;
 let paper=mix(current,lead,.097*fill);
 return mix(paper,mix(lead,shine,.689*stylus),stroke*select(.693,.579,dusk));
}
