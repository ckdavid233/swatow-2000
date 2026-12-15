import { asUnit } from '../core/units.js'
import {
  Fwd,
  bar,
  bx,
  cap,
  cos,
  sin,
  ell,
  range,
  r,
  sqrt,
  tau,
  mechanize,
  up,
  exclude,
  surface,
} from '../core/geometry.js'
import { lathe, wheelRing, tinpot, holder } from '../props/utensils.js'
import { wood } from '../../materials/arcade.js'
import { board } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { brothwear, oil, ironPan, seared, fried } from '../../materials/cookshop.js'
import { riceBowl, vapour, tabletopJar } from './place-setting.js'
import { SHANG } from '../../shared/food-streets.js'
import { cake, basket } from './wumiguo.js'
import { cookingCounter } from './boiler.js'

function blade(g, y) {
  function metalLip(u, v, t = 0) {
    let edge = 2 * u - 1
    return g(
      (u - 0.5) * (0.096 - 0.023 * v - 0.019 * v ** 5),
      y + 0.00233 + 0.00343 * edge * edge + 0.022 * v * v + 0.001411 * t,
      0.065 - 0.155 * v - 0.00791 * edge ** 4 * (1 - v) ** 4 + 0.0081 * edge ** 2 * v ** 4,
    )
  }
  surface(23, 15, (u, v) => metalLip(u, v), brothwear, 0x837867)
  surface(23, 15, (u, v) => metalLip(u, v, -1), brothwear, 0x746b5d)
  for (let j of [0, 1]) {
    surface(22, 2, (u, v) => metalLip(u, j, -v), brothwear, 0xb2a58c)
    surface(15, 2, (u, v) => metalLip(j, u, -v), brothwear, 0xab9e81)
  }
  // Old scraping marks, a folded lip and a short socket on the blade.
  for (let j = 0; j < 13; j++) {
    const x = 0.061 + 0.071 * j
    const path = Array.from({ length: 11 }, (_, k) =>
      metalLip(x + 0.0027 * k, 0.041 * k + 0.014 * (j % 4), 0.079),
    )
    splineTube(path, 0.000104, j % 3 ? 0x77674f : 0xb8b29b, brothwear, 13, 4)
  }
  cap(g, 0, y + 0.014, -0.047, 0, y + 0.036, -0.094, 0.0096, 0.0113, 0x564436, brothwear, 13)
  bar(g, 0, y + 0.019, -0.058, 0, y + 0.186, -0.392, 0.0088, 0x83664a, brothwear, 11)
  cap(g, 0, y + 0.143, -0.305, 0, y + 0.266, -0.555, 0.0147, 0.02, 0x784023, wood, 13)
  cap(g, 0, y + 0.137, -0.297, 0, y + 0.155, -0.334, 0.0161, 0.0167, 0xb4a88b, brothwear, 13)
  for (let h of [-1, 1])
    ell(g(h * 0.012, y + 0.018, -0.063), 0.0039, 0.0022, 0.0053, 0x85765a, brothwear, g.a)
}
function turnAt(f, x, y, z) {
  let g = Fwd(f, x, z, 0.19),
    pivot = g(0, y + 0.017, 0),
    axis = g(1, 0, 0).sub(g(0, 0, 0))
  const end = mechanize(pivot, axis, 1, 32)
  cake(g, 0, y + 0.004, 0, 0.447, 1.198, true, 2, true)
  end()
  const close = mechanize(g(0, y + 0.163, -0.349), axis, 1, 33)
  blade(g, y)
  close()
}
function flatTop(f, [x, y, z], hero) {
  const q = Fwd(f, x, z, hero ? -0.09 : 0.043)
  let R = 0.42
  lathe(
    q,
    0,
    y,
    0,
    [
      [0, -0.611],
      [0.326, -0.617],
      [0.375, -0.495],
      [0.39, -0.293],
      [0.418, -0.123],
      [0.422, -0.11],
      [0.421, -0.047],
      [0.386, -0.031],
      [0, -0.031],
    ],
    0xb59a73,
    seared,
    48,
  )
  for (let j of [-0.587, -0.152, -0.094])
    wheelRing(q, 0, y + j, 0, j < -0.3 ? 0.345 : 0.419, 0.0113, 0x6b5039, ironPan, 41)
  lathe(
    q,
    0,
    y,
    0,
    [
      [0.031, -0.053],
      [0.352, -0.043],
      [0.408, -0.012],
      [0.444, 0.065],
      [0.448, 0.099],
      [0.459, 0.107],
      [0.456, 0.12],
      [0.436, 0.123],
      [0.428, 0.101],
      [0.397, 0.034],
      [0.375, 0.014],
      [0.194, 0.009],
      [0.034, 0.012],
      [0, 0.012],
    ],
    0x453931,
    ironPan,
    72,
  )
  wheelRing(q, 0, y + 0.119, 0, 0.449, 0.007, 0x695943, ironPan, 68, 5)
  for (let s of [-1, 1])
    splineTube(
      [
        q(s * 0.441, y + 0.086, -0.082),
        q(s * 0.511, y + 0.127, -0.068),
        q(s * 0.507, y + 0.126, 0.069),
        q(s * 0.439, y + 0.084, 0.092),
      ],
      0.0131,
      0x352f26,
      ironPan,
      16,
      7,
    )
  let T = y + 0.015
  if (hero) {
    surface(
      56,
      9,
      (u, v) =>
        q(
          0.379 * v * sin(u * tau),
          T + 0.0013 * v ** 7 + 0.00023 * cos(v * 8 + u * 19),
          0.379 * v * cos(u * tau),
        ),
      oil,
      0x6e4b18,
    )
    // A growing batch, pushed to the sides to make room for the turner.
    // In millimetres from the griddle centre. The two gaps are served portions.
    const batch = [
      null,
      [94, -63],
      [-98, 36],
      null,
      [-49, -163],
      [-85, 140],
      [189, -30],
      [-172, -44],
      [101, 202],
      [86, -208],
      [-238, 120],
      [244, 62],
      [-123, -232],
      [-98, 238],
      [202, -169],
      [-302, 29],
      [192, 156],
      [6, -284],
      [-202, 205],
      [291, -57],
      [-201, -169],
      [3, 304],
    ]
    const positions = []
    for (const [j, centre] of batch.entries()) {
      const diam = range(0.915, 1.184)
      if (!centre) continue
      const [u, v] = centre.map((c) => c * 0.001)
      const t = j * 2.3993 + 0.39 * sin(j * 1.12)
      asUnit(`cake-${j}`, () => cake(q, u, T, v, t, diam, j % 5 !== 3, j % 3 === 0 ? 2 : 1))
      positions.push([u, v, diam])
    }
    asUnit('spatula', () => turnAt(q, 0.052, T, 0.089))
    // The rim of hot oil spits as the blade breaks contact, and again
    // when the parcel settles. Each bead has its own parabolic flight.
    for (let i = 0; i < 33; i++) {
      const a = 2.399 * i,
        ux = sin(a),
        uz = cos(a)
      const g = Fwd(q, 0.052 + 0.039 * ux, 0.089 + 0.037 * uz)
      const phase = (i % 2) * 0.5 + 0.5 * ((i * 0.61803 + 0.101) % 1)
      const release = mechanize(g(0, T, 0), q(ux, 0, uz).sub(q(0, 0, 0)), phase, 41)
      let rw = 0.00074 + 0.00037 * (1 + cos(i * 3.411))
      ell(g(0, T + 0.0012, 0), rw, rw * 1.25, rw, 0xf2c667, oil, a)
      release()
    }
    positions.push([0.052, 0.089, 1.21])
    for (let k = 0; k < 3; k++) {
      let done = mechanize(q(0, T, 0), up, k + 0.066, 34)
      for (let [u, v, diam] of positions)
        for (let j = 0; j < 10; j++) {
          let theta = ((j * 3 + k) * tau) / 30 + range(-0.245, 0.136)
          let R = range(0.029, 0.041) * diam,
            s = range(0.00071, 0.00303)
          ell(q(u + sin(theta) * R, T + 0.00068, v + cos(theta) * R), s, 0.71 * s, s, 0xf2dcb1, oil, theta)
        }
      done()
    }
    for (let i = 0; i < 82; i++) {
      let a = tau * r(),
        d = 0.378 * sqrt(r())
      ell(
        q(d * sin(a), T + 0.00054, d * cos(a)),
        0.0022,
        0.00086,
        0.00118,
        i % 2 ? 0x966b34 : 0x76501e,
        fried,
        a,
      )
    }
    vapour(q, 0.061, T + 0.053, 0.083, 0.147, 0.589, 0.536)
    vapour(q, -0.198, T + 0.046, 0.036, 0.121, 0.583, 0.619)
  } else {
    let q0 = Fwd(q, -0.052, -0.003, 0.516)
    blade(q0, T)
    for (let j = 0; j < 5; j++) {
      let a = j * 0.38 + 0.327
      cake(q, 0.294 * sin(a), T - 0.003, 0.306 * cos(a), -a, 1.07, true, 1)
    }
    for (let j = 0; j < 2; j++)
      cap(
        q,
        0.129 + j * 0.018,
        T + 0.021,
        -0.322,
        0.24 + j * 0.036,
        T + 0.174,
        -0.552,
        0.003,
        0.0055,
        0x60371e,
        wood,
        9,
      )
    vapour(q, 0.169, T + 0.074, 0.191, 0.102, 0.542, 0.394)
  }
}
function stand(f) {
  let q = Fwd(f, 1.057, -0.611)
  bx(q, 0, 0.985, 0, 2.187, 0.057, 1.086, 0x9b907c, brothwear)
  bx(q, 0, 0.565, 0.468, 2.141, 0.798, 0.051, 0x88725c, seared)
  for (let x of [-1.035, -0.039, 1.053])
    for (let s of [-1, 1]) {
      bar(q, x, 0.18, 0.49 * s, x, 1, 0.49 * s, 0.019, 0x64584b, brothwear)
      bx(q, x, 0.208, 0.49 * s, 0.073, 0.055, 0.072, 0x4b3926, ironPan)
    }
  for (let x of [-1.064, 1.074]) bx(q, x, 0.584, 0, 0.021, 0.817, 0.933, 0x918573, seared)
  exclude(q, 2.196, 1.095)
  board(q, -0.198, 0.613, 0.552, 1.646, 0.616, '商平无米粿', '#dbb443', '#a4160c', 'Swatow Hei', 'shop')
}
export function griddleLine(f) {
  stand(f)
  asUnit('pan', () => flatTop(f, SHANG.pan, true))
  asUnit('pan-spare', () => flatTop(f, SHANG.spare, false))
  const [x, y, z] = SHANG.baskets
  cookingCounter(f, -1.052, y, -0.952, 1.76, 0.981, 0.179)
  basket(f, x, y, z, 0.267)
  basket(f, x - 0.593, y, z - 0.066, 0.254, 0)
  for (let i = 0; i < 6; i++)
    riceBowl(f, -0.478, y + 0.0169 * i, -0.865, 0.087, 0xefecde, i % 2 ? 0x3b696e : 0x9e5547, 19)
  tinpot(f, -0.418, y, -1.204, 0.812)
  for (let k = 0; k < 4; k++) tabletopJar(f, -1.667 + 0.117 * k, y, -0.618 - 0.014 * Math.sin(k), k)
  holder(f, -0.327, y, -0.614, 25)
  let post = Fwd(f, -1.019, -0.437)
  board(post, 0.03, 0.612, 0.033, 1.501, 0.612, '杏仁糊　芝麻糊', '#e4bf4d', '#ac1b12', 'Swatow Hei', 'shop')
}
