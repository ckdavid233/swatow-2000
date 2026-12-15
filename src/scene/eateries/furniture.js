import { Fwd, PI, bx, bar, contact, ell, surface, sin, range, exclude, block } from '../core/geometry.js'
import { lathe, wheelRing, holder } from '../props/utensils.js'
import { wood } from '../../materials/arcade.js'
import { curtain, roadRail, sheet } from '../core/signs.js'
import { glazed, brothwear, speckle } from '../../materials/cookshop.js'
import { splineTube } from '../core/lettering.js'
import { tabletopRack, tabletopJar, riceBowl, chopsticks } from './place-setting.js'

// Small steel folding tables, hand-linked braces and injection moulded stools.
const steel = 0xaaa89c
const paint = [0xb14b32, 0x9a747e, 0xaf9e73, 0x4d8888, 0x77918b, 0xe2b9a2, 0x768693, 0xb37958]
export function lowStool(f, x, z, angle, g, tint = 2, H = 0.369) {
  const q = Fwd(f, x, z, angle)
  const c = paint[tint % paint.length],
    y = g + H
  // Rolled lip around a finger hole, a gently dished top and flared legs.
  lathe(
    q,
    0,
    y,
    0,
    [
      [0.023, -0.029],
      [0.02, -0.003],
      [0.017, 0.001],
      [0.021, 0.004],
      [0.102, 0.005],
      [0.129, 0.003],
      [0.136, -0.006],
      [0.141, -0.041],
      [0.139, -0.056],
      [0.136, -0.058],
      [0.133, -0.053],
      [0.128, -0.017],
      [0.102, -0.011],
      [0.026, -0.011],
    ],
    c,
    glazed,
    23,
  )
  for (let i = 0; i < 4; i++) {
    let p = Fwd(q, 0, 0, PI * 0.5 * i + PI * 0.25)
    surface(
      5,
      4,
      (u, v) => {
        let h = g + (H - 0.029) * v,
          side = u - 0.5
        return p(
          side * (0.051 + 0.062 * v ** 3),
          h,
          0.176 - 0.062 * v - 0.163 * side * side * (0.27 + 0.453 * v),
        )
      },
      glazed,
      c,
    )
    for (let s of [-1, 1]) bar(p, s * 0.023, g, 0.166, s * 0.051, y - 0.034, 0.087, 0.00574, c, glazed, 5)
    bx(p, 0, g + 0.008, 0.164, 0.054, 0.016, 0.026, c, glazed)
    bx(p, 0, y - 0.034, 0.112, 0.112, 0.049, 0.028, c, glazed)
    contact(p(0, g + 0.005, 0.169), 0.114, 0.118, p.a, 0.413)
  }
  let pos = q(0, 0, 0)
  block(pos.x, pos.z, 0.157)
}
function foldingBase(f, top, g, w, d) {
  for (let j of [-1, 1]) {
    let z = d * 0.334 * j
    for (let s of [-1, 1]) {
      let layer = z + 0.0166 * s
      let x = w * 0.363 * s
      bar(f, -x, g + 0.014, layer, x, top - 0.043, layer, 0.0146, steel, brothwear, 10)
      bar(f, -x, g + 0.002, layer, -x + 0.031 * s, g + 0.048, layer, 0.016, 0x403528, roadRail, 10)
      bar(f, x, top - 0.046, layer, x, top - 0.047, -layer, 0.0121, steel, brothwear)
      bx(f, x, top - 0.03, layer, 0.072, 0.032, 0.047, 0x595746, brothwear)
      ell(f(x, top - 0.043, layer), 0.016, 0.017, 0.017, steel, brothwear)
    }
    bar(
      f,
      0,
      (g + top) * 0.5 - 0.017,
      z - 0.041,
      0,
      (g + top) * 0.5 - 0.017,
      z + 0.041,
      0.019,
      0xc5ac7f,
      brothwear,
      12,
    )
  }
  for (let s of [-1, 1]) {
    let x = w * 0.217 * s
    bar(
      f,
      x,
      g + (top - g) * 0.173,
      -d * 0.348,
      x,
      g + (top - g) * 0.173,
      d * 0.348,
      0.00971,
      steel,
      brothwear,
      7,
    )
  }
}
export function table(f, coord, g, kind = 0, width = 0.842, depth = 0.676) {
  const [x, y, z, a] = coord,
    q = Fwd(f, x, z, a)
  if (kind === 0) {
    bx(q, 0, y - 0.022, 0, width, 0.043, depth, 0xa9754c, wood)
    bx(q, 0, y - 0.026, 0, width + 0.005, 0.0129, depth + 0.006, 0x835a36, brothwear)
    for (let i of [-1, 1]) bx(q, i * width * 0.5, y - 0.011, 0, 0.008, 0.02, depth, 0x996341, wood)
    foldingBase(q, y, g, width, depth)
    exclude(q, width, depth)
  } else {
    let R = width * 0.5
    lathe(
      q,
      0,
      y,
      0,
      [
        [0, -0.036],
        [R * 0.966, -0.036],
        [R, -0.026],
        [R, -0.004],
        [R - 0.006, 0],
        [0.021, 0],
        [0, 0],
      ],
      kind === 1 ? 0xb1766d : 0x9c402a,
      kind === 1 ? speckle : wood,
      52,
    )
    wheelRing(q, 0, y - 0.029, 0, R - 0.001, 0.0034, 0x794a2c, brothwear, 47, 4)
    foldingBase(q, y, g, width * 0.804, width * 0.806)
    let pos = q(0, 0, 0)
    block(pos.x, pos.z, R * 0.932)
  }
  contact(q(0, g + 0.004, 0), width * 1.236, depth * 1.282, q.a, 0.172)
  return q
}
export function diningGroup(f, x, z, g, i, circular = false) {
  let y = g + (circular ? 0.684 : 0.724)
  let q = table(
    f,
    [x, y, z, 0.163 * sin(i * 2.7)],
    g,
    circular ? (i % 2 === 0 ? 2 : 1) : 0,
    circular ? 0.741 : 0.956,
    0.754,
  )
  for (let [j, x0, z0] of [
    [1, 0.497, 0.095],
    [2, -0.601, -0.039],
    [3, -0.072, -0.492],
    [4, 0.091, 0.553],
  ]) {
    if ((i + j) % 4 === 2) continue
    lowStool(q, x0 * (circular ? 0.917 : 1.133), z0, range(-0.9, 1.19), g, i + j, 0.352 + 0.013 * (j % 2))
  }
  if (i % 2 === 1) {
    holder(q, 0.211, y, -0.146, 18)
    tabletopRack(q, 0.013, y, -0.217, 0.16)
  } else if (i % 3 === 0) {
    riceBowl(q, -0.108, y, -0.031, 0.098, 0xe7e3d9, 0x436c67, 20)
    chopsticks(q, 0.041, y, 0.034, -0.165)
    tabletopJar(q, 0.184, y, -0.079, 2)
  } else {
    let t = Fwd(q, -0.128, 0.116, 0.314)
    bx(t, 0, y + 0.055, 0, 0.174, 0.111, 0.103, 0x996040, wood, true)
    bx(t, 0, y + 0.112, 0, 0.092, 0.003, 0.021, 0x3c291a, sheet)
    surface(
      11,
      4,
      (u, v) =>
        t(
          (u - 0.5) * (0.083 + 0.014 * v),
          y + 0.112 + v * (0.028 + 0.019 * sin(PI * u)),
          0.018 * sin(4 * PI * u) + v * v * 0.016,
        ),
      curtain,
      0xeee6dc,
    )
  }
}
export function blueGas(f, x, z, g, c = 0x2e748d) {
  const q = Fwd(f, x, z, 0.11)
  lathe(
    q,
    0,
    g,
    0,
    [
      [0.087, 0.003],
      [0.155, 0],
      [0.159, 0.069],
      [0.128, 0.091],
      [0.169, 0.122],
      [0.182, 0.165],
      [0.183, 0.618],
      [0.164, 0.651],
      [0.09, 0.69],
      [0.05, 0.694],
      [0.025, 0.699],
    ],
    c,
    brothwear,
    29,
  )
  for (let y of [0.072, 0.361, 0.627, 0.789])
    wheelRing(q, 0, g + y, 0, y > 0.7 ? 0.119 : y < 0.1 ? 0.161 : 0.183, 0.0075, c, brothwear, 30, 5)
  bar(q, 0, g + 0.67, 0, 0, g + 0.764, 0, 0.022, 0x997038, brothwear, 11)
  bar(q, -0.054, g + 0.736, 0, 0.052, g + 0.736, 0, 0.011, 0x947239, brothwear)
  for (let s of [-1, 1]) bx(q, s * 0.104, g + 0.723, -0.02, 0.021, 0.127, 0.081, c, brothwear)
  splineTube(
    [
      q(0.047, g + 0.736, 0),
      q(0.194, g + 0.656, 0.028),
      q(0.256, g + 0.168, 0.062),
      q(0.411, g + 0.067, 0.064),
      q(0.497, g + 0.421, -0.099),
    ],
    0.0114,
    0x3d3126,
    roadRail,
    20,
    6,
  )
  contact(q(0, g + 0.002, 0), 0.443, 0.415, q.a, 0.41)
}
