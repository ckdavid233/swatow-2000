if(kind==22){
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
   }
