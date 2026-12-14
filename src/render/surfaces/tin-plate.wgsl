// A rolled stainless rim catches the window as a continuous arc. Resolve
// its tangent analytically at the place where the revolved mesh wraps.
if(p.x< -52. && p.z>112. && p.z<147. && p.y>.84 && p.y<1.36 && dist<2.97) {
 let center=vec3f(/* SNACK_ANCHOR */);
 let across=vec3f(/* SNACK_SIDES */);
 let fore=vec3f(-across.z,0.,across.x);
 let local=p-center;
 let c=vec2f(dot(local,across),dot(local,fore));
 let plate=c-vec2f(-.017,.01);
 let dip=c-vec2f(.137,.116);
 let rad=length(plate);
 let lip=length(dip);
 if(kind==143 && local.y<.032 && (rad<.122 || lip<.053)) {
   let large=rad<.122;
   let step=select(lip,rad,large);
   let Q=select(dip,plate,large);
   let r=Q/max(.0002,step);
   let outward=across*r.x+fore*r.y;
   let wear=value2(Q*vec2f(87.7,135.8));
   let coarse=value2(Q*vec2f(711.4,821.6));
   let brushed=value2(vec2f(step*2943.43,wear*.77+13.*Q.y));
   let ring=sin(step*14937.+1.55*wear);
   let points=max(length(dpdx(Q)),length(dpdy(Q)));
   let micro=invs(.00012,.00054,points);
   let scrape=ss(.737,.953,brushed)*ss(.371,.612,coarse);
   let polish=(.592*brushed+.197*coarse+.211*wear);
   let ledge=select(.046,.107,large);
   let crease=select(.025,.068,large);
   let k=ss(crease,ledge-.007,step)*(1.-ss(ledge-.004,ledge+.006,step));
   let edge=select(.049,.116,large);
   let air=ss(edge-.002,edge+.002,step);
   let delta=dot(n,outward);
   let slope=mix(select(-.502,-.688,large)*k,delta,air);
   let slope1=slope+(.0161*ring+.061*(brushed-.49)-.037*scrape)*micro;
   let radial=normalU(outward*slope1+vec3f(0.,sqrt(max(.001,1.-slope1*slope1)),0.));
   let logo=select(0.,ss(.0799,.0816,step)*invs(.0824,.0842,step),large);
   let blend=(1.-air)*.997*(1.-.998*logo)*ss(.15,.316,abs(n.y));
   n=normalU(mix(n,radial,blend));
   let al=vec3f(.311,.298,.267)*(.731+.474*polish+.124*micro*ring+.158*scrape);
   a=mix(a,al,.692);
   metal=.802;
   roughness=.316+.061*wear+.071*micro*(brushed-.5);
   diffuse=mix(diffuse,vec4f(.411,.313,.259,.216),.854*(1.-.343*air));
   let direction=reflect(-normalU(eye),n);
   let window=normalU(-.34*across-.713*fore+vec3f(0.,.55,0.));
   let strip=pow(sat(dot(direction,window)),23.);
   emit+=vec3f(.264,.211,.156)*strip*(.641+.373*polish);
 }
 if(kind==148 && part<100 && lip<.047 && local.y<.021) {
   // Ground chillies and their orange oil separate at millimetre scale.
   let lumps=value2(dip*vec2f(169.7,133.9));
   let pulp=value2(dip*vec2f(561.7,429.7)+lumps*.43);
   let seeds=value2(dip*vec2f(897.,1239.)+.628*pulp);
   let grind=value2(dip*vec2f(1969.,2371.)+.413*lumps);
   let flakes=ss(.49,.768,pulp*.596+seeds*.282+grind*.203);
   let slick=ss(.196,.791,.328*lumps+.447*pulp+.231*seeds+.048*grind);
   let skin=ss(.621,.841,pulp*.836+.311*grind);
   let specs=ss(.778,.947,seeds*.643+pulp*.279+grind*.189);
   let color=mix(vec3f(.255,.009,.0006),vec3f(.624,.054,.002),slick);
   let ground=mix(color,vec3f(.133,.006,.0007),flakes*.392);
   a=mix(a,ground,.491);
   a=mix(a,vec3f(.866,.401,.039),specs*.546);
   a*=.736+.392*grind+.106*skin;
   let j=G.taste.y;
   let phase=ss(.588,.681,j)*invs(.929,1.029,j);
   let travel=.0015+.0217*sat((j-.604)/.392);
   let offset=dip-vec2f(-.00002,.009);
   let d0=length(offset);
   let front=d0-travel+.00063*(lumps-.54)+.00022*(pulp-.5);
   let scrape=G.bite.w*invs(.19,.578,G.bite.z);
   let contact=length(dip-vec2f(.0,.019))-scrape*.026;
   let speed=phase*sin(front*534.)*invs(.0007,.0087,abs(front));
   let collar=scrape*invs(.0003,.006,abs(contact))*sin(contact*549.);
   let sidewall=ss(.037,.046,lip);
   let s=offset/max(d0,.0003);
   let pulse=(across*s.x+fore*s.y)*(.251*speed+.192*collar);
   let rim=(across*dip.x+fore*dip.y)*sidewall*3.85;
   n=normalU(n+pulse-rim+across*(grind-.5)*.19+fore*(pulp-.5)*.116);
   let sheen=reflect(-normalU(eye),n);
   let overhead=normalU(-.161*across-.867*fore+vec3f(0.,.604,0.));
   let lobes=pow(sat(dot(overhead,sheen)),136.);
   let pinprick=ss(.766,.919,grind*.54+seeds*.261+pulp*.372);
   emit=emit*.721+vec3f(.855,.371,.126)*(.063*lobes*(.16+slick)+.143*pinprick);
   let tilted=speed*(.311+.793*dot(s,vec2f(.504,-.862)));
   a*=1.-.283*max(0.,-tilted);
   emit+=vec3f(.531,.237,.091)*(.283*max(0.,tilted)+.088*abs(speed)+.139*abs(collar)+.061*sidewall);
   roughness=.219+.051*pulp+.057*flakes;
 }
 if(kind==145 && abs(local.y)<.002 && n.y>.741){
   let rim=invs(.071,.126,rad);
   let contact=invs(.026,.056,lip);
   let foot=invs(.026,.062,length(dip-vec2f(.004,.005)));
   a*=1.-min(.689,.439*rim+.334*contact+.359*foot);
 }
 if(kind==138 && rad<.284 && local.y>.002){
   let rest=i.rest-center;
   let crumbA=crumb(rest*vec3f(417.,644.,559.));
   let crumbB=crumb(rest*vec3f(1713.,2174.,1877.));
   let fiber=crumb(rest*vec3f(311.,204.,272.));
   let segment=ss(.537,.749,.734*fiber+.322*crumbA+.073*crumbB);
   let soy=mix(vec3f(.013,.034,.0007),vec3f(.089,.127,.009),.7*crumbB+.3*crumbA);
   let cooked=mix(vec3f(.743,.585,.341),soy,ss(.286,.639,fiber*.706+.332*crumbA));
   let amount=.326+.316*segment;
   a=mix(a,cooked,amount*(1.-G.taste.x*.727*ss(.114,.164,c.x)));
   n=normalU(n+vec3f(crumbA-.5,crumbB-.5,fiber-.5)*.273);
   roughness=mix(roughness,.235+.107*crumbB,.517);
 }
}
