import {
  Fwd,
  bar,
  bx,
  cap,
  cos,
  sin,
  ell,
  PI,
  range,
  r,
  pick,
  sqrt,
  tau,
  mechanize,
  up,
  exclude,
  surface,
} from '../core/geometry.js'
import { lathe, wheelRing, tinpot, holder } from '../props/utensils.js'
import { wood } from '../../materials/arcade.js'
import { splineTube } from '../core/lettering.js'
import {
  brothwear,
  soup,
  oil,
  sesame,
  leanPork,
  ironPan,
  chives,
  terrazzo,
  scald,
} from '../../materials/cookshop.js'
import { riceBowl, vapour, tabletopJar } from './place-setting.js'
import { nest, enamelTray } from './aixi-dish.js'
import { AIXI } from '../../shared/food-streets.js'

const steel = 0xbcb9ad
function spider(f, y) {
  // The draining basket, handle, tangled strands and beads of water are a single lift.
  let q = Fwd(f, 0.108, 0.047, -0.726),
    R = 0.1035
  let h = y + 0.092
  const release = mechanize(q(0, h, 0), q(0, 0.973, 0.227).sub(q(0, 0, 0)), 0.266, 30)
  for (let i = 1; i < 14; i++) {
    let phase = (PI * 0.48 * i) / 13
    wheelRing(
      q,
      0,
      h - 0.101 * cos(phase),
      0,
      R * sin(phase),
      i === 13 ? 0.00232 : 0.00088,
      steel,
      brothwear,
      34,
      4,
    )
  }
  for (let j = 0; j < 19; j++) {
    let path = []
    for (let i = 0; i <= 9; i++) {
      let t = (PI * 0.481 * i) / 9,
        angle = (tau * j) / 19 + 0.137 * sin(i * 1.23)
      path.push(q(R * sin(t) * sin(angle), h - 0.101 * cos(t), R * sin(t) * cos(angle)))
    }
    splineTube(path, 0.00076, 0xa4a395, brothwear, 12, 4)
  }
  for (let s of [-1, 1]) {
    splineTube(
      [
        q(s * 0.049, h - 0.011, -0.089),
        q(s * 0.012, h + 0.008, -0.121),
        q(s * 0.005, h + 0.026, -0.166),
        q(s * 0.006, h + 0.086, -0.272),
      ],
      0.00364,
      steel,
      brothwear,
      10,
      6,
    )
  }
  cap(q, 0, h + 0.052, -0.207, 0, h + 0.252, -0.562, 0.0131, 0.0169, 0x763f1f, wood, 14)
  for (let t of [0.0, 0.018, 0.036, 0.946, 0.989])
    bar(
      q,
      0,
      h + 0.052 + 0.2 * t,
      -0.207 - 0.355 * t,
      0,
      h + 0.057 + 0.2 * t,
      -0.217 - 0.355 * t,
      0.0141 + 0.003 * t,
      0xb3884c,
      brothwear,
      10,
    )
  nest(q, 0, h - 0.064, 0.002, 0.085, 0.081, 0.081, 133, false, 2)
  release()
  for (let j = 0; j < 19; j++) {
    let shut = mechanize(
      q(0, y + 0.063, 0),
      q(0, 0.973, 0.227).sub(q(0, 0, 0)),
      (j * 0.6180339 + 0.129) % 1,
      31,
    )
    for (let i = 0; i < 2; i++) {
      let angle = i * 2.39 + j * 1.334,
        radius = range(0.012, 0.077)
      ell(
        q(sin(angle) * radius, h - sqrt(0.101 ** 2 - radius * radius) + 0.002, cos(angle) * radius),
        0.00141,
        range(0.0021, 0.0052),
        0.00132,
        0xf5e5b8,
        soup,
        angle,
      )
    }
    shut()
  }
}
function ladle(f, x, y, z, a) {
  const q = Fwd(f, x, z, a)
  lathe(
    q,
    0,
    y,
    0,
    [
      [0, -0.034],
      [0.03, -0.029],
      [0.051, -0.019],
      [0.058, 0.001],
      [0.056, 0.001],
      [0.05, -0.017],
      [0.029, -0.027],
      [0.004, -0.031],
    ],
    0xb5b09e,
    brothwear,
    23,
  )
  bar(q, 0, y - 0.005, -0.049, 0, y + 0.271, -0.327, 0.0083, steel, brothwear, 9)
  bar(q, 0, y + 0.175, -0.227, 0, y + 0.283, -0.341, 0.013, 0x7e4829, wood, 11)
}
function doubleVat(f, x, y, z) {
  const g = Fwd(f, x, z, -0.063)
  let R = 0.316
  // Granite surround, scorched pot rim and two independently dressed broths.
  lathe(
    g,
    0,
    y,
    0,
    [
      [0, -0.127],
      [R, -0.123],
      [R, 0.074],
      [R + 0.01, 0.086],
      [R + 0.015, 0.103],
      [R + 0.014, 0.112],
      [R - 0.012, 0.115],
      [R - 0.021, 0.103],
      [R - 0.018, 0.087],
      [R - 0.042, -0.048],
      [0, -0.052],
    ],
    steel,
    brothwear,
    72,
  )
  wheelRing(g, 0, y + 0.014, 0, R + 0.006, 0.013, 0x51432e, ironPan, 66, 6)
  wheelRing(g, 0, y + 0.11, 0, R + 0.008, 0.0053, 0xe1d6bf, brothwear, 63, 6)
  for (let s of [-1, 1]) {
    surface(
      38,
      8,
      (u, v) => {
        let theta = PI * u
        return g(
          0.298 * v * s * sin(theta),
          y + 0.059 + 0.0012 * sin(5 * theta) * sin(9 * v) + 0.0018 * v ** 6,
          0.298 * v * cos(theta),
        )
      },
      s === 1 ? soup : sesame,
      s === 1 ? 0xb9a275 : 0xac7d4e,
    )
    splineTube(
      [
        g(s * 0.299, y + 0.052, -0.063),
        g(s * 0.36, y + 0.059, -0.056),
        g(s * 0.354, y + 0.073, 0.052),
        g(s * 0.308, y + 0.053, 0.067),
      ],
      0.0076,
      steel,
      brothwear,
      14,
      6,
    )
  }
  bx(g, 0, y + 0.064, 0.001, 0.008, 0.103, 0.602, 0xc3b99f, brothwear)
  bar(g, 0, y + 0.114, -0.288, 0, y + 0.114, 0.292, 0.00573, 0xe3d7b6, brothwear, 11)
  for (let j = 0; j < 28; j++) {
    let t = PI * r(),
      rad = 0.071 + 0.185 * sqrt(r())
    let xx = -sin(t) * rad,
      zz = cos(t) * rad
    const sx = range(0.011, 0.034),
      sy = range(0.008, 0.023),
      sz = range(0.012, 0.041)
    const tint = pick([0xe1b58c, 0xb58b6a, 0xb79b77, 0xe5cead]),
      rot = range(0, PI)
    const m = Fwd(g, xx, zz, rot)
    // A few crimped, partly submerged cuts catch the steam. No perfect
    // round silhouettes against the dividing wall of the double boiler.
    surface(
      32,
      16,
      (u, v) => {
        const a = u * tau,
          theta = v * PI,
          body = sin(theta),
          tip = cos(theta)
        const furrow = sin(13 * a + theta * 3.78 + j) * body
        const r = 1 + 0.136 * sin(3 * a + j) * body + 0.052 * cos(5 * a - 4 * theta + j) + 0.056 * furrow
        const u0 = sx * body * cos(a) * r
        const v0 = sz * body * sin(a) * r
        const curl =
          0.004 * sin(251 * u0 + 1.838 * j) + 0.0041 * cos(153 * v0 - j) - 0.00081 * cos(tip * 7 + j)
        return m(u0, y + 0.052 + sy * tip * 0.814 + curl * body + 0.0016 * furrow, v0)
      },
      leanPork,
      tint,
    )
  }
  for (let l = 0; l < 3; l++) {
    let done = mechanize(g(0, y + 0.059, 0), up, l + 0.53, 34)
    for (let i = 0; i < 32; i++) {
      let a = tau * r(),
        D = range(0.058, 0.295),
        size = range(0.0019, 0.0073)
      ell(g(D * sin(a), y + 0.058, D * cos(a)), size, size * 0.74, size, 0xf5e5bb, oil, a)
    }
    done()
  }
  ladle(g, -0.144, y + 0.071, -0.053, 0.618)
  spider(g, y)
  vapour(g, 0.117, y + 0.117, 0.013, 0.149, 0.856, 1.334)
  vapour(g, -0.143, y + 0.08, -0.047, 0.117, 0.572, 0.764)
}
export function cookingCounter(f, x, y, z, w, d, base = 0.182) {
  const q = Fwd(f, x, z)
  bx(q, 0, (y + base) * 0.5, 0, w - 0.06, y - base - 0.037, d - 0.067, 0xeee6d3, scald)
  bx(q, 0, y - 0.033, 0, w, 0.066, d, 0x777671, terrazzo)
  bx(q, 0, y - 0.069, d * 0.5 - 0.01, w, 0.012, 0.017, 0x79684e, brothwear)
  bx(q, 0, base + 0.039, d * 0.5 - 0.023, w - 0.064, 0.102, 0.03, 0x746754, terrazzo)
  exclude(q, w, d)
}
export function boilerLine(f) {
  const [x, y, z] = AIXI.boiler
  cookingCounter(f, -1.881, y, -1.316, 3.096, 1.044)
  doubleVat(f, x, y, z)
  const [X, Y, Z] = AIXI.trays
  enamelTray(f, X - 0.019, y, Z + 0.082, -0.126)
  let rack = Fwd(f, X + 0.045, Z - 0.248, 0.05)
  for (let sign of [-1, 1])
    for (let back of [-1, 1])
      bar(rack, 0.195 * sign, y, 0.116 * back, 0.195 * sign, y + 0.188, 0.116 * back, 0.009, steel, brothwear)
  enamelTray(rack, 0, y + 0.187, 0, 0, true)
  bx(f, X, y - 0.173, -0.79, 0.584, 0.22, 0.027, 0x908376, brothwear, true)
  splineTube(
    [
      f(X - 0.096, y - 0.157, -0.77),
      f(X - 0.089, y - 0.148, -0.711),
      f(X + 0.084, y - 0.148, -0.711),
      f(X + 0.096, y - 0.157, -0.77),
    ],
    0.011,
    0xcdc6b8,
    brothwear,
    14,
    6,
  )
  for (let j = 0; j < 2; j++) {
    let a = Fwd(f, -2.381 - 0.223 * j, -1.037 - 0.024 * j, 0.029 * j)
    let b = riceBowl(a, 0, y, 0, 0.103, 0xf3f0de, 0x295c68, 26)
    for (let i = 0; i < 49; i++) {
      let rad = 0.076 * sqrt(r()),
        theta = i * 2.399
      let g = Fwd(a, sin(theta) * rad, cos(theta) * rad, theta * 1.331)
      let col = pick(j ? [0x94732e, 0x845d1d, 0xa28538] : [0x5c851c, 0x384d12, 0x789323])
      bx(
        g,
        0,
        b - 0.006 + 0.021 * (1 - rad / 0.079) + 0.001 * sin(i),
        0,
        j ? 0.017 : 0.014,
        range(0.004, 0.009),
        0.008,
        col,
        chives,
      )
    }
  }
  for (let j = 0; j < 5; j++) tabletopJar(f, -2.847 + 0.125 * j, y, -1.614, j % 4)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 5 + j; i++)
      riceBowl(
        f,
        -3.149 + 0.241 * j,
        y + 0.0227 * i,
        -1.208 - 0.213 * j,
        0.0989,
        0xf1ead9,
        i % 2 ? 0x366078 : 0x995339,
        22,
      )
  tinpot(f, -3.137, y, -1.589, 0.978)
  holder(f, -0.464, y, -1.183, 29)
}
