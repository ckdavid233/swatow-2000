import { asUnit } from '../core/units.js'
import { fishLantern } from '../props/goldfish.js'
import { geometrySeed } from '../core/geometry.js'
import { Fwd, bar, bx, cap, ell, metal, surface } from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { oldLime } from '../architecture/relief.js'
import { whiteTile } from '../core/signs.js'
import { mercury, hansom, aggregate } from '../../materials/department.js'
import { STAIR as d } from '../../shared/department.js'
import { glass, silverDepth } from '../../shared/silvering.js'
import { fluorescent } from './lights.js'
import { hall } from './layout.js'
import { wallFrieze } from './ornament.js'

const w = glass.width,
  h = glass.height,
  y = d.mirrorY,
  brass = 0x997a4d
const floor = d.high,
  green = 0x3d6859,
  cream = 0xcec6aa
// A framed opening with real returns so the silver can roll into and out
// of the wall. The dado terminates at the jambs instead of covering the glass.
function niche(g) {
  const edge = w / 2 + 0.06
  const under = y - h / 2 - 0.045,
    over = y + h / 2 + 0.047
  const slab = (u, x, l, r) => bx(g, (x + u) / 2, (l + r) / 2, -0.044, x - u, r - l, 0.202, 0xd8cdb3, oldLime)
  slab(-d.half, -edge, 0.15, 8.15)
  slab(edge, d.half, 0.15, 8.15)
  slab(-edge, edge, 0.15, under)
  slab(-edge, edge, over, 8.15)
  bx(g, 0, y, -0.194, 2 * edge, h + 0.109, 0.112, 0x373129, wood)
  for (let s of [-1, 1]) {
    const size = d.half - edge
    const x = (s * (d.half + edge)) / 2
    bx(g, x, floor + 0.55, 0.062, size, 1.1, 0.029, 0xb2bc9f, whiteTile)
    for (let [v, dh, dz, tint] of [
      [0.071, 0.142, 0.048, 0x506056],
      [0.986, 0.027, 0.035, green],
      [1.087, 0.047, 0.049, green],
      [1.125, 0.029, 0.059, cream],
    ]) {
      bx(g, x, floor + v, 0.068, size, dh, dz, tint, aggregate)
    }
    // The side walls return into the same skirting. No tiling behind glass.
    const length = d.landing - d.mirrorZ - 0.078
    const u = s * (d.half - 0.05),
      z = 0.078 + length * 0.5
    const carry = (a, b, xx, shade, material) => {
      const pos = (q, t) => {
        const dh = a + t * (b - a),
          q1 = s < 0 ? q : q * Math.min(1, (4.537 - floor - dh) / d.rise)
        return g(xx, floor + s * q1 * d.rise + dh, d.landing - d.mirrorZ + q1 * (d.foot - d.landing))
      }
      // Real return down the inclined wall, ending just below the upper banister.
      surface(29, 6, pos, material, shade)
    }
    bx(g, u, floor + 0.55, z, 0.031, 1.1, length, 0xb1bb9c, whiteTile)
    carry(-0.033, 1.101, u - s * 0.0155, 0xb1bb9c, whiteTile)
    // Thin grout beds on the ceramic wainscot.
    wallFrieze(g, s, edge, u, length)
    const tile = 0.162
    for (let r = 1; r <= 6; r++) {
      const Y = floor + 0.002 + r * tile
      bx(g, u - s * 0.0158, Y, z, 0.0017, 0.0029, length, 0x858674, aggregate)
      bx(g, x, Y, 0.0775, size, 0.0029, 0.0018, 0x858674, aggregate)
    }
    for (let j = 1; j < length / tile; j++)
      bx(g, u - s * 0.0156, floor + 0.568, 0.078 + j * tile, 0.0016, 0.837, 0.0029, 0x868774, aggregate)
    for (let j = 1; j < size / tile; j++)
      bx(g, s * (edge + j * tile), floor + 0.568, 0.0774, 0.0029, 0.837, 0.0016, 0x868774, aggregate)
    for (let [v, dh, dz, tint] of [
      [0.071, 0.142, 0.048, 0x506056],
      [0.986, 0.027, 0.035, green],
      [1.087, 0.047, 0.049, green],
      [1.125, 0.029, 0.059, cream],
    ]) {
      bx(g, u, floor + v, z, dz, dh, length, tint, aggregate)
      carry(v - dh / 2, v + dh / 2, u - s * dz * 0.5, tint, aggregate)
    }
  }
}
function beading(g) {
  const W = w / 2,
    H = h / 2
  for (let sign of [-1, 1]) {
    // Thin, dark backing in the reveal. The innermost glazing bead follows
    // the polished cylinder along both vertical edges.
    const x = sign * W
    bx(g, x + sign * 0.032, y, -0.004, 0.066, h + 0.081, 0.17, 0x503528, wood)
    bx(g, sign * (W + 0.062), y, 0.072, 0.042, h + 0.166, 0.054, 0x70452b, wood, true)
    bx(g, sign * (W + 0.036), y, 0.083, 0.017, h + 0.137, 0.017, brass, hansom)
    bx(g, sign * (W + 0.083), y, 0.073, 0.011, h + 0.162, 0.024, 0x422d25, wood)
    surface(
      2,
      108,
      (a, b) => {
        let v = (b - 0.5) * h
        return g(x - sign * 0.004, y + v, silverDepth(x, v) + 0.003 + a * (0.078 - silverDepth(x, v)))
      },
      hansom,
      0x796442,
    )
    for (let j = 0; j < 5; j++) {
      const yy = y + (j / 4 - 0.5) * (h - 0.073)
      const xx = sign * (W + 0.061)
      cap(g, xx, yy, 0.096, xx, yy, 0.102, 0.0068, 0.0056, 0x987c55, hansom, 12)
      bar(g, xx - 0.004, yy - 0.001, 0.102, xx + 0.004, yy + 0.001, 0.102, 0.00072, 0x322a25, metal, 5)
    }
    const Y = y + sign * H
    bx(g, 0, Y + sign * 0.031, -0.003, w + 0.018, 0.075, 0.172, 0x533525, wood)
    bx(g, 0, Y + sign * 0.063, 0.072, w + 0.139, 0.044, 0.054, 0x6b442f, wood, true)
    bx(g, 0, Y + sign * 0.035, 0.084, w + 0.076, 0.018, 0.021, brass, hansom)
    bx(g, 0, Y + sign * 0.085, 0.073, w + 0.168, 0.011, 0.024, 0x442c26, wood)
  }
  bx(g, 0, y - H - 0.093, 0.077, w + 0.193, 0.039, 0.122, 0x615140, aggregate, true)
}
function lamp(g) {
  const H = y + h / 2 + 0.321
  for (let s of [-1, 1]) {
    const x = 0.452 * s
    bx(g, x, H + 0.086, 0.096, 0.066, 0.162, 0.073, 0xc4bda8, metal, true)
    bx(g, x, H + 0.11, 0.194, 0.037, 0.043, 0.172, 0x949483, metal)
    ell(g(x, H + 0.142, 0.136), 0.008, 0.008, 0.005, brass, hansom, g.a)
  }
  fluorescent(g, 0, H, 0.249, 1.169, 0, H + 0.139, 3.67, 0xffefd1, 0.79)
  // Narrow enamel reflector and daylight-coloured end caps.
  bx(g, 0, H + 0.116, 0.262, 1.293, 0.024, 0.201, 0xcac5ae, metal)
  bx(g, 0, H + 0.083, 0.353, 1.295, 0.052, 0.02, 0xb3ad9b, metal)
}
function landingInlay(g) {
  const depth = d.landing - d.mirrorZ
  const Y = floor + 0.001
  for (let s of [-1, 1]) {
    for (let [shift, b, tint] of [
      [0, 0.039, 0x635f4c],
      [0.071, 0.013, 0x977150],
    ]) {
      const W = d.half - 0.181 - shift,
        z0 = 0.241 + shift,
        z1 = depth - 0.118 - shift
      bx(g, 0, Y, s > 0 ? z1 : z0, 2 * W, 0.004, b, tint, aggregate)
      bx(g, W * s, Y, (z0 + z1) / 2, b, 0.004, z1 - z0, tint, aggregate)
    }
  }
}
export function landingMirror() {
  const g = Fwd(hall, d.x, d.mirrorZ)
  niche(g)
  surface(
    62,
    142,
    (u, v) => {
      const x = (u - 0.5) * w,
        dy = (v - 0.5) * h
      return g(x, y + dy, silverDepth(x, dy))
    },
    mercury,
    0xffffff,
  )
  beading(g)
  lamp(g)
  landingInlay(g)
  // A festival prop with a visible suspension. The stair and the mirror
  // see the very same moving lamp; there is no second fish in the reflection.
  const saved = geometrySeed.seed
  geometrySeed.seed = 2739
  const X = d.x - 0.037,
    Z = d.landing + 0.299,
    H = 4.102,
    scale = 1.244
  asUnit('hall-fish', () => fishLantern(hall, X, H, Z, scale, 0.219))
  const thread = H + 0.974 * scale
  bar(hall, X, thread, Z, X, 8.432, Z, 0.0032, 0x583725, wood, 7)
  cap(hall, X, 8.427, Z, X, 8.477, Z, 0.031, 0.051, 0x8e7052, hansom, 13)
  geometrySeed.seed = saved
}
