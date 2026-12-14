@group(0) @binding(1) var map:texture_2d_array<f32>;
@group(0) @binding(2) var sampleLinear:sampler;
@group(0) @binding(3) var contamination:texture_2d_array<f32>;
@group(0) @binding(4) var repeated:sampler;
struct GlassV {
 @builtin(position) pixel:vec4f,
 @location(0) p:vec3f,
 @location(1) normal:vec3f,
 @location(2) uv:vec2f,
 @location(3) @interpolate(flat) code:u32
}
@vertex fn autoGlass(@location(0) p:vec3f,@location(1) norm:vec4f,@location(2) uv:vec2f,@location(4) id:u32)->GlassV {
 var pos=G.vp*vec4f(p,1.);
 let stage=i32((id>>10u)&2047u);
 if((G.misc.z>.001&&G.misc.z<.93)||(inspect()>0&&inspect()<600&&inspect()<stage)){pos=vec4f(0.,0.,-1.,1.);}
 return GlassV(pos,p,norm.xyz,uv,id>>21u);
}
@fragment fn shine(i:GlassV)->@location(0) vec4f{
 let view=normalU(G.eye.xyz-i.p);
 var n=normalU(i.normal);
 if(dot(n,view)<0.){n=-n;}
 let area=clamp(province(i.p),0,probeLast);
 let dirty=textureSample(contamination,repeated,i.uv*.87,5).r;
 let rain=select(G.climate.y,0.,area>=indoorProbe);
 let grain=textureSample(contamination,repeated,i.uv*vec2f(4.27,1.613),4).xy;
 let beads=ss(.39,.515,grain.x*.47+grain.y*.39)*rain;
 let flow=vec3f(grain.x-.52,grain.y-.37,.01);
 let nh=normalU(n+flow*(.019+.136*beads));
 let r=reflect(-view,nh);
 let q=polarFace(probeDirection(i.p,r,area));
 var image=textureSampleLevel(map,sampleLinear,q.xy,i32(q.z)+area*6,0.).rgb;
 let d=dot(view,n);
 let fres=.073+.817*pow5(1.-sat(d));
 let high=pow(max(0.,dot(r,G.sun.xyz)),510.)*G.sun.w;
 let lamp=G.climate.z;
 let color=vec3f(.012,.023,.022)*(.26+.81*G.refine.z);
 let store=i.code==29u;
 let op=clamp(select(.22,.089,store)+.501*fres+.085*beads+.045*dirty,0.,.989);
 let add=select(.16,.088,store)+.711*fres;
 var surface=color+(image*mix(vec3f(.798,.886,.828),vec3f(.962),fres)+G.key.rgb*high)*add+.019*beads;
 if(area>=indoorProbe){
    surface*=.689+.087*dirty;
    surface+=vec3f(.896,.797,.582)*pow(sat(1.-abs(r.y-.582)*3.67),35.)*.037;
 }
 if(inspect()==602){return vec4f(n*.5+.5,1.);}
 if(inspect()==603){return vec4f(.062,.091,.107,1.);}
 if(inspect()==604){return vec4f(.013,.013,.013,1.);}
 if(inspect()==601){return vec4f(.318,.309,.297,.847);}
 if(inspect()==1003||inspect()==1001||inspect()==1006){return vec4f(0.,0.,0.,.135);}
 return vec4f(surface,op);
}
