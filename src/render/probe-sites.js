import { fromHall } from '../shared/department.js'
import { foodPoint } from '../shared/food-streets.js'

// Single source of truth for both the render origins and the box projection.
// A close shop should not reflect a car or a tree from another block.
const mobile = (pos, radius, size = [6.7, 12.72, 8.81]) => ({
  pos,
  radius,
  size,
  low: 0.031,
  high: 13.96,
  interior: false,
})
const room = (pos, radius, size, low, high) => ({ pos, radius, size, low, high, interior: true })
export const sites = [
  mobile([-18.359, 1.126, 0.256], 3.33),
  mobile([-33.784, 1.401, -6.765], 3.33),
  mobile([-22.79, 1.417, -23.64], 3.66, [4.1, 5.04, 4.26]),
  mobile([26.851, 1.296, 269.638], 4.184),
  mobile([22.435, 1.151, -12.548], 3.851),
  mobile([-8.129, 1.498, -55.731], 3.907),
  mobile([-46.517, 1.556, -6.091], 4.185),
  room(fromHall(-0.841, 1.681, -8.217), 5.81, [7.124, 4.16, 7.92], 0.192, 4.327),
  room(fromHall(-7.565, 1.673, -12.85), 6.493, [7.183, 4.16, 7.64], 0.192, 4.327),
  room(fromHall(8.462, 6.108, -12.16), 5.726, [6.79, 3.85, 6.37], 4.553, 8.437),
  room(fromHall(-1.369, 6.089, -11.402), 10.278, [10.7, 3.85, 10.898], 4.553, 8.437),
  room(fromHall(7.656, 1.731, -12.933), 6.184, [6.94, 4.16, 7.71], 0.192, 4.327),
  room(fromHall(-2.591, 1.748, -13.212), 3.573, [4.318, 4.17, 4.811], 0.193, 4.329),
]
for (const [name, x, z, range] of [
  ['aixi', -1.743, -0.307, 2.307],
  ['aixi', 1.761, -1.157, 3.45],
  ['aixi', 1.231, -5.812, 4.62],
  ['shangping', 0.481, 0.361, 2.081],
  ['shangping', -1.056, 1.69, 2.432],
  ['shangping', 0.148, -4.587, 4.64],
]) {
  sites.push(room(foodPoint(name, x, 1.591, z), range, [4.32, 3.546, 3.391], 0.12, 3.963))
}
const num = (x) => Number(x).toFixed(6)
const array = (values) =>
  'array<vec4f,' +
  values.length +
  '>(' +
  values.map((v) => 'vec4f(' + v.map(num).join(',') + ')').join(',') +
  ')'
export function siteShader() {
  const count = sites.length,
    first = sites.findIndex((k) => k.interior)
  const office = sites.map(({ pos: [x, , z], low, high, radius }, i) => {
    const candidate =
      'dot(p.xz-vec2f(' + num(x) + ',' + num(z) + '),p.xz-vec2f(' + num(x) + ',' + num(z) + '))'
    return (
      'if(p.y>=' +
      num(low - 0.013) +
      '&&p.y<' +
      num(high) +
      '&&' +
      candidate +
      '<' +
      num(radius * radius) +
      '){return ' +
      i +
      ';}'
    )
  })
  // Smallest capture regions are most specific, e.g. the brass lift surround.
  const order = sites.map((_, i) => i).sort((a, b) => sites[a].radius - sites[b].radius)
  return [
    'const probeLast=' + String(count - 1) + ';',
    'const indoorProbe=' + String(first) + ';',
    'fn province(p:vec3f)->i32{' + order.map((i) => office[i]).join('\n') + 'return -1;}',
    'fn probeDirection(p:vec3f,ray:vec3f,cell:i32)->vec3f{',
    ' let origins=' + array(sites.map((k) => [...k.pos, k.low])) + ';',
    ' let sizes=' + array(sites.map((k) => [...k.size, k.high])) + ';',
    ' let k=clamp(cell,0,probeLast); let origin=origins[k].xyz;',
    ' let plane=select(origin-sizes[k].xyz,origin+sizes[k].xyz,ray>vec3f(0.));',
    ' let y=select(origins[k].w,sizes[k].w,ray.y>0.);',
    ' let hit=(vec3f(plane.x,y,plane.z)-p)/select(vec3f(.0001),ray,abs(ray)>vec3f(.0001));',
    ' let dist=min(min(hit.x,hit.z),hit.y);',
    ' return normalU((p-origin)+ray*max(.18,dist));',
    '}',
  ].join('\n')
}
