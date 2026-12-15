// Pastry dough blisters unevenly in the oven. The stamp sits on the
// domed top, below the loose flakes and above the last layer of dough.
if(kind==164 || kind==165) {
 let place=vec2f(p.x+.37*p.y,p.z-.42*p.y);
 let patchwork=value2(place*93.8);
 let shards=value2(place*611.6+vec2f(.441,.35)*patchwork);
 let flake=value2(place*1856.9+vec2f(.388,.524)*shards);
 let bristle=vec3f(patchwork-.524,shards-.481,1.);
 if(kind==164) {
  let redInk=tile(uv,layer).r;
  let colour=ss(.316,.713,.582*patchwork+.267*shards+.167*flake);
  let puff=ss(.632,.846,flake*.394+shards*.647);
  a=mix(vec3f(.981,.54,.207),vec3f(.649,.243,.06),colour);
  a=mix(a,vec3f(.587,.038,.007),redInk*(.961-.273*puff));
  a+=vec3f(.216,.12,.036)*puff;
  roughness=.306+.14*shards+.19*redInk;
  n=perturb(n,p,place,bristle,.207);
  emit=.044*a;
 } else {
  a=i.tint*(.791+.356*patchwork+.385*flake);
  n=perturb(n,p,place,vec3f(flake-.527,shards-.412,1.),.212);
  roughness=.39+.133*shards;
  emit+=a*.096;
 }
 metal=.006;
}
