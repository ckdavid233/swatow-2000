// One stationary sheet. No phase tracks the clock or a screen-space knob.
// The surface, its differential and the virtual capture camera share metres.
fn landingRay(p: vec3f, eye: vec3f) -> vec2f {
  let mid=vec3f(/* SILVER_CENTER */);
  let u=vec3f(/* SILVER_ACROSS */);
  let n=vec3f(/* SILVER_FRONT */);
  let basis=transpose(mat3x3f(u, vec3f(0.,1.,0.), n));
  let s=basis*(p-mid);
  let e=basis*(eye-mid);
  let delta=s-vec3f(e.xy,-e.z);
  let du=2.*(silverWaist*s.y-silverBow)*s.x;
  let dh=silverWave*silverFreq*cos(silverFreq*(s.y+silverPhase))+silverWaist*s.x*s.x;
  let reflected=reflect(normalU(s-e),normalU(vec3f(-du,-dh,1.)));

  // Intersect a local proxy for the landing, including the floor and
  // the depth of the centre newel. Repeatedly chasing the depth texture
  // would jump between the lamp and the wall through its thin wire ribs.
  let floorDistance=(s.y+silverLanding)/max(.001,-reflected.y);
  let frontDistance=(silverFlight-s.z)/max(.001,reflected.z);
  let flankDistance=(silverHalf-sign(reflected.x)*s.x)/max(.001,abs(reflected.x));
  let t=min(min(floorDistance,flankDistance),frontDistance);
  let rp=delta+reflected*max(.012,t);
  let slope=rp.xy/max(.031,rp.z);
  return (slope-G.mirrorClip.xy)*G.mirrorClip.zw*vec2f(.5,-.5)+.5;
}
