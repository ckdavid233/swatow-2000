// A circular meniscus is intersected before the shaded surface in the bowl.
// Transmittance depends on the length of the segment through the stock, so
// the submerged spoon, fish cake and porcelain remain visible at different depths.
fn stockBetween(p:vec3f,v:vec3f,shaded:vec3f)->vec3f{
  let c=vec3f(/* BOWL_CENTRE */);
  let rel=p-c;
  if(abs(rel.x)>.093 || abs(rel.z)>.093 || rel.y>.0007 || rel.y< -.046 || v.y<.033){return shaded;}
  let lengthInStock=max(0.,-rel.y)/v.y;
  let surfacePt=rel.xz+v.xz*lengthInStock;
  let radius=length(surfacePt);
  let mask=invs(.0882,.0897,radius)*invs(.0,.0007,rel.y);
  if(mask<.002){return shaded;}
  let gold=vec3f(.257,.169,.083);
  let decay=exp(-lengthInStock*vec3f(16.7,22.45,31.1));
  let soup=shaded*decay+gold*(1.-decay);
  // Pinhead-size oil discs drift almost imperceptibly across the surface.
  let tc=surfacePt*171.+vec2f(time()*.036,sin(time()*.7)*.062);
  let id=floor(tc);let rand=noise2(id+vec2f(-2.91,.33));
  let mid=vec2f(.28)+vec2f(noise2(id),noise2(id+59.))*.44;
  let b=fract(tc)-mid;let r=length(b);
  let diameter=mix(.059,.288,rand*rand);
  let rings=invs(.002,.036,abs(r-diameter));
  let density=ss(.264,.65,rand);
  let sheen=density*invs(diameter-.011,diameter+.023,r);
  let edge=ss(.084,.089,radius);
  let wave=surfacePt*94.+time()*.097;
  let gn=vec2f(sin(wave.x+wave.y*.44),cos(wave.y-wave.x*.33));
  let bumps=gn*.008+.027*b*density-.196*surfacePt*edge;
  let n=normalU(vec3f(bumps.x,1.,bumps.y));
  let spec=reflect(-v,n);
  let strip=ss(.69,.782,spec.y)*invs(.08,.135,abs(spec.x+.185*spec.z+.097));
  let fresnel=.034+.70*pow(1.-sat(dot(n,v)),4.8);
  let layer=mix(soup,vec3f(.515,.312,.109),.314*sheen);
  let highlight=vec3f(.901,.794,.603)*(.024+.151*strip+.311*density*rings*sat(.57+b.y*2.62)+.126*edge);
  return mix(shaded,layer*(1.-fresnel)+highlight+fresnel*vec3f(.72,.69,.53),mask);
}
