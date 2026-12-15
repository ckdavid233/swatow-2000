fn wheeling(p:vec3f, n:vec3f, isNormal:bool)->vec3f{
  let k=round(p.x);
  let local=p-vec3f(k,21.,0.);
  let t=time()+G.taste.z;
  let seed=8.967*k;
  let omega=.401+.031*sin(seed)+.021*cos(k*3.4);
  let phase=omega*t+k*.118+.314*sin(seed*7.215)+select(.0,1.127,k>7.5);
  let r=16.12+2.26*cos(13.967*k)+1.814*sin(.376*t+.76*k);
  let h=19.513+2.477*sin(k*4.33)+1.906*sin(.631*t+seed)+.823*cos(t+.239*k);
  let pos=vec3f(r*cos(phase),h,r*sin(phase));
  // Right is radial, forward is tangent. A short run of beats gives way to a glide.
  let right=vec3f(cos(phase),0.,sin(phase));
  let forward=vec3f(-sin(phase),0.,cos(phase));
  let glide=ss(-.16,.61,sin(2.791*t+k*8.23));
  let beat=(40.337+1.987*sin(seed))*t+.372*k;
  let extent=abs(local.x);
  let bend=ss(.094,.231,extent);
  let sweep=glide*.183+(1.-glide)*(.151+.798*sin(beat-.516*bend))-.127*bend;
  let tilt=.327+.194*sin(phase+k)+.109*sin(2.331*t+k);
  let joint=ss(.017,.045,extent)*sign(local.x)*sweep;
  let theta=joint+tilt;
  let q=select(local,n,isNormal);
  let wing=q.x*cos(theta)-q.y*sin(theta);
  let up=q.x*sin(theta)+q.y*cos(theta);
  let xyz=right*wing+vec3f(0.,up,0.)+forward*q.z;
  return select(pos+xyz,xyz,isNormal);
}
