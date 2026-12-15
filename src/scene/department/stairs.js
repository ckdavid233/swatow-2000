import { asUnit } from '../core/units.js'
import { bankID, bar, bx, cap, ell, rod } from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { roadRail } from '../core/signs.js'
import { landingMirror } from './landing.js'
import { hansom, aggregate } from '../../materials/department.js'
import { STORE, STAIR } from '../../shared/department.js'
import { hall } from './layout.js'
import { oldLime } from '../architecture/window-frame.js'

// Two stone flights turn around a brass-and-timber handrail. The wall at
// half height carries an actual reflected view of the landing and the hall.
const d = STAIR,
  inner = d.x,
  terrazzo = 0xaea793,
  sierra = 0x75402a,
  brass = 0xa68550
const t = d.tread,
  rise = d.rise / d.steps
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
  asUnit('hall-frame', () => landingMirror())
}
