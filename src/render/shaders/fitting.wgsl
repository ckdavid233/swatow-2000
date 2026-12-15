// A small prefix table maps the original global vertex index into two
// vec4s for an occurrence. Both the sun and camera use this function, so
// a roof casts a moving shadow and a missing wall casts none.
@group(0) @binding(9) var<storage,read> sheet:array<u32>;
fn pageAt(q:u32)->vec4f {
 return bitcast<vec4f>(vec4u(sheet[q],sheet[q+1u],sheet[q+2u],sheet[q+3u]));
}
fn mount(rest:vec3f,id:u32)->vec4f{
 if(G.table.x<1.5 || G.misc.z<=0. || G.misc.z>.966){return vec4f(rest,1.);}
 let pointer=sheet[id];
 let c=pageAt(pointer);
 let offset=G.misc.z-c.w;
 if(offset<=0.){return vec4f(rest,-10001.);}
 let part=pageAt(pointer+4u);
 if(offset>=part.x){return vec4f(rest,1.);}
 let l=offset/part.x;
 let u=l*l*l*(l*(l*6.-15.)+10.);
 let gap=1.-u;
 let method=i32(part.y);
 let span=part.z;
 let h=part.w;
 var p=rest;
 var plane=1.;
 let d=rest-c.xyz;
 if(method<=2){
    // Clip at the actual masonry height, preserving all window proportions.
    let a=select(select(d.z,d.x,method==1),d.y,method==0);
    let cut=mix(l,u,.43);
    plane=(cut-.5)*span-a;
    p.y+=gap*h;
 }else if(method==4){
    // Assemble every bracket and tile in the same octagonal local frame.
    let angle=.104*gap;
    let cs=cos(angle);let sn=sin(angle);
    let base=c.y-1.57;
    plane=p.y-(base+4.6*invs(0.,.41,l));
    p=vec3f(dot(d.xz,vec2f(cs,-sn))+c.x,p.y+h*gap,dot(d.xz,vec2f(sn,cs))+c.z);
 }else if(method==7){
    // A plate enters along the gap between the soup and the chopsticks.
    // Its rim and foot stay rigid and never intersect the table.
    p+=gap*vec3f(-.175,h,-.413);
    p.y+=.035*sin(pi*u);
 }else if(method==8){
    // Lower the entire paper lantern on its suspension. Keep both halves
    // and all the fins in the same frame, including their moving shadow.
    p.y+=h*gap;
 }else if(method==9){
    // Grow a complete grouping from its plan, then settle it with gravity.
    let extent=.747*span*ss(.0,.49,l);
    plane=extent-length(d.xz);
    p.y+=h*gap;
 }else if(method==10){
    // Flexible postcard slides flat under the open die. The leading edge
    // touches the blotter first; spine and perforation have identical motion.
    p.x+=-.061*gap+.015*sin(pi*u);
    p.z+=.452*gap;
    p.y+=gap*(h+.114*d.z)+.00228*sin(pi*u);
 }else{
    let arc=mix(1.-l,gap,.696);
    let right=select(.0,1.,method==5);
    let far=select(.0,1.,method==6);
    let delivery=h*vec3f(right*gap,arc*arc*.318+gap*.682,far*gap);
    // A complete dish (including the seeds and glaze) settles on the table
    // in its own frame. The delivery cut is tangent to its travel direction.
    let side=select(select(d.z,d.x,method==5),d.y,method==3);
    let edge=ss(0.,.47,l);
    plane=(edge-.5)*span+side;
    p+=delivery;
 }
 return vec4f(p,plane);
}
