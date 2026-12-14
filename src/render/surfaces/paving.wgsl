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
 }
