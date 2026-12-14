if(kind==15){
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
 }
