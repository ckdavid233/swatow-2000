if(kind==77||kind==78){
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
 }
