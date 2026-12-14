fn drive(p:vec3f,id:i32,norm:bool)->vec3f{
 let k=(id-100)*2;let o=mechanisms[k];let spec=mechanisms[k+1];
 let axis=spec.xyz;let operation=i32(spec.w+.1);
 var theta=o.w*time();
 if(operation==1){theta=G.action.y*o.w;}
 if(operation==2){
  return p+axis*select(o.w*G.action.x,0.,norm);
 }
 if(operation==3){theta=G.action.z*o.w;}
 if(operation==4){return p+axis*select(o.w*G.action.w,0.,norm);}
 if(operation==6){theta=G.tales.x*o.w;}
 if(operation==7){theta=(.764*sin(2.177*time()+o.x)+.23*cos(1.419*time()+o.z))*o.w*(.671+.45*G.speed.x);}
  if(operation==5){theta+=.081*sin(time()*.793);}
 if(operation==8||operation==9){
  // A single moving plug anchors the coiled cord to the receiver. Falloff
  // around the other end keeps the jack seated in the payphone housing.
  let left=vec3f(-axis.z,0.,axis.x);let s=sat(G.tales.z);
  let k=smoothstep(0.,.48,s);
  let pickDelta=axis*o.w*s+left*(.316*s*s)+vec3f(0.,.097*k+.061*sin(pi*s),0.);
  if(operation==9){
   let hang=smoothstep(-.81,-.217,p.y-o.y)*smoothstep(-.17,.021,dot(p-o.xyz,axis));
   return p+select(pickDelta*hang,vec3f(0.),norm);
  }
  let q=select(p-o.xyz,p,norm);
  let a=.164*s;let c=cos(a);let h=sin(a);
  let v=q*c+cross(axis,q)*h+axis*dot(axis,q)*(1.-c);
  return select(v+o.xyz+pickDelta,v,norm);
 }
 if(operation>=20&&operation<=23){
    if(norm){return p;}
    let level=G.transit.x;
    let door=select(G.transit.y,G.transit.z,operation==21);
    let translate=select(0.,level*4.36,operation>=22);
    let slide=select(select(door,0.,operation==22),max(G.transit.y,G.transit.z),operation==23);
    return p+vec3f(0.,translate,0.)+axis*o.w*slide;
 }
 if(operation>=35&&operation<=38){
   let side=axis;let fore=vec3f(-side.z,0.,side.x);
   let reach=G.bite.y;let noodles=G.bite.x;
   let pinch=G.bite.z;let dunk=G.bite.w;
   let intoSauce=side*(.1615*dunk)+fore*(.1127*dunk)+vec3f(0.,.128*pinch-.025*dunk,0.);
   let lift=side*(.028*noodles)+fore*(.027*noodles)+vec3f(0.,.125*noodles,0.);
   if(operation==35){
     if(norm){return p;}
     let v=p-o.xyz;let h=sat(v.y/o.w);let flutter=.0085*sin(h*4.71-time()*8.626)*h*(1.-h);
     // Pin the hanging bight to the tips from first contact, including
     // the middle of the lift. The free remainder is tucked in the nest.
     let grip=ss(.86,.999,reach)*ss(.075,.125,v.y);
     let tension=.0249*grip*(1.-noodles)+.00249*ss(.119,.13,v.y)*grip;
     let q=o.xyz+vec3f(v.x,v.y*(.072+.928*noodles)-.031*(1.-noodles)+tension,v.z);
     return q+(side*(.028*h+flutter)+fore*(.027*h-.48*flutter))*noodles;
   }
   if(operation==37){
     let q=select(p-o.xyz,p,norm);
     let a=.569*pinch+.54*dunk;
     let v=q*cos(a)+cross(side,q)*sin(a)+side*dot(side,q)*(1.-cos(a));
     return select(v+o.xyz+intoSauce,v,norm);
   }
   if(operation==36 && reach<.791){
     // The shorter pair rests next to the long pair. Resolve each shaft in
     // its own cylindrical frame so the lacquer bands rotate with the tip.
     let up=vec3f(0.,1.,0.);
     let liveTip=side*(-.013)+up*(.002*o.w)+fore*(.0065*o.w);
     let tail=side*.243+up*(.107+.021*o.w)+fore*(.15+.011*o.w);
     let axis0=normalU(tail-liveTip);
     let horiz=normalU(cross(axis0,up));
     let vertical=cross(horiz,axis0);
     let rel=select(p-o.xyz-liveTip,p,norm);
     let k=ss(.018,.791,reach);
     let offset=side*(-.217+.00649*o.w)+fore*(.078+.0037*o.w)-up*.09851;
     let restAxis=normalU(-fore+side*(.095+.0121*o.w)+up*.0089);
     let held=normalU(mix(restAxis,axis0,k)+up*.41*sin(pi*k));
     let h1=normalU(cross(held,up));let v1=cross(h1,held);
     let scale=select(mix(.215/length(tail-liveTip),1.,k),1.,norm);
     let tip=mix(offset,liveTip+(side*.512+fore*.23+up*.209)*(1.-reach)+fore*o.w*(.025*(1.-reach)),k)
       +up*(.156*sin(pi*k));
     return h1*dot(rel,horiz)+v1*dot(rel,vertical)+held*(dot(rel,axis0)*scale)+select(o.xyz+tip,vec3f(0.),norm);
   }
   if(norm){return p;}
   let away=1.-reach;
   let fold=sat(dot(p-o.xyz,side)/.194);
   let opening=fore*o.w*(.025*away*(1.-fold));
   let slide=side*.512+fore*.23+vec3f(0.,.209,0.);
   // Park the eating pair completely outside the visible room when not in use.
   if(reach<.0003){return p-vec3f(0.,8.,0.);}
   if(operation==38){
    // Rotate the tips around the same axis as the parcel. The long ends
    // close about a fixed grip, without poking straight through the crust.
    let theta=.569*pinch+.54*dunk;
    let hold=sat((.243-dot(p-o.xyz,side))/.257);
    let jaw=(fore*(cos(theta)-1.)-vec3f(0.,sin(theta),0.))*.0274*o.w*hold;
    return p+away*slide+opening+intoSauce+jaw;
   }
   return p+away*slide+opening+lift;
 }
 if(operation==39||operation==40){
   if(norm){return p;}
   let side=axis; let fore=vec3f(-axis.z,0.,axis.x);
   let pinch=G.bite.z; let dunk=G.bite.w;
   let stain=G.taste.x;let drop=G.taste.y;
   let angle=.569*pinch+.54*dunk;
   let low=fore*(.0312*cos(angle)-.006*sin(angle))-vec3f(0.,.0312*sin(angle)+.006*cos(angle),0.);
   let moving=o.xyz+axis*(.1615*dunk)+fore*(.1127*dunk)+vec3f(0.,.128*pinch-.025*dunk,0.);
   let bead=G.taste.x*ss(.22,.67,pinch);
   if(bead<.003){return p-vec3f(0.,8.,0.);}
   let offset=p-o.xyz;
   let gather=bead*(.092+.908*ss(.31,.93,pinch));
   if(operation==39){
     let snap=1.-ss(.158,.346,drop);let l=offset.y;
     let size=mix(snap,1.,ss(-.009,-.002,l));
     return moving+low+vec3f(offset.x*size,l*(.24+.977*snap),offset.z*size)*gather;
   }
   let free=ss(.176,.872,drop);
   return moving+low+offset*gather-vec3f(0.,.0111*gather+.153*free*free,0.);
 }
 if(operation==41){
   if(norm){return p;}
   let seconds=G.meal.x*.572;
   let start=select(.015,.446,o.w>.5);
   let a=fract(o.w*2.);
   let s=(seconds-start-.022*a);
   if(s<=0.||s>.25){return p-vec3f(0.,6.,0.);}
   let speed=select(.48+.654*a,.284+.146*a,o.w>.5);
   return p+axis*(s*(.273+.246*a))+vec3f(0.,s*(speed-4.905*s),0.);
 }
 if(operation==30){return p+axis*select(o.w*G.meal.z,0.,norm);}
 if(operation==31){
  if(norm){return p;}
  let s=fract(time()*(3.46+.71*o.w)+o.w);
  let d=G.meal.z;
  let wet=G.meal.w;
  let h=max(.0,(p.y-o.y)+.259*d+.009);
  if(wet<.0005){return p-vec3f(0.,4.,0.);}
  return p+axis*(.266*d)+vec3f(0.,-h*s*s-.034*(1.-wet),0.);
 }
 if(operation==32){
  let z=sat(G.meal.x);let arc=4.*z*(1.-z);let angle=pi*z;
  let q=select(p-o.xyz,p,norm);
  let v=q*cos(angle)+cross(axis,q)*sin(angle)+axis*dot(axis,q)*(1.-cos(angle));
  return select(v+o.xyz+vec3f(.012*arc,.163*arc,.013*arc),v,norm);
 }
 if(operation==33){
  let a=sat(G.meal.x);
  theta=-(.28*sin(pi*sat(a*1.9))-.027*sin(pi*sat(a*2.-1.)));
 }
 if(operation==34){
  if(norm){return p;}
  let h=sin(time()*12.273+o.w*1.77+(p.x-o.x)*48.+(p.z-o.z)*44.);
  return p+vec3f(0.,.0039*h-.0017,0.);
 }
 if(operation==42){
   // First roll the hub in its axle frame. Rotate that frame around the
   // actual centre of the miniature without accumulating orientation error.
   let hub=select(o.xyz,vec3f(0.),norm);
   let spindle=select(vec3f(/* CLOCKWORK */),vec3f(0.),norm);
   let q=p-hub;let turn=G.table.w;
   let roll=-turn*(/* RATIO */);
   let rim=q*cos(roll)+cross(axis,q)*sin(roll)+axis*dot(axis,q)*(1.-cos(roll));
   let v=rim+hub-spindle;
   return spindle+vec3f(v.x*cos(turn)+v.z*sin(turn),v.y,v.z*cos(turn)-v.x*sin(turn));
 }
 if(operation==25){theta=G.table.w;}
 if(operation==26){theta=-G.table.w*o.w;}
 if(operation==24){return p+axis*select(G.table.z*o.w,0.,norm);}
 if(operation==12){theta=sin(time()*3.874)*o.w;}
 if(operation==10){theta=G.tales.w*sin(G.action.z)*o.w;}
 if(operation==11){return p+axis*select(o.w*G.tales.w*(.5-.5*cos(2.333333*G.action.z)),0.,norm);}
 let q=select(p-o.xyz,p,norm);let s=sin(theta);let c=cos(theta);
 let v=q*c+cross(axis,q)*s+axis*dot(axis,q)*(1.-c);
 return select(v+o.xyz,v,norm);
}
