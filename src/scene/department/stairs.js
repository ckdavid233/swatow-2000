import { Fwd, bankID, bar, bx, cap, cos, ell, face, PI, rod, sin, source, surface } from '../core/geometry.js'
import { wood } from '../shops/assignments.js'
import { oldLime } from '../architecture/relief.js'
import { whiteTile, textSign, roadRail, lit } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { mercury, hansom, aggregate } from '../../materials/department.js'
import { STORE, STAIR } from '../../shared/department.js'
import { hall } from './layout.js'

// Two stone flights turn around a brass-and-timber handrail. The wall at
// half height carries an actual reflected view of the landing and the hall.
const d = STAIR,
  inner = d.x,
  terrazzo = 0xaea793,
  sierra = 0x75402a,
  brass = 0xa68550
const t = d.tread,
  rise = d.rise / d.steps
const brown = 0x674332
function newel(f, x, y, z) {
  for (let [r, a, b] of [
    [0.108, 0, 0.094],
    [0.082, 0.096, 0.138],
    [0.064, 0.132, 0.881],
    [0.099, 0.868, 0.947],
    [0.071, 0.946, 1.082],
  ])
    cap(f, x, y + a, z, x, y + b, z, r, r, sierra, wood, 10)
  cap(f, x, y + 1.023, z, x, y + 1.078, z, 0.083, 0.088, brass, hansom, 16)
  ell(f(x, y + 1.114, z), 0.097, 0.105, 0.097, sierra, wood)
}
function flight(right) {
  const f = hall,
    cx = inner + (right ? 1 : -1) * d.half * 0.5,
    w = d.half - 0.086
  const height = (k) => (right ? STORE.level2 - (k - 0.5) * rise : STORE.level1 + (k + 0.5) * rise)
  for (let k = 0; k < d.steps; k++) {
    const z = d.foot - (k + 0.5) * t
    const y = height(k + 0.5)
    bx(f, cx, (y + STORE.level1) / 2 - 0.018, z, w, y - STORE.level1 - 0.03, t + 0.002, 0xb9af96, aggregate)
    bx(f, cx, y - 0.027, z, w + 0.007, 0.055, t + 0.038, terrazzo, aggregate)
    for (let i = 0; i < 3; i++) {
      const Z = z + (right ? -1 : 1) * (t * 0.5 - 0.009 - 0.017 * i)
      bx(f, cx, y + 0.002, Z, w - 0.056, 0.004, 0.007, 0x776551, hansom)
    }
    for (let s of [-1, 1]) {
      let x = cx + s * (w / 2 - 0.044)
      bx(f, x, y + 0.024, z, 0.052, 0.056, t + 0.008, 0x74624f, aggregate)
      let low = height(k) + 0.163
      for (let j = 0; j < 2; j++) {
        let Z = z + t * (0.246 - 0.482 * j)
        bar(f, x, y + 0.024, Z, x, height(k + 0.248 + j * 0.482) + 0.985, Z, 0.0145, 0x514b41, roadRail, 7)
        cap(f, x, y + 0.081, Z, x, y + 0.154, Z, 0.025, 0.016, brass, hansom, 9)
      }
      const pos = (a, h) => f(x, height(k + a) + h, d.foot - t * (k + a))
      const diamond = [
        [0.12, 0.533],
        [0.5, 0.734],
        [0.88, 0.533],
        [0.5, 0.335],
        [0.12, 0.533],
      ]
      for (let n = 1; n < diamond.length; n++)
        rod(pos(...diamond[n - 1]), pos(...diamond[n]), 0.009, brass, hansom, 1, 6)
    }
  }
  for (let s of [-1, 1]) {
    const x = cx + s * (w / 2 - 0.044)
    for (let h of [0.231, 0.834, 0.953, 1.012]) {
      let R = h > 0.99 ? 0.047 : h > 0.94 ? 0.025 : 0.016
      bar(
        f,
        x,
        height(0) + h,
        d.foot,
        x,
        height(d.steps) + h,
        d.landing,
        R,
        h > 0.98 ? sierra : 0x5c5145,
        h > 0.98 ? wood : roadRail,
        12,
      )
    }
    newel(f, x, right ? STORE.level2 : STORE.level1, d.foot + 0.012)
    newel(f, x, d.high, d.landing)
  }
}
function plasterCrown(f, z, y, w) {
  bx(f, 0, y, z, w + 0.121, 0.09, 0.209, 0x7d4f31, wood)
  bx(f, 0, y + 0.061, z, w + 0.174, 0.044, 0.199, 0xd6b57b, hansom)
  bx(f, 0, y + 0.103, z, w + 0.261, 0.044, 0.229, 0x4e3023, wood)
  for (let j = -9; j <= 9; j++) bx(f, (j * w) / 20, y - 0.053, z + 0.022, 0.056, 0.084, 0.107, 0x946443, wood)
  for (let i of [-1, 1]) {
    const path = [
      [0.03, 0.124],
      [0.241, 0.406],
      [0.536, 0.329],
      [0.772, 0.178],
      [0.963, 0.197],
      [1.074, 0.317],
      [1.162, 0.232],
      [1.092, 0.186],
    ]
    splineTube(
      path.map(([x, h]) => f(i * x, y + h, z)),
      0.029,
      brass,
      hansom,
      24,
      7,
    )
  }
}
function landingMirror() {
  const g = Fwd(hall, d.x, d.mirrorZ),
    w = 2.614,
    h = 2.123,
    y = d.mirrorY
  bx(g, 0, 4.173, -0.174, 2 * d.half, 7.855, 0.19, 0xcbbea5, oldLime)
  bx(g, 0, d.high + 0.241, -0.031, 4.16, 0.489, 0.083, 0x688675, whiteTile)
  for (let s of [-1, 1]) {
    bx(g, s * (w * 0.5 + 0.103), y, 0.007, 0.219, h + 0.227, 0.137, 0x563329, wood)
    bx(g, s * (w * 0.5 + 0.058), y, 0.081, 0.057, h + 0.179, 0.059, brass, hansom)
    bx(g, s * (w * 0.5 + 0.162), y, 0.084, 0.039, h + 0.149, 0.045, 0x92664a, wood)
    bx(g, 0, y + s * (h * 0.5 + 0.081), 0.055, w + 0.136, 0.167, 0.139, 0x79462f, wood)
    bx(g, 0, y + s * (h * 0.5 + 0.023), 0.105, w + 0.062, 0.046, 0.041, brass, hansom)
    for (let i = 0; i < 8; i++) {
      let ypos = y + (i / 7 - 0.5) * h
      ell(g(s * (w * 0.5 + 0.106), ypos, 0.079), 0.013, 0.013, 0.008, 0xb99659, hansom, g.a)
    }
  }
  // The physical surface bulges and recedes. Its reflected ray is displaced by
  // the curvature of the silver backing in the low-roughness lighting pass.
  surface(
    40,
    48,
    (u, v) => g(w * (u - 0.5), y + (v - 0.5) * h, 0.013 + 0.039 * cos((u - 0.5) * 2 * PI) * sin(v * PI * 2)),
    mercury,
    0xffffff,
  )
  plasterCrown(g, 0.059, y + h * 0.5 + 0.134, w + 0.189)
  bx(g, 0, y - h * 0.5 - 0.108, 0.056, w + 0.442, 0.086, 0.309, brown, wood, true)
  let plate = textSign('哈 哈 镜', '#316152', '#f0d493', 'STKaiti', 'small')
  bx(g, 0, y + h * 0.5 + 0.414, 0.069, 1.148, 0.312, 0.153, 0xb09355, hansom, true)
  face(g, 0, y + h * 0.5 + 0.414, 0.15, 1.083, 0.263, plate)
  for (let s of [-1, 1]) {
    let x = s * 1.739
    bx(g, x, y + 0.302, 0.011, 0.139, 0.38, 0.176, 0x653a26, wood)
    for (let k = 0; k < 3; k++) bar(g, x, y + 0.239, 0.103, x, y + 0.41, 0.312, 0.023, brass, hansom, 9)
    ell(g(x, y + 0.529, 0.319), 0.139, 0.215, 0.139, 0xffe8ba, lit, g.a)
    cap(g, x, y + 0.289, 0.32, x, y + 0.427, 0.32, 0.067, 0.152, brass, hansom, 18)
    source(g(x, y + 0.506, 0.529), 0xffce92, 1.327, 3.74, 'globe')
  }
}
export function buildStairs() {
  bankID(103, 'department')
  const w = 2 * d.half,
    z = (d.back + d.landing) / 2,
    l = d.landing - d.back
  bx(hall, d.x, d.high / 2, z, w, d.high - 0.096, l, 0xc4b698, oldLime)
  bx(hall, d.x, d.high - 0.041, z, w, 0.08, l + 0.012, terrazzo, aggregate)
  bx(
    hall,
    d.x + 0.512,
    (STORE.level2 + STORE.level1) / 2,
    d.foot - 0.084,
    0.934,
    STORE.level2 - STORE.level1,
    0.161,
    0xd0c0a3,
    oldLime,
  )
  for (let s of [-1, 1]) {
    const x = d.x + s * (d.half + 0.027)
    bx(hall, x, 2.38, (d.back + d.foot) * 0.5, 0.134, 4.432, d.foot - d.back, 0xd0c1a4, oldLime)
    const z0 = (d.back + d.foot) * 0.5
    for (let t = 0; t <= 24; t++) {
      let Z = d.back + ((d.foot - d.back) * t) / 24
      bar(hall, x, STORE.level2, Z, x, STORE.level2 + 0.953, Z, 0.015, 0x3e423e, roadRail)
    }
    bx(hall, x, STORE.level2 + 0.975, z0, 0.093, 0.089, d.foot - d.back, 0x784431, wood)
  }
  for (let k = 0; k < 12; k++)
    bar(
      hall,
      d.x - d.half + 0.156 * k,
      STORE.level2,
      d.foot,
      d.x - d.half + 0.156 * k,
      STORE.level2 + 0.973,
      d.foot,
      0.015,
      brass,
      hansom,
    )
  bx(hall, d.x - d.half * 0.517, STORE.level2 + 1.015, d.foot, d.half - 0.017, 0.079, 0.099, sierra, wood)
  // The upper flight begins behind an enclosed spandrel, never an open fall.
  bx(hall, d.x + d.half * 0.5, 2.328, d.foot - 0.058, d.half - 0.084, 4.336, 0.137, 0xb6ac96, oldLime)
  flight(false)
  flight(true)
  landingMirror()
}
