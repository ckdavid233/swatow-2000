// The film is staged on the very same geometry as the walk. All heights
// are in metres. Each octagonal roof, including its ties, drum, tiles and
// terminal, descends as a rigid assembly. The arches are revealed at their
// real heights in a separate pass, without compressing window proportions.
fn roofSection(k:i32)->bool{
 return (k>=35 && k<=38);
}
fn pavilionPart(k:i32)->bool{
 return k==1 || k==2 || k==19 || roofSection(k);
}
fn assemblyPosition(p:vec3f,k:i32,layer:i32)->vec3f{
 let step=G.misc.z;
 if(k==2){
   let seated=ss(.032,.171,step);
   return p-vec3f(0.,1.47*(1.-seated),0.);
 }
 if(k==1 || k==19){
   let lift=ss(.128,.292,step);
   return p-vec3f(0.,6.56*(1.-lift),0.);
 }
 if(roofSection(k)){
   let tier=select(f32(k-35),0.,k==38);
   let last=.412+tier*.102;
   let t=sat((step-last+.183)/.183);
   let fall=1.-t*t*(3.-2.*t);
   let inertia=.073*sin(17.7*max(0.,step-last))*invs(last,last+.052,step);
   let dy=(10.1+1.25*tier)*fall-inertia;
   let theta=fall*(.097+.024*tier);
   let dir=vec2f(cos(theta),sin(theta));
   let x=dot(p.xz,vec2f(dir.x,-dir.y));
   let z=dot(p.xz,dir.yx);
   return vec3f(x,p.y+dy,z);
 }
 if(k==21){return p;}
 if(layer>=301 || layer==106){
   let s=ss(.586,.792,step);
   return vec3f(p.x,p.y-(1.-s)*13.,p.z);
 }
 return p;
}
fn assemblyClipped(p:vec3f,id:u32)->bool{
 let k=i32(id>>21u);let layer=i32((id>>10u)&2047u);
 let step=G.misc.z;
 if(pavilionPart(k)){return false;}
 if(layer<=101){return false;}
 if(k==21){return p.y>6.788*ss(.556,.762,step);}
 if(layer>=301 || layer==106){return step<.586;}
 if(step>.833){return false;}
 let arc=length(p.xz);
 if(G.table.x>.5){
  // The streets already read as cutaway blocks on the first frame.
  // A building's true section is unveiled along the axes of the radial plan.
  let course=.096*sin(p.x*.083+p.z*.109)+.067*ss(24.,81.,arc);
  let stories=4.32+27.81*ss(-.037+course,.469+course,step);
  let services=select(0.,.065,layer==105);
  return p.y>stories-services;
 }
 let front=.338+ss(13.,66.,arc)*.114+.053*sin(.102*p.x+.041*p.z);
 let delay=select(.0,.036,layer==105);
 let cutoff=-1.87+39.*ss(front+delay,front+delay+.329,step);
 return p.y>cutoff;
}
