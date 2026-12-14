// A patina confined to the Guoping table and its short red pair. The
// transform comes from the same coordinate system as the bowls and lenses.
if(p.x>101. && p.z>196. && p.z<209. && p.y>.823 && p.y<1.52 && dist<2.9){
 let center=vec3f(/* TABLE_ANCHOR */);
 let u=vec3f(/* TABLE_SIDES */);
 let v=vec3f(-u.z,0.,u.x);
 let d=p-center;
 let b=vec2f(dot(d,u),dot(d,v));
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
   a*=1.-min(.613,shade);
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
