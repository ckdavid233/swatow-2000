import { additionalRoots } from '../architecture/canopy.js'
import {
  bankID,
  bar,
  block,
  bx,
  cap,
  clamp,
  ell,
  face,
  facings,
  frame,
  hypot,
  metal,
  source,
  stone,
} from '../core/geometry.js'
import { pier } from '../../materials/arcade.js'
import { lit, roadRail, sheet, textSign, whiteTile } from '../core/signs.js'
import { sag } from './furniture.js'
import { trace } from '../architecture/window-frame.js'

// 02.01–03 · Four crossarms in the main square, distribution lines disappear into side lanes.
const poles = [
  [-41.64, -19.51, 0.03, 8.69],
  [-24.97, -18.97, 0.035, 8.41],
  [-8.86, -27.62, 1.38, 8.35],
  [-8.72, -46.04, 1.54, 9.06],
  [1.782, -40.07, -1.53, 8.86],
  [6.58, -24.8, -1.64, 8.7],
  [22.89, -23.16, 0.16, 8.51],
  [45.075, -24.27, -0.09, 8.81],
  [37.95, -11.43, 3.12, 8.44],
  [24.07, -8.137, -2.14, 8.71],
  [23.216, 7.18, -1.71, 8.53],
  [40.101, 16.07, -2.32, 8.93],
  [15.846, 19.564, -2.966, 8.34],
  [0.974, 24.882, -2.836, 8.26],
  [-6.59, 42.93, -2.732, 8.817],
  [-11.761, 44.18, 1.71, 8.87],
  [-20.881, 11.673, 2.285, 8.67],
  [-37.24, -4.765, 3.11, 8.55],
  [-57.06, -5.222, 3.1, 8.67],
  [-58.78, -19.144, 0.022, 8.79],
]
const northLinks = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [12, 13],
  [13, 14],
  [13, 15],
  // The two end poles are behind the chords of the seven-facet façade.
  // Carry the span outside the windows via two offset wall brackets.
  [15, 20],
  [20, 21],
  [21, 16],
  [16, 17],
  [17, 18],
  [18, 19],
  [19, 0],
  [9, 6],
  [2, 5],
  [0, 17],
  [1, 16],
  [10, 12],
]
const erectPoles = () =>
  poles.map(([x, z, a, h], i) => {
    bankID(201, 'electric-poles')
    let f = frame(x, z, a)
    cap(f, 0, -0.016, 0, 0, h, 0, 0.15, 0.096, 0x938b78, pier, 14)
    cap(f, 0, 0, 0, 0, 0.88, 0, 0.19, 0.15, 0x645c4b, stone, 12)
    for (let y of [0.872, 1.422, 2.93, 3.592, 4.266, h - 1.59, h - 0.866, h - 0.431, h - 0.316]) {
      let rr = 0.167 - (0.051 * y) / h
      cap(f, 0, y, 0, 0, y + 0.046, 0, rr, rr, 0x4c4234, roadRail, 12)
    }
    bx(f, 0, h - 0.366, 0.127, 2.174, 0.122, 0.094, 0x635449, roadRail)
    for (let j of [-1, 1]) {
      bar(f, 0, h - 1.082, 0.079, j * 0.673, h - 0.402, 0.104, 0.025, 0x634d38, roadRail)
      bx(f, j * 0.811, h - 0.422, 0.137, 0.046, 0.211, 0.159, 0x504331, roadRail)
    }
    block(x, z, 0.218)
    bankID(202, 'electric-fittings')
    for (let m of [-1, -0.43, 0.43, 1]) {
      let w = m * 0.915
      bar(f, w, h - 0.335, 0.133, w, h + 0.106, 0.133, 0.019, 0x634d39, metal)
      for (let k = 0; k < 3; k++) {
        let y = h - 0.184 + 0.092 * k
        cap(f, w, y, 0.133, w, y + 0.076, 0.133, 0.081, 0.046, 0xb0b79f, whiteTile, 10)
        cap(f, w, y + 0.064, 0.133, w, y + 0.094, 0.133, 0.047, 0.039, 0x93a591, whiteTile, 10)
      }
    }
    if (i % 3 !== 1) {
      bx(f, 0, h - 2.636, 0.142, 0.076, 0.69, 0.093, 0x403d32, roadRail)
      bar(f, 0, h - 2.636, 0.142, 0, h - 2.018, 1.57, 0.044, 0x53615b, metal)
      bar(f, 0, h - 2.936, 0.128, 0, h - 2.342, 0.809, 0.022)
      bar(f, 0, h - 2.018, 1.568, 0, h - 2.039, 2.019, 0.041, 0x77756b, metal)
      ell(f(0, h - 2.11, 2.028), 0.216, 0.121, 0.394, 0x666557, sheet, f.a)
      ell(f(0, h - 2.171, 2.026), 0.188, 0.092, 0.364, 0xffd39b, lit, f.a)
      source(f(0, h - 2.307, 2.06), 0xffbd66, 13.6, 11.27, 'street')
    }
    if (i % 2 === 0) {
      bx(f, 0, 2.862, 0.185, 0.412, 0.619, 0.275, 0x565c51, roadRail)
      bx(f, 0, 2.89, 0.336, 0.356, 0.528, 0.037, 0x706555, sheet)
      bx(f, 0, 3.183, 0.205, 0.464, 0.037, 0.344, 0x5c5850, roadRail)
      for (let k = 0; k < 5; k++) bx(f, 0, 2.764 + k * 0.039, 0.363, 0.24, 0.012, 0.023, 0x252720, metal)
      for (let v of [-0.09, 0.078]) bar(f, v, 0.04, 0.113, v, 2.602, 0.147, 0.022, 0x4f483b, roadRail)
    }
    // Paper notices are tied to solid brackets and vary in height, yaw and condition.
    if (i % 3 === 0)
      face(
        f,
        0,
        1.864,
        0.147,
        0.192,
        0.293,
        textSign(
          ['修 伞\n换拉链', '修 单 车\n补 胎', '刻 章\n配匙', '出租\n单 间'][i % 4],
          0xb4ac81,
          0x37362b,
          'Swatow Kai',
          'card',
        ),
      )
    return f
  })

export function fitUtilities() {
  additionalRoots()
  const poleFrames = erectPoles(),
    wirePoles = poles.slice()
  for (const index of [2, 5]) {
    const [P, a] = facings.filter((f) => f[4])[index]
    const origin = frame(P[0], P[2], a),
      p = origin(-2.312, 8.414, 1.636)
    const f = frame(p.x, p.z, a)
    const h = 8.43
    wirePoles.push([p.x, p.z, a, h])
    poleFrames.push(f)
    bankID(202, 'electric-fittings')
    for (const y of [h - 0.159, h - 1.557]) {
      bx(origin, -2.31, y, 0.294, 0.16, 0.265, 0.278, 0x60503d, roadRail)
      bar(origin, -2.31, y, 0.311, -2.31, y, 1.671, 0.038, 0x55402c, roadRail)
      bar(origin, -2.31, y - 0.427, 0.284, -2.31, y, 1.336, 0.021, 0x614330, roadRail)
    }
    bar(f, 0, h - 1.657, 0, 0, h + 0.114, 0, 0.033, 0x584232, roadRail)
    bar(f, -1.008, h - 0.146, 0.137, 1.008, h - 0.146, 0.137, 0.04, 0x584232, roadRail)
    for (const u of [-0.915, -0.393, 0.393, 0.915]) {
      bar(f, u, h - 0.184, 0.133, u, h + 0.122, 0.133, 0.014, 0x5a493c, metal)
      for (let j = 0; j < 3; j++)
        cap(
          f,
          u,
          h - 0.077 + 0.059 * j,
          0.133,
          u,
          h - 0.015 + 0.059 * j,
          0.133,
          0.071,
          0.036,
          0xa5baa5,
          whiteTile,
          9,
        )
    }
  }
  bankID(203, 'distribution')
  for (let [l, m] of northLinks) {
    let a = poleFrames[l],
      b = poleFrames[m],
      p = wirePoles[l][3],
      q = wirePoles[m][3]
    let c = 0
    for (let [slot, drop, radius] of [
      [-0.915, 0.92, 0.014],
      [-0.393, 0.967, 0.0115],
      [0.393, 1.027, 0.0115],
      [0.915, 1.102, 0.013],
      [0, 0.786, 0.0225],
      [0.063, 1.292, 0.016],
    ]) {
      let y = ++c > 4 ? (l === 9 && m === 10 ? -0.53 : -1.49) : 0.072,
        from = a(slot, p + y, 0.133),
        to = b(slot, q + y, 0.133)
      sag(
        from,
        to,
        (l === 9 && m === 10 ? 0.49 : 1) *
          (drop + 0.214 * trace(m, l)) *
          clamp(from.distanceTo(to) / 17, 0.71, 1.78),
        radius,
        0x302d27,
      )
    }
  }
  for (let i = 0; i < poleFrames.length - 2; i++) {
    let f = poleFrames[i],
      P = f(0, poles[i][3] - 1.55, 0.153),
      K = facings
        .slice()
        .sort((a, b) => hypot(a[0][0] - P.x, a[0][2] - P.z) - hypot(b[0][0] - P.x, b[0][2] - P.z))[0]
    let local = frame(K[0][0], K[0][2], K[1])
    for (let x of [-1, 1])
      sag(
        P,
        local(K[2] * 0.427 * x, i === 9 || i === 10 ? 7.716 : 5.256, 0.164),
        0.419 + 0.35 * trace(i, x),
        0.012,
        0x3a352b,
      )
  }
}
