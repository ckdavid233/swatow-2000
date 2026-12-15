// Metric UVs on both pitches. The high-frequency rolls are attenuated with
// pixel footprint (aerial shots) while troughs, repairs and water run-off remain.
if(kind==154){
 let floorUV=uv*vec2f(5.76,4.247);
 let freqs=fwidth(floorUV);
 let show=1.-ss(.32,1.,max(freqs.x,freqs.y));
 let ix=floor(floorUV.x);let iy=floor(floorUV.y+.103*noise2(vec2f(ix,14.)));
 let cell=vec2f(ix,iy);
 let roll=fract(floorUV.x);
 let brow=fract(floorUV.y+.103*noise2(vec2f(ix,14.)));
 let daylight=sin(roll*2.*pi);
 let crown=pow(max(0.,cos(2.*pi*roll)),2.5);
 let overlap=invs(.027,.151,brow);
 let stain=tile(uv*vec2f(.892,.263),4).g;
 let speckle=tile(site*2.129,1).g;
 let tone=mix(.54,noise2(cell+vec2f(21.,93.)),show);
 let stripe=noise2(vec2f(ix,39.));
 let fired=.688+.317*tone+.139*stripe+.216*stain+.095*speckle;
 let dry=i.tint*fired*(1.+show*(.169*crown-.358*overlap-.084*daylight));
 let moss=ss(.587,.826,stain+.293*speckle)*(.398+.31*stripe);
 a=mix(dry,vec3f(.09,.104,.066),moss);
 let rainWash=.621*sat(G.climate.y)*(.476+.615*stain);
 a*=1.-rainWash*.281;
 roughness=.812-.299*rainWash-.09*speckle;
 let slope=vec2f(daylight*(.422+.72*crown),.163-.496*overlap);
 n=perturb(n,p,uv,vec3f(slope*show+.048*scratches(site*3.95,2).xy,1.),.83);
}else if(kind==155){
 let run=uv.x*10.23;
 let stripe=sin(run*2.*pi)*(1.-ss(.229,.785,fwidth(run)));
 let pits=tile(uv*vec2f(1.5,.617),5).g;
 let leak=tile(uv*vec2f(1.175,.295),4).g;
 let rust=ss(.631,.846,pits*.727+leak*.481+.031*stripe);
 let seam=ss(.962,.995,fract(.924*uv.x+.124));
 a=mix(i.tint*(.864+.331*leak+.081*stripe-.274*seam),vec3f(.291,.103,.037),rust);
 n=perturb(n,p,uv,vec3f(.62*stripe,.03*pits,1.),.779);
 roughness=.469+.297*rust+.113*pits;metal=.464-.238*rust;
}else if(kind==156){
 let ash=tile(site*.232,4).g;
 let fine=tile(site*.674,5).g;
 let repair=tile(site*.146,3).r;
 let dusty=tile(site*1.924,1).g;
 let seam=abs(fract(uv*vec2f(.744,.851))-.5);
 let fk=max(seam.x,seam.y);
 let trowel=ss(.482,.499,fk)*invs(.014,.111,max(fwidth(uv.x),fwidth(uv.y)));
 let damp=ss(.439,.693,ash*.787+repair*.333-.116*fine);
 a=i.tint*(.587+.413*ash+.208*fine+.202*dusty-.174*trowel);
 a=mix(a,vec3f(.076,.081,.065),.53*damp);
 n=perturb(n,p,site,scratches(site*.788,4),.149);
 roughness=.807-.21*damp*G.climate.y;
}else if(kind==157){
 let rim=tile(site*vec2f(4.702,1.238),5).g;
 let zinc=tile(site*2.78,4).g;
 a=i.tint*(.842+.218*rim+.223*zinc);
 metal=.652;roughness=.322+.308*rim;
 n=perturb(n,p,site,scratches(site*2.112,5),.069);
}
