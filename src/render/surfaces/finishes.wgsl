if(kind==4||kind==5||kind==6||kind==7||kind==16||kind==21||kind==26||kind==31){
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
 }
