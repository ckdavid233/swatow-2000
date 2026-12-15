// A measured elevation for the opening seconds of a build. It uses the
// original positions for THIS sample of the lens and excludes later props.
// Only normals and distances are stored. No colour or history is copied.
struct Projection {
 @builtin(position) clip:vec4f, @location(0) n:vec3f, @location(1) p:vec3f
}
@vertex fn survey(v:Vertex)->Projection{
 let n=(v.ids>>10u)&2047u;
 let part=v.ids>>21u;
 let interior=G.table.x==8.||G.table.x==9.;
 let outer=G.table.x==7.||G.table.x==11.;
 let remote=n>=200u && !(interior && n>=401u&&n<=405u);
 let street=n==101u&&part!=2u;
 let background=n==107u || (outer&&n==106u);
 var clip=G.vp*vec4f(v.position,1.);
 if(street||remote||background||part>=100u){clip=vec4f(0.,0.,-1.,1.);}
 return Projection(clip,v.normal.xyz,v.position);
}
@fragment fn draft(i:Projection)->@location(0) vec4f{
 let pt=i.p.xz;
 let code=i32(G.table.x);
 let d=distance(G.eye.xyz,i.p);
 var keep=d<62.;
 if(code==2){keep=distance(pt,vec2f(16.,255.))<15.7;}
 if(code==3){keep=i.p.x> -51. && i.p.x< -9. && i.p.z< -16. && i.p.z> -41.;}
 if(code==4){keep=i.p.x> -.89 && i.p.x<16. && abs(i.p.z+79.25)<9.;}
 if(code==7){keep=distance(pt,vec2f(-20.,24.))<26.2;}
 if(code==8||code==9){keep=d<22.;}
 if(!keep){discard;}
 // The elevation is drawn a storey ahead of the solids. A whole finished
 // facade must never flash into the first few frames.
 let highest=select(select(15.,7.7,code==3||code==4||code==8||code==9),29.6,code==7);
 let edge=select(i.p.x,i.p.z,code==4||code==9);
 let rise=.0118*cos(edge*.38);
 let sweep=ss(.001+rise,.446+rise,G.misc.z);
 if(i.p.y>highest*mix(sweep,G.misc.z,.137)+select(.69,1.872,code==8||code==9)){discard;}
 return vec4f(normalU(i.n),d);
}
