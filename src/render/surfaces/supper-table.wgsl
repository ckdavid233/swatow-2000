// A patina confined to the Guoping table and its short red pair. The
// transform comes from the same coordinate system as the bowls and lenses.
if(p.x>101. && p.z>196. && p.z<209. && p.y>.823 && p.y<1.52 && dist<2.9){
 let center=vec3f(/* TABLE_ANCHOR */);
 let u=vec3f(/* TABLE_SIDES */);
 let v=vec3f(-u.z,0.,u.x);
 let d=p-center;
 let b=vec2f(dot(d,u),dot(d,v));
 let bowl=b-vec2f(-.085,.044);
 let bowlRadius=length(bowl);
 let soupRadius=distance(b,vec2f(.099,-.085));
 let chili=b-vec2f(.088,.102);
 let sauceRadius=length(chili);
 if(bowlRadius<.101 && d.y>.046 && d.y<.144 && (kind==133||kind==134)){
   // A slice has short, torn muscle bundles. Break the direction of the
   // striations with the tint of each slice and a broader 7 mm undulation.
   // Evaluate in local millimetres to avoid banding this far from the origin.
   let mm=1000.*vec2f(bowl.x+.215*d.y,bowl.y-.341*d.y);
   let wav=value2(mm*.139+vec2f(0.,-3.1));
   let angle=5.98*(i.tint.x-.54)-1.411*i.tint.y+.0047*wav;
   let direction=vec2f(cos(angle),sin(angle));
   let grainUV=vec2f(dot(mm,direction),dot(mm,vec2f(-direction.y,direction.x)));
   let finegrain=value2(grainUV*vec2f(.913,1.771)+1.137*wav);
   let veil=value2(grainUV*vec2f(.144,.491)+vec2f(.391,.693)*wav);
   let streak=grainUV.y+.257*veil+.367*wav+.138*finegrain;
   let torn=value2(vec2f(grainUV.x*.357,streak*2.241));
   let relief=value2(vec2f(grainUV.x*.713,streak*3.228));
   let width=max(length(dpdx(b)),length(dpdy(b)));
   let clarity=invs(.00026,.00097,width);
   let fresh=ss(.176,.777,.267*relief+.137*veil+.756*torn);
   let holes=ss(.642,.818,relief*.596+.513*veil)*clarity;
   let vein=invs(.006,.082,abs(veil-.534))*ss(.36,.691,wav);
   let broken=ss(.618,.889,finegrain*.419+.733*torn);
   let oily=ss(.363,.774,wav*.334+.19*torn+veil*.501);
   let pale=ss(.395,.619,i.tint.z);
   if(kind==133){
     let cold=vec3f(.533,.247,.122)*(.627+.583*wav+.221*veil);
     let bone=vec3f(.797,.546,.317);
     a=mix(a,mix(cold,bone,.98*pale),.298);
     a*=mix(1.,.694+.433*fresh+.182*relief-.347*holes,clarity);
     a=mix(a,vec3f(.967,.662,.413),clarity*(.124*vein+.147*broken));
     a*=vec3f(.927,.874,.852);
     n=normalU(n+clarity*(u*(relief-.5)*.176+v*(torn-.5)*.242));
   }else{
     // A narrow, translucent soaked edge instead of a black silhouette.
     a=mix(a,vec3f(.463,.182,.068),.236);
     emit+=vec3f(.047,.016,.005)*(.51+.82*wav);
   }
   let iridescence=reflect(-normalU(eye),n);
   let wetSpot=pow(sat(dot(iridescence,normalU(vec3f(.424,.847,.348)))),83.)
        +.542*pow(sat(dot(iridescence,normalU(vec3f(-.65,.648,-.469)))),47.);
   emit+=vec3f(.624,.486,.304)*wetSpot*(.163+1.13*oily)*(.826+.539*finegrain);
   roughness=mix(roughness,.189,.632*oily);
 }
 if(kind==132 && d.y>.032 && d.y<.334 && bowlRadius<.144){
   // The toasted ground sesame darkens low strands. A fine layer of oil on
   // the ridges catches a narrow reflection from the shop's overhead tube.
   let rest=i.rest-center;
   let bits=crumb(rest*vec3f(944.,817.,1125.));
   let sauce=crumb(rest*vec3f(228.,194.,181.));
   let soaked=invs(.059,.108,d.y);
   let sesameWet=ss(.279,.824,sauce*.694+.388*bits);
   a*=mix(vec3f(.735,.617,.547),vec3f(1.054,1.021,.985),sesameWet);
   a*=mix(vec3f(1.),vec3f(.928,.828,.762),soaked);
   let lamp=reflect(-normalU(eye),n);
   let filament=pow(sat(dot(lamp,normalU(vec3f(.713,.679,-.244)))),113.);
   emit+=vec3f(.537,.386,.244)*filament*(.317+.942*bits);
   roughness*=.958+.087*sesameWet;
   if(part>=100 && abs(mechanisms[(part-100)*2+1].w-35.)<.1){
     // The lifted strands face the vertical light opening across the aisle.
     // As each curve turns towards it the image sweeps up that curve.
     let hanging=ss(.091,.122,d.y);
     let towards=-.708*u+.692*v;
     let highlights=dot(normalU(vec3f(lamp.x,.0,lamp.z)),towards);
     let reflected=pow(sat(highlights*1.0099),38.)*invs(.34,.87,abs(lamp.y));
     let silk=ss(.171,.793,bits*.436+.632*sauce);
     let bounced=ss(-.367,.91,dot(n,towards));
     let relief=crumb(rest*vec3f(1363.,2124.,1214.));
     a*=mix(1.,.726+.641*bounced+.283*relief,hanging);
     let deposit=ss(.613,.801,.642*bits+.438*sauce+.182*relief);
     let mince=ss(.658,.811,.715*sauce+.334*bits);
     let sesamePaste=vec3f(.586,.304,.076)*(.573+.658*relief);
     a=mix(a,sesamePaste,deposit*hanging*.487)*(.86+.248*relief);
     let flash=reflected*(.185+.903*silk)*(.298+1.079*relief)*(1.-.582*deposit);
     emit+=vec3f(.434,.328,.217)*hanging*flash;
     emit+=vec3f(.059,.033,.013)*hanging*bounced;
     a*=1.-.269*mince;
     roughness=mix(roughness,.141+.093*bits,hanging);
   }
 }
 if(abs(d.y+.0005)<.00038 && abs(b.x)<.483 && abs(b.y)<.361 && n.y>.79){
   let arclight=ss(.008,.043,abs(b.y+.177));
   let swell=value2(b*vec2f(4.86,9.416)+4.711);
   let lump=value2(b*vec2f(19.8,39.12)+.135);
   let knot=b-vec2f(-.229,.171);
   let oval=length(knot*vec2f(.499,1.));
   let flow=b.y+.016*(swell-.47)+.0031*(lump-.49)
                +sign(knot.y)*.0067*exp(-abs(oval)*19.)*ss(.0,.022,abs(knot.y));
   let grain=value2(vec2f(b.x*9.61,flow*143.6));
   let finegrain=value2(vec2f(59.81*b.x+3.,flow*597.41));
   let longgrain=value2(vec2f(6.27*b.x-7.,flow*84.7));
   let ring=ss(.371,.714,abs(sin(flow*571.+longgrain*6.19+swell*.68)));
   let eyes=ss(.249,.743,sin(oval*634.+.713*lump))*invs(.004,.036,oval);
   let gouge=ss(.796,.943,finegrain)*ss(.274,.52,grain);
   let dark=.276*ring*(.72-.69*grain)+.173*eyes+.283*gouge;
   let growth=.563+.486*longgrain+.313*grain+.177*finegrain+.091*swell-dark;
   let cut=value2(b*vec2f(117.31,143.62));
   let old=ss(.63,.822,.491*cut+.321*grain+.283*longgrain);
   let stain0=abs(distance(b,vec2f(.148,.058))-.0523+.00099*(cut-.5));
   let stain1=abs(distance(b,vec2f(-.213,-.13))-.0395+.00086*(grain-.5));
   let stain=invs(.00031,.00273,min(stain0,stain1))*ss(.269,.736,lump+.14*cut);
   let line=abs(b.x-.201*b.y+.251);
   let scratch=invs(.00007,.00052,line)*invs(.021,.076,abs(b.y-.196))*ss(.231,.63,cut);
   let worn=old*.147+stain*.313+.273*scratch;
   a*=mix(1.,growth,.927)*vec3f(1.071,.94,.861);
   a=mix(a,vec3f(.637,.358,.143),worn);
   a*=1.-.251*stain-.045*ss(.353,.478,abs(b.x));
   // Very short contact shadows follow each tapered tip on the table.
   var shade=0.;
   for(var j=0;j<2;j++){
     let sign0=2.*f32(j)-1.;
     let t=sat((.156+.0037*sign0-b.y)/.214);
     let X=-.271+.00649*sign0+.214*t*(.095+.0121*sign0);
     let gap=abs(b.x-X-.0013);
     let cover=invs(.003,.014,abs(b.y-(.156+.0037*sign0-.214*t)));
     shade+=invs(.001,.0094,gap)*cover*.413*invs(.007,.099,G.bite.y);
     let T=sat((.141+.0039*sign0-b.y)/.256);
     let xx=-.216+.0084*sign0*(.724+.276*T)-.108*(b.y-.013);
     let penumbra=invs(.002,.013,abs(b.y-(.141+.0039*sign0-.256*T)));
     shade+=.391*invs(.001,.0094,abs(b.x-xx-.0013))*penumbra;
   }
   // The porcelain feet are only 1 mm off the tabletop. Preserve a dark,
   // short contact and a long, softer penumbra from the broad window.
   let foot=max(invs(.034,.058,bowlRadius),invs(.032,.056,soupRadius));
   let limb=max(invs(.045,.136,length(bowl-vec2f(.018,.011))),
                invs(.039,.123,distance(b,vec2f(.116,-.077))));
   let plate=invs(.021,.049,sauceRadius);
   let offset=invs(.025,.054,length(chili-vec2f(.005,.002)));
   shade+=.329*foot+.512*limb+.314*offset+.435*plate;
   a*=1.-min(.758,shade);
   // A few separate drops close to the saucer, displaced onto the wood.
   if(sauceRadius>.045 && sauceRadius<.092){
     let q=chili-vec2f(-.024,.058);
     let stainA=length(q*vec2f(.872,1.13))/.00214;
     let stainB=length(q+vec2f(.0047,-.0018))/.00084;
     let stainC=length(q-vec2f(.0029,.0058))/.00062;
     let sd=min(min(stainA,stainB),stainC);
     let edge=invs(.762,1.19,sd);
     a=mix(a,vec3f(.331,.034,.003)*(.471+.771*cut),edge*.856);
     emit+=vec3f(.371,.216,.104)*invs(.00023,.00066,length(q+vec2f(.00097,.00067)));
   }
   roughness=.319+.163*grain+.098*longgrain+.163*worn;
   n=normalU(n+v*((grain-.5)*.032+(finegrain-.5)*.016));
 }
 if(part>=100){
   let first=(part-100)*2;
   let isBamboo=abs(mechanisms[first+1].w-36.)<.015;
   if(isBamboo){
      // Two rubbed bands stay gold. The red lacquer ends in wood at the tips.
      let stem=dot(i.rest-mechanisms[first].xyz,u);
      let dye=ss(.079,.085,stem)*(1.-.93*ss(.164,.179,stem)*invs(.199,.204,stem));
      let streak=crumb(i.rest*vec3f(573.,83.,169.));
      let rubbed=ss(.676,.862,streak)*dye;
      a=mix(a,vec3f(.382,.018,.0037)*(.681+.682*streak),dye-rubbed*.419);
      roughness=mix(roughness,.258+.157*streak,dye);
      emit+=a*(.039+.127*dye);
   }
 }
}
