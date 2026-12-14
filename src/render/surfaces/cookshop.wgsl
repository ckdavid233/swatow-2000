// The scale is metric. Pan patina, glazed rims and the cooked edge have
// separate microstructures. No photograph of a meal is mapped to a plane.
if(kind>=132 && kind<=153) {
 let uvw=site;
 // Flatten two oblique tangents of the real position in metres, with no
 // dependence on the viewing vector. A cut scallion still has the same spots
 // if a light switches on or the camera circles the plate.
 let cut=vec2f(p.x+.511*p.y,p.z-.717*p.y);
 let pixel=max(length(dpdx(cut)),length(dpdy(cut)));
 let fine=invs(.00067,.0029,pixel);
 let farAttenuation=invs(.0028,.009,pixel);
 let cells=mix(.5,value2(cut*149.8),farAttenuation);
 let flake=mix(.5,value2(cut*413.64+vec2f(-.324,.244)),fine);
 let grit=mix(.5,noise2(floor(cut*969.)),invs(.00027,.00152,pixel));
 let tgrain=mix(.5,value2(cut*1123.73),fine);
 let frost=vec3f(flake-.495,tgrain-.5,1.);
 let vcoat=normalU(G.eye.xyz-p);
 let glancing=pow(sat(1.-abs(dot(vcoat,n))),2.25);
 if(kind==132 || kind==149){
  let coat=tile(uvw*17.04,5).g;
  let pits=tile(uvw*31.371,1).g;
  let fresh=kind==132;
  a=i.tint*(.711+.311*coat+.18*pits+.18*flake+.124*cells);
  roughness=select(.673+.146*pits,.209+.119*coat+.105*pits,fresh);
  metal=.008;
  n=perturb(n,p,uvw,scratches(uvw*12.731,3),select(.064,.094,fresh));
  let oilLine=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(-.271,.817,.347)))),21.);
  emit+=a*select(.019,.028,fresh)+vec3f(.082,.059,.026)*glancing;
  if(fresh){emit+=vec3f(.346,.228,.104)*oilLine*(.61+.43*flake);roughness-=.061;}
 }else if(kind==133||kind==134){
  let z=uvw*vec2f(11.1,29.71);
  let fibers=tile(z+vec2f(.24*z.y,-.38*z.x),6).g;
  let fat=tile(uvw*11.618,1).g;
  let brine=tile(uvw*23.698,4).g;
  let strand=value2(vec2f(cut.x*317.1+cut.y*71.,cut.y*1278.2+cut.x*396.)+vec2f(.3*flake,2.33*cells));
  let sock=ss(.243,.829,.759*strand+.426*flake);
  let soft=ss(.584,.849,.786*fat+.371*fibers+.413*cells);
  let vein=ss(.547,.752,.537*strand+.41*cells+.198*flake);
  let trim=kind==134;
  a=mix(i.tint*(.623+.666*fibers+.271*brine),vec3f(.835,.572,.309),soft*select(.298,.151,trim));
  a*=.531+.326*sock+.289*flake+.168*grit+.109*tgrain;
  a=mix(a,vec3f(.946,.697,.512),.359*vein*fine);
  n=perturb(n,p,z,vec3f(scratches(z,6).xy+.64*frost.xy,1.),select(.302,.344,trim));
  roughness=select(.393,.262,trim)+.105*brine-.077*soft;
  metal=.009;emit+=vec3f(.023,.009,.004)*(.479+.761*soft)+a*glancing*.093;
 }else if(kind==135 || kind==140){
  let v=tile(uvw*26.037,4).g;
  a=i.tint*(.714+.791*v);
  roughness=.241+.243*v;
  n=perturb(n,p,uvw,scratches(uvw*14.61,4),.24);
  emit+=a*(.027+.193*glancing);
 }else if(kind==136||kind==137||kind==142||kind==148){
  let boiling=kind==142;
  let chili=kind==148;
  let clear=kind==137;
  let mottle=tile(uvw*8.163,5).g;
  let spice=tile(uvw*16.553,8).g;
  let rim=ss(.374,.786,mottle*.527+spice+.221*cells);
  let freq=select(3.469,6.913,boiling);
  let h=select(.026,.113,boiling);
  let t=time()*select(.019,.107,boiling);
  let micro1=scratches(uvw*freq+vec2f(.041,t),3);
  let micro2=scratches(uvw*8.633+vec2f(-.3*t,-.13*t),4);
  n=perturb(n,p,uvw,vec3f(micro1.xy+.698*micro2.xy,1.),select(h,.197,chili));
  a=i.tint*(.712+.431*mottle+.232*spice+rim*.119);
  if(chili){
   let bits=ss(.429,.841,flake*.617+grit*.247+.368*tgrain);
   a=mix(a,vec3f(.144,.003,.0007),.794*bits);
   a+=vec3f(.382,.104,.003)*ss(.681,.888,.416*grit+.369*cells+.442*flake);
   n=perturb(n,p,cut,frost,.309);
  }else if(clear){
    let oilMotes=smoothstep(.56,.594,cells+.117*flake);
    a*=.713+.196*flake+.12*grit-.103*oilMotes;
    n=perturb(n,p,cut,frost,.074);
  }
  if(boiling){a*=.49+.167*G.meal.y;}
  roughness=select(.127,.189,chili)+.052*mottle+.056*spice;
  metal=select(.045,.237,boiling);
  emit+=a*(.023+glancing*.07);
 }else if(kind==138 || kind==139){
  let crisp=kind==139;
  let pore=tile(uvw*11.124,3).g;
  let scorched=tile(uvw*7.105,4).g;
  let pastry=tile(uvw*16.64,5).g;
  let filling=tile(uvw*4.014,8).g;
  let leaf=ss(.471,.693,scorched+.39*pastry+.46*filling-.193*pore);
  let golden=ss(.659,1.021,pastry+.763*pore+.264*scorched);
  let shade=ss(.48,.71,filling+.431*scorched);
  let inside=mix(vec3f(.027,.058,.009),vec3f(.14,.209,.038),shade+.281*pastry);
  let steamed=mix(i.tint*(.759+.51*pore+.172*pastry),inside,leaf*.908);
  let edge=mix(vec3f(.247,.087,.014),vec3f(.731,.423,.119),.27+.73*golden);
  let fried=mix(steamed,edge,ss(.481,.774,pore+.442*scorched+.243*pastry)*(.461+.449*golden));
  a=select(steamed,fried,crisp);
  let soot=ss(.587,.879,scorched+.26*filling)*ss(.292,.592,pastry+.151*pore);
  // Broken white starch lies across the minced greens. The browned areas
  // have a thin orange border and isolated dark specks at the contact face.
  let pulp=value2(cut*64.13+vec2f(.87,-.44));
  let chop=value2(vec2f(cut.x*239.+cut.y*38.,cut.y*147.+cut.x*74.));
  let crimp=value2(vec2f(p.y*417.+p.z*144.,p.x*369.-p.z*133.));
  let flaky=ss(.503,.727,.331*cells+.188*flake+.169*tgrain+.251*chop+.129*grit+.192*crimp);
  let starch=.081+.774*flaky;
  let charred=ss(.474,.688,.437*pulp+.278*flake+.183*grit+.215*chop);
  let cooked=ss(.481,.647,.326*cells+.149*tgrain+.209*flake+.139*grit+.241*crimp);
  let scorchedBits=ss(.59,.749,.357*flake+.263*tgrain+.183*cells+.211*grit);
  let chive=mix(vec3f(.007,.02,.0017),vec3f(.074,.113,.021),.862*chop+.138*tgrain);
  let ivory=mix(vec3f(.322,.279,.164),vec3f(.895,.816,.621),.81*grit+.19*cells);
  let raw=mix(chive,ivory,.93*starch);
  let crust=mix(vec3f(.218,.073,.013),vec3f(.69,.293,.043),clamp(.33*flake+.41*chop+.371*grit,0.,1.));
  let hot=mix(mix(chive,ivory,starch*.882),crust,cooked*ss(.263,.554,pulp+.19*chop));
  let charface=hot*(1.-.814*scorchedBits);
  a=mix(raw,charface,select(.172,.989,crisp))*(.573+.533*crimp);
  a*=.83+.32*tgrain+.289*grit-.096*soot;
  a=mix(a,vec3f(.006,.024,.003),charred*.378*(1.-starch));
  n=perturb(n,p,cut,frost,.796);

  n=perturb(n,p,uvw,vec3f(scratches(uvw*9.28,3).xy+.472*scratches(uvw*22.86,1).xy,1.),select(.361,.696,crisp));
  roughness=.215+.209*scorched+.104*pastry-.094*pore;metal=.014;
  emit+=vec3f(.017,.011,.005)*(1.-leaf)+a*glancing*.075;
  if(part>=100 && G.taste.x>.001){
   let first=(part-100)*2;
   let op=mechanisms[first+1];
   if(abs(op.w-37.)<.01){
    let axis=op.xyz;let fore=vec3f(-axis.z,0.,axis.x);
    let pinch=G.bite.z;let dunk=G.bite.w;
    let shift=axis*(.1615*dunk)+fore*(.1127*dunk)+vec3f(0.,.128*pinch-.025*dunk,0.);
    let delta=p-mechanisms[first].xyz-shift;
    // The stain sticks to the cake, even as the chopsticks rotate it upright.
    let theta=.6441-(.569*pinch+.54*dunk);
    let dipY=delta.y*cos(theta)-dot(delta,fore)*sin(theta);
    let sauce=G.taste.x*invs(-.0146,-.0132,dipY+.0041*(flake-.591));
    a=mix(a,vec3f(.698,.052,.008)*(.516+.607*grit+.224*tgrain),sauce);
    roughness=mix(roughness,.152,sauce);
   }
  }
 }else if(kind==141||kind==151){
  let pit=tile(uvw*4.193,5).rgb;
  let black=tile(uvw*1.607,4).g;
  let edge=tile(uvw*2.46,8).g;
  let burner=kind==151;
  let soot=ss(.492,.88,black+.211*pit.g+.482*edge);
  a=i.tint*(.586+.629*black+.521*pit.r);
  a=mix(a,vec3f(.084,.026,.007)+pit*.098,soot*.814);
  a*=select(1.,.732,burner);
  n=perturb(n,p,uvw,scratches(uvw*4.012,5),.316);
  roughness=.361+.218*black+.265*soot;metal=select(.472,.33,burner);
 }else if(kind==143){
  let iron=tile(uvw*4.7,3).g;
  let smudge=tile(uvw*7.376,4).g;
  let silk=tile(uvw*vec2f(1.834,25.94),6).g;
  let patina=ss(.567,.943,smudge+.416*iron);
  a=i.tint*(.736+.484*iron+.172*silk)*(1.-patina*.264);
  n=perturb(n,p,uvw,scratches(uvw*vec2f(1.47,14.293),6),.117);
  roughness=.211+.175*smudge+.116*patina;metal=.748;
 }else if(kind==144||kind==145){
  let table=kind==145;
  let stone=tile(uvw*4.862,8).rgb;
  let garnet=tile(uvw*6.39,3).g;
  let quartz=tile(uvw*8.89,1).g;
  let polished=tile(uvw*.461,4).g;
  let dark=ss(.367,.704,stone.g+.583*garnet);
  let fleck=ss(.576,.775,quartz+.231*stone.g+.317*garnet);
  let chip=ss(.437,.648,.691*flake+.247*cells+.148*tgrain+.141*grit);
  let crystal=ss(.648,.783,.433*tgrain+.359*cells+.349*flake+.122*grit);
  let color=mix(i.tint*(.674+.619*cells+.218*grit),vec3f(.063,.031,.021),chip*.787);
  a=color+vec3f(.393,.357,.316)*crystal+.036*stone;
  let flecked=mix(vec3f(.057,.052,.045),vec3f(.45,.421,.378),.67*flake+.33*grit);
  if(!table){a=mix(a,flecked,.38);}
  roughness=select(.381,.313,table)+.152*polished+.067*garnet;
  metal=.026;n=perturb(n,p,uvw,scratches(uvw*3.877,8),.157);
 }else if(kind==146){
  let grid=rect/.2032;
  let fade=max(fwidth(grid),vec2f(.002));
  let dist=.5-abs(fract(grid+.014)-.5);
  let aa=1.-smoothstep(vec2f(.007)-fade*.42,vec2f(.011)+fade*.53,dist);
  let seam=max(aa.x,aa.y)*invs(.28,.69,max(fade.x,fade.y));
  let stain=tile(uvw*.794,4).g;
  let noise=tile(uvw*1.838,5).g;
  let shade=ss(.171,.641,stain+.342*noise);
  let edge=ss(.31,.639,stain+.274*noise+.31*invs(.221,.714,p.y));
  let variation=noise2(floor(grid+.014))*.065;
  a=i.tint*(.844+variation+.262*noise+.076*shade);
  a=mix(a,vec3f(.253,.142,.074),edge*.427);
  a=mix(a,vec3f(.13,.093,.058),seam*.808);
  n=perturb(n,p,uvw,scratches(uvw*2.713,3),.07+.1*edge);
  metal=.017;roughness=.294+.271*shade+.231*seam;
 }else if(kind==147||kind==153){
  let k=tile(uvw*5.317,1).g;
  let spot=tile(uvw*8.73,5).g;
  a=i.tint*(.911+.119*k+.105*spot);
  roughness=.168+.077*spot+.037*k;
  n=perturb(n,p,uvw,scratches(uvw*3.91,1),.051);
  metal=.039;emit+=.023*a*glancing;
 }else if(kind==150){
  let t=uvw*144.;
  let wave=sin(t.x*6.283185)*sin(t.y*6.283185);
  let attenuation=invs(.129,.718,length(fwidth(t)));
  let straw=tile(uvw*4.752,6).g;
  a=i.tint*(.63+.881*straw+.132*wave*attenuation);
  roughness=.64+.163*straw;
  n=perturb(n,p,uvw,scratches(uvw*7.43,6),.27);
 }else{
  let age=tile(uvw*2.07,5).g;
  a=i.tint*(.807+.233*age);roughness=.711;
 }
}
