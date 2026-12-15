import {
  Fwd,
  PI,
  bar,
  cap,
  cos,
  ell,
  mechanize,
  range,
  rod,
  sin,
  source,
  surface,
  tau,
  up,
} from '../core/geometry.js'
import { paper, hansom, bakelite } from '../../materials/department.js'
import { wood } from '../../materials/arcade.js'
import { roadRail, curtain } from '../core/signs.js'
import { splineTube, circularStrip } from '../core/lettering.js'
import { hall } from './layout.js'
import { oldEnamel } from '../../materials/tableware.js'

// Mid-autumn window display. Ribbed paper and translucent cellophane share
// a warm internal bulb, hand-tied wire and unequal tassels.
const cord = 0x5d3b25,
  verm = 0xb02b1a,
  trim = 0xd09353
function fringe(f, x, top, z, length) {
  bar(f, x, top, z, x, top - 0.044, z, 0.0037, cord, curtain, 6)
  ell(f(x, top - 0.043, z), 0.013, 0.017, 0.013, trim, hansom)
  for (let i = -4; i <= 4; i++) {
    let r = i * 0.0017
    bar(
      f,
      x + r * 0.5,
      top - 0.059,
      z,
      x + r * 2 + 0.019,
      top - length + 0.009 * cos(i * 6),
      z + 0.011,
      0.0022,
      i % 2 ? verm : trim,
      curtain,
      5,
    )
  }
}
function roundLantern(g, x, h, z, R, c) {
  const body = (u, v) => {
    let a = u * tau,
      b = PI * v
    let radius = R * (0.35 + 0.65 * Math.pow(Math.max(0, sin(b)), 0.728)) * (0.967 + 0.033 * Math.cos(12 * a))
    return g(x + sin(a) * radius, h + R * 1.07 * cos(b), z + cos(a) * radius)
  }
  surface(48, 20, body, paper, c)
  for (let j = 0; j < 12; j++) {
    const a = (j + 0.5) / 12
    splineTube(
      Array.from({ length: 11 }, (_, k) => body(a, k * 0.1)),
      0.0032,
      trim,
      hansom,
      14,
      4,
    )
  }
  for (let t of [-1, 1]) {
    const Y = h + t * R
    cap(g, x, Y - 0.026, z, x, Y + 0.026, z, R * 0.394, R * 0.392, 0x70502a, hansom, 20)
  }
  fringe(g, x, h - R * 1.09, z, R * 1.137)
}
function fish(f, x, h, z, a, col) {
  const g = Fwd(f, x, z, a)
  const tail = (s, t, k) =>
    g(
      0.219 + 0.19 * s - 0.043 * s * s * sin(PI * t),
      h + 0.009 + 0.105 * (t - 0.5) + s * (0.292 * k + 0.085 * (t - 0.5)),
      0.027 * cos(PI * t) * k + 0.039 * sin(PI * s),
    )
  for (let k of [-1, 1]) {
    surface(6, 6, (s, t) => tail(s, t, k * 0.527), paper, 0xd94627)
    for (let t of [0, 0.52, 1])
      splineTube(
        [0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => tail(v, t, k * 0.527)),
        0.0035,
        trim,
        hansom,
        12,
        4,
      )
  }
  const skin = (u, v) => {
    let b = PI * u,
      r = 0.153 * (0.336 + 0.677 * Math.max(0, sin(b)) ** 0.616)
    return g(-0.248 + u * 0.496, h + r * cos(tau * v) * 1.037, r * 0.668 * sin(tau * v))
  }
  surface(24, 24, skin, paper, col)
  for (let j = 0; j <= 8; j++)
    splineTube(
      Array.from({ length: 21 }, (_, k) => skin(j / 8, k / 20)),
      0.0029,
      0xc58648,
      hansom,
      20,
      4,
    )
  for (let k = 0; k < 6; k++)
    splineTube(
      Array.from({ length: 10 }, (_, j) => skin(j / 9, k / 6)),
      0.0023,
      trim,
      hansom,
      11,
      4,
    )
  for (let t of [-1, 1]) {
    ell(g(-0.151, h + 0.027, 0.098 * t), 0.038, 0.038, 0.016, 0xe8d397, oldEnamel, g.a)
    ell(g(-0.157, h + 0.028, 0.111 * t), 0.021, 0.021, 0.008, 0x2f221a, bakelite, g.a)
    ell(g(-0.164, h + 0.038, 0.119 * t), 0.005, 0.006, 0.002, 0xf7dca3, oldEnamel, g.a)
    if (t === 1)
      surface(
        4,
        4,
        (s, v) => g(-0.066 + 0.231 * s, h + 0.136 + 0.084 * v * (1 - 0.85 * s), 0.025 * s),
        paper,
        0xe48423,
      )
    surface(
      5,
      4,
      (s, v) => g(-0.057 + 0.138 * s + 0.034 * v, h - 0.038 - 0.057 * v, t * (0.079 + 0.089 * v + 0.043 * s)),
      paper,
      0xe78421,
    )
  }
  circularStrip(Fwd(g, -0.248, 0, -PI / 2), 0, h, 0, 0.04, 0.049, 0.007, verm, oldEnamel, 19, 5)
  fringe(g, 0, h - 0.149, 0, 0.204)
}
export function festoon() {
  for (let [x, z, h, n, gap, a] of [
    [0.046, -2.943, 8.38, 8, 1.197, 0.013],
    [9.833, -13.997, 8.392, 4, 1.103, 0.036],
    [-1.648, -5.503, 4.28, 5, 1.163, 0],
  ]) {
    const f = Fwd(hall, x, z, a)
    const line = (u) => f((u - 0.5) * gap * n, h - 0.263 - 0.471 * sin(u * PI), 0.027 * sin(tau * u))
    splineTube(
      Array.from({ length: 13 }, (_, k) => line(k / 12)),
      0.0068,
      cord,
      roadRail,
      22,
      5,
    )
    for (let s of [0, 1]) rod(line(s), f((s - 0.5) * gap * n, h + 0.138, 0), 0.007, cord, roadRail, 1, 6)
    for (let k = 0; k < n; k++) {
      let u = (k + 0.5) / n,
        X = (u - 0.5) * n * gap,
        Y = line(u).y - range(0.344, 0.575)
      let color = [0xcf4721, 0xdd892e, 0xd54629, 0xc4742c][k % 4]
      const fin = (k === 1 || k === 4 || k === 6) && h > 6
      const R = range(0.133, 0.202)
      rod(line(u), f(X, Y + 0.149, 0), 0.0028, cord, roadRail, 1, 5)
      let close = mechanize(f(X, Y + 0.24, 0), up, 0.126 + 0.096 * sin(k + z), 7)
      if (fin) fish(f, X, Y, 0, 0.52 * cos(k), color)
      else roundLantern(f, X, Y, 0, R, color)
      close()
      if (fin || k % 3 === 0) source(f(X, Y - 0.291, 0.183), 0xffac5a, 0.479, 1.761, 'globe')
    }
  }
}
