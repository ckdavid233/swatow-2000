struct TaskLights{vp:array<mat4x4f,2>,metaData:vec4f}
@group(0) @binding(17) var taskDepth:texture_depth_2d_array;
@group(0) @binding(18) var<uniform> task:TaskLights;
fn workShadow(p:vec3f,n:vec3f,no:u32,cosine:f32,hash:f32,fallback:f32)->f32{
 let kind=G.table.x;
 if(kind<1.5||kind!=task.metaData.w||G.screen.y>.5||cosine<.011){return fallback;}
 let radius=task.metaData.z;
 let first=no==u32(task.metaData.x);
 if(!first&&no!=u32(task.metaData.y)){return fallback;}
 let j=select(1,0,first);
 let m=task.vp[j]*vec4f(p+n*(.00023+.00049*(1.-cosine)),1.);
 let uv=posToUV(m);
 let edge=max(abs(uv.x-.5),abs(uv.y-.5));
 let z=m.z/m.w;
 if(edge>.499||m.w<=0.||z<=0.||z>=1.){return fallback;}
 let dims=vec2f(textureDimensions(taskDepth));
 let bias=.000115+.00029*(1.-cosine);
 let theta=6.283185*hash;
 let x=vec2f(cos(theta),sin(theta));let y=vec2f(-x.y,x.x);
 // Search for blockers in the immediate neighbourhood. A lamp filament
 // subtends a larger angle under the splash of oil than at the pan's lip.
 var gap=0.;var hit=0.;
 for(var k=0;k<7;k++){
  let b=taps[k];let scan=(x*b.x+y*b.y)*8.72;
  let value=textureLoad(taskDepth,vec2i(clamp(uv*dims+scan,vec2f(0.),dims-1.)),j,0);
  if(value<z-bias){gap+=z-value;hit+=1.;}
 }
 let width=(1.89+clamp(gap/max(.5,hit)*136.5,.0,13.3))/dims.x;
 var visible=0.;
 for(var k=0;k<12;k++){
  let a=taps[k];
  visible+=textureSampleCompareLevel(taskDepth,blocker,uv+width*(a.x*x+a.y*y),j,z-bias);
 }
 return mix(.071+.929*visible/12.,fallback,ss(.41,.5,edge));
}
