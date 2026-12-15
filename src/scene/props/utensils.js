import {
  cos,
  sin,
  PI,
  T,
  mesh,
  surface,
  tau,
  bar,
  pick,
  range,
  cap,
  metal,
  rod,
  solid,
  Fwd,
  block,
  bx,
  ell,
  exclude,
} from '../core/geometry.js'
import { claybowl, curtain, sheet } from '../core/signs.js'
import { tripe, porcelain, oldEnamel, cobalt, oxide, celadon, grains } from '../../materials/tableware.js'
import { wood } from '../../materials/arcade.js'

const polar = (f, x, y, z, R, a) => f(x + sin(a) * R, y, z + cos(a) * R)
function wheelRing(f, x, y, z, R, t, c = tripe, m = claybowl, n = 24, turns = 5) {
  const g = new T.TorusGeometry(R, t, turns, n)
  g.rotateX(PI / 2)
  let o = mesh(g, m, c)
  o.position.copy(f(x, y, z))
  return o
}
function lathe(f, x, y, z, list, c, m, n = 20) {
  let last = list.length - 1
  return surface(
    n,
    last,
    (a, b) => {
      let [r, j] = list[Math.round(b * last)]
      return polar(f, x, y + j, z, r, a * tau)
    },
    m,
    c,
    true,
  )
}
function bowl(f, x, y, z, R = 0.114, c = 0xf0e8d5, plate = false, small = 0) {
  const h = R * (plate ? 0.25 : 0.732)
  const p = [
    [0.005, 0],
    [0.365, 0],
    [0.37, 0.104],
    [0.43, 0.143],
    [0.58, 0.259],
    [0.757, 0.48],
    [0.961, 0.89],
    [1, 1],
    [0.93, 0.997],
    [0.873, 0.831],
    [0.682, 0.511],
    [0.444, 0.292],
    [0, 0.234],
  ].map(([r, j]) => [R * r, h * j])
  lathe(f, x, y, z, p, c, porcelain, 36)
  wheelRing(f, x, y + h * 0.914, z, R * 0.966, 0.0032, small ? oxide : cobalt, oldEnamel, 36, 5)
  return y + h
}
function enamel(f, x, y, z, R, h, c, m = oldEnamel) {
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.006, 0],
      [R * 0.69, 0],
      [R * 0.78, 0.014],
      [R * 0.88, 0.033],
      [R, h - 0.016],
      [R * 0.993, h],
      [R * 0.929, h],
      [R * 0.812, 0.035],
      [0.003, 0.029],
    ],
    c,
    m,
    30,
  )
  wheelRing(f, x, y + h, z, R * 0.99, 0.005, 0x294559, m, 21, 5)
}
function holder(f, x, y, z, number = 16) {
  enamel(f, x, y, z, 0.063, 0.142, pick([oxide, celadon, 0xc57a22]))
  let h = y + 0.114
  for (let j = 0; j < number; j++) {
    let a = j * 2.399,
      r = range(0.012, 0.046),
      u = sin(a),
      v = cos(a)
    bar(
      f,
      x + u * r,
      h,
      z + v * r,
      x + u * r * 1.54,
      h + range(0.128, 0.177),
      z + v * r * 1.5,
      0.0041,
      pick([0x612618, 0x9c4c20, 0x721a13, 0x49190e]),
      wood,
      5,
    )
  }
}
function sauce(f, x, y, z, k = 0) {
  let R = 0.042,
    h = range(0.122, 0.173)
  lathe(
    f,
    x,
    y,
    z,
    [
      [0, 0],
      [R, 0],
      [R, h],
      [0.016, h + 0.023],
      [0.015, h + 0.058],
      [0.005, h + 0.068],
    ],
    k ? 0x594726 : 0x772211,
    oldEnamel,
    13,
  )
  cap(f, x, y + h + 0.038, z, x, y + h + 0.067, z, 0.02, 0.021, k ? oxide : 0xc89031, sheet, 12)
  cap(
    f,
    x,
    y + 0.03,
    z,
    x,
    y + 0.094,
    z,
    R + 0.001,
    R + 0.001,
    pick([0xffebc4, 0xc49533, 0xc04921]),
    curtain,
    14,
  )
}
function tinpot(f, x, y, z, size = 1) {
  const lb = (j) => j.map((t) => t * size)
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.001, 0],
      [0.13, 0.005],
      [0.161, 0.041],
      [0.15, 0.177],
      [0.124, 0.19],
      [0.072, 0.207],
      [0.04, 0.223],
      [0, 0.223],
    ].map(lb),
    0xa69e87,
    metal,
    24,
  )
  cap(f, x, y + 0.213 * size, z, x, y + 0.238 * size, z, 0.019, 0.033, 0x2c2219, solid, 12)
  bar(
    f,
    x + 0.092 * size,
    y + 0.079 * size,
    z,
    x + 0.174 * size,
    y + 0.108 * size,
    z,
    0.046 * size,
    0xb6b0a5,
    metal,
    12,
  )
  cap(
    f,
    x + 0.159 * size,
    y + 0.09 * size,
    z,
    x + 0.233 * size,
    y + 0.203 * size,
    z,
    0.04 * size,
    0.021 * size,
    0xbab5a7,
    metal,
    12,
  )
  for (let i = 0; i < 13; i++) {
    let v = (i) =>
      f(x + 0.118 * size * cos((PI * i) / 13), y + (0.173 + 0.213 * sin((PI * i) / 13)) * size, z)
    rod(v(i), v(i + 1), 0.011 * size, i > 2 && i < 10 ? 0x322515 : 0xcfc5ae, metal, 1, 7)
  }
}
function stool(f, x, z, dir, y = 0.166, tilt = 0) {
  let g = Fwd(f, x, z, dir),
    h = y + 0.395,
    stain = pick([0xab2313, 0x922313, 0x226958, 0x872015, 0xbd3518, 0x69442e])
  bx(g, 0, h, 0, 0.345, 0.051, 0.342, stain, claybowl, true)
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let u = Fwd(g, 0.115 * i, 0.114 * j, 0.0)
      cap(u, 0, h - 0.001, 0, 0.035 * i, y, 0.034 * j, 0.034, 0.019, stain, claybowl, 6)
      bar(g, 0.141 * i, h - 0.019, 0.114 * j, 0.141 * i, h - 0.139, 0.115 * j, 0.014, stain, claybowl, 5)
    }
  for (let i of [-1, 1]) {
    bx(g, 0.137 * i, h - 0.071, 0, 0.024, 0.098, 0.269, stain, claybowl)
    bx(g, 0, h - 0.059, 0.137 * i, 0.256, 0.079, 0.02, stain, claybowl)
    for (let a of [0, 0.027]) bx(g, 0, h - 0.041 - a, 0.144 * i, 0.108, 0.02, 0.01, 0x532416, solid)
  }
  let p = g(0, 0, 0)
  block(p.x, p.z, 0.219)
}
function supper(f, x, z, a, size = 0.808, redTable = false) {
  let g = Fwd(f, x, z, a),
    y = 0.912,
    u = size / 2
  bx(g, 0, y, 0, size, 0.066, size, redTable ? oxide : 0xbd9668, redTable ? oldEnamel : wood, true)
  bx(g, 0, y - 0.071, 0, size - 0.068, 0.094, size - 0.069, 0x784025, wood)
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      bx(g, (u - 0.067) * i, (y + 0.16) / 2, (u - 0.066) * j, 0.061, y - 0.161, 0.059, 0x5e3621, wood)
  y += 0.033
  holder(g, -u + 0.084, y, -u + 0.11, 13)
  for (let i = 0; i < 2; i++) sauce(g, -u + 0.223 + i * 0.11, y, -u + 0.094, i)
  const meat = bowl(g, 0.084, y, 0.14, 0.122)
  cap(g, 0.084, meat - 0.021, 0.14, 0.084, meat - 0.018, 0.14, 0.095, 0.098, 0xa67939, claybowl, 20)
  for (let i = 0; i < 6; i++) {
    let a = i * 2.399
    ell(
      g(0.084 + 0.066 * sin(a), meat - 0.022, 0.14 + 0.066 * cos(a)),
      0.02,
      0.019,
      0.018,
      i % 2 ? 0x988065 : 0xdfc5a0,
      grains,
      a,
    )
  }
  for (let i = 0; i < 2; i++)
    bar(
      g,
      -0.046,
      meat + 0.003,
      0.166 + i * 0.011,
      0.236,
      meat + 0.003,
      0.095 + i * 0.011,
      0.004,
      0x4c1f12,
      wood,
      6,
    )
  exclude(g, size, size)
}
export { bowl, enamel, holder, lathe, polar, sauce, stool, supper, tinpot, wheelRing }
