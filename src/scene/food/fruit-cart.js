import {
  Fwd,
  PI,
  bankID,
  bar,
  block,
  bx,
  cap,
  cos,
  curve,
  ell,
  exclude,
  face,
  frame,
  getMaterial,
  metal,
  pathRod,
  pick,
  r,
  range,
  rod,
  sin,
  surface,
  tau,
} from '../core/geometry.js'
import { lathe, polar, wheelRing } from '../props/utensils.js'
import { board, bulb, cork, roadRail, rubberMat, tarp, textSign } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { rubberWheel } from '../vehicles/chassis.js'
import { bamboo, porcelain } from '../../materials/tableware.js'
import { nickel } from '../../materials/vehicles.js'

// Local citrus, greens and wooden scales. Carts and their cargo have independent geometry.
const hinoki = 0x986136,
  canary = 0xb5954e,
  veg = getMaterial('vege'),
  fruit = getMaterial('fruit')
function hamper(f, x, y, z, R = 0.366, h = 0.309, color = 0xb9773a, tall = false) {
  let g = Fwd(f, x, z)
  let g0 = (t) => R * (0.716 + t * 0.265 + 0.061 * sin(PI * t))
  let K = tall ? 10 : 6
  lathe(
    g,
    0,
    y,
    0,
    [
      [0.001, 0],
      [g0(0), 0],
      [g0(0.4), h * 0.4],
      [g0(0.76), 0.76 * h],
      [R, h],
      [R - 0.018, h],
      [g0(0.51) - 0.018, h * 0.56],
      [0.027, 0.029],
    ],
    color,
    bamboo,
    24,
  )
  for (let j = 0; j <= K; j++) {
    let t = j / K
    wheelRing(
      g,
      0,
      y + t * h,
      0,
      g0(t) + 0.003,
      t === 1 ? 0.014 : 0.008,
      pick([0x8e5427, 0xa56c38, 0xaa7130, 0xbe884b]),
      bamboo,
      26,
      4,
    )
  }
  for (let j = 0; j < 23; j++) {
    let p = (u) => polar(g, 0, y + h * u, 0, g0(u) + 0.005, (tau * j) / 23 + u * 0.111)
    rod(p(0), p(0.48), 0.0067, 0xd3a15e, bamboo, 1, 4)
    rod(p(0.48), p(1), 0.0064, 0xb07d45, bamboo, 1, 4)
  }
  if (tall)
    for (let i of [-1, 1]) {
      let q = (j) => g(R * 0.961 * i, y + h + 0.127 * sin((PI * j) / 9), 0.109 * cos((PI * j) / 9))
      for (let j = 0; j < 9; j++) rod(q(j), q(j + 1), 0.0097, canary, cork, 1, 6)
    }
  cap(g, 0, y + h * 0.67, 0, 0, y + h * 0.82, 0, R * 0.957, R * 0.961, 0x574523, bamboo, 22)
  return y + h
}
function orangeStack(f, x, y, z, R, h, kind = 0, n = 43) {
  let g = Fwd(f, x, z),
    tone =
      kind === 0
        ? [0xcb5211, 0xe57c18, 0xc76b17, 0xe69316, 0xc37d1d]
        : kind === 1
          ? [0x94a64a, 0xc1b845, 0x758934, 0x849932]
          : [0xad170e, 0x991f0f, 0xaf3b13, 0xc52f15]
  let radix = (1.07 * R) / Math.sqrt(n)
  let prev = r() * tau
  for (let i = 0; i < n; i++) {
    let a = i * 2.399 + prev,
      D = (R - radix) * Math.sqrt((i + 0.1) / n),
      j = Fwd(g, sin(a) * D, cos(a) * D, a),
      py = y + h - 0.008 + 0.386 * R * (1 - (D / R) ** 2) + range(-0.014, 0.019),
      radius = radix * range(0.87, 1.125)
    ell(j(0, py, 0), radius, radius * 0.918, radius * 0.982, pick(tone), fruit, a)
    if (i % 3 === 1) {
      bar(j, 0, py + 0.86 * radius, 0, -0.006, py + radius + 0.011, 0, 0.0045, 0x4d4d1e, wood, 5)
      if (i % 2) ell(j(-0.011, py + radius * 0.956, 0.009), 0.031, 0.004, 0.012, 0x48652b, veg, j.a)
    } else if (i % 4 === 1) ell(j(0, py + 0.876 * radius, 0), 0.008, 0.005, 0.008, 0x55431c, veg)
  }
}
function bokChoy(f, x, y, z, j, m = 1) {
  let b = Fwd(f, x, z, j),
    heft = 0.278 * m
  for (let leaf = 0; leaf < 6; leaf++) {
    let a = leaf * 2.399 - 0.173 * leaf,
      sc = range(0.651, 1.21),
      length = heft * sc,
      g = Fwd(b, 0, 0, a)
    let curve = (u, v) => {
      let t = (v - 0.5) * 2
      let w = (0.016 + 0.038 * sin(u * PI) + 0.023 * u) * m * (1 - 0.52 * u ** 5) * t
      return g(
        w,
        y + length * u - 0.036 * t * t * u + 0.009 * sin(a + u * 7) * t * t,
        0.034 * m + 0.154 * sc * u * u + 0.027 * sin(u * PI) + 0.006 * sin(v * 17 + a) * u,
      )
    }
    surface(4, 4, curve, veg, pick([0x59792c, 0x427133, 0x316033, 0x456421, 0x879a42, 0x6b8739]))
    rod(curve(0.0, 0.5), curve(0.326, 0.5), 0.0127 * m, 0xcad590, veg, 0.666, 6)
    rod(curve(0.326, 0.5), curve(0.826, 0.5), 0.0081 * m, 0xb8ca79, veg, 0.123, 5)
  }
}
function woodenCrate(f, x, y, z, w = 0.75, d = 0.536, h = 0.42) {
  let g = Fwd(f, x, z, 0.051)
  for (let s of [-1, 1]) {
    for (let k of [-1, 1])
      bx(g, s * (w * 0.5 - 0.037), y + 0.5 * h, k * (d * 0.5 - 0.043), 0.053, h, 0.051, 0xa87a46, wood)
    for (let j = 0; j < 3; j++) {
      let t = y + h * (0.163 + j * 0.333)
      bx(g, 0, t, (s * d) / 2, w, h * 0.234, 0.028, pick([0x946635, 0xa8743c, 0x985a2c]), wood)
      bx(g, (s * w) / 2, t, 0, 0.025, h * 0.237, d, 0x975828, wood)
      for (let k of [-1, 1])
        cap(
          g,
          k * (w * 0.5 - 0.036),
          t,
          s * (d * 0.5 + 0.009),
          k * (w * 0.5 - 0.036),
          t,
          s * (d * 0.5 + 0.02),
          0.009,
          0.006,
          0x62533d,
          metal,
          6,
        )
    }
  }
  bx(g, 0, y + 0.037, 0, w, 0.049, d, 0x695238, wood)
}
function vegetableScale(g, x, y, z) {
  let f = Fwd(g, x, z, 0.117)
  bx(f, 0, y + 0.042, 0, 0.332, 0.08, 0.358, 0x43634a, metal, true)
  cap(f, 0, y + 0.063, 0, 0, y + 0.259, 0, 0.145, 0.107, 0x36705a, metal, 14)
  bar(f, 0, y + 0.231, 0.013, 0, y + 0.231, 0.163, 0.151, 0x335747, metal, 26)
  bar(f, 0, y + 0.231, 0.159, 0, y + 0.231, 0.171, 0.133, 0xe6d9bb, porcelain, 26)
  for (let k = 0; k < 34; k++) {
    let a = (k * tau) / 34
    bar(
      f,
      sin(a) * 0.098,
      y + 0.231 + cos(a) * 0.098,
      0.174,
      sin(a) * 0.124,
      y + 0.231 + cos(a) * 0.124,
      0.174,
      0.0023,
      0x422a1b,
      metal,
      5,
    )
  }
  bar(f, 0, y + 0.233, 0.179, 0.036, y + 0.333, 0.179, 0.005, 0xc62619, metal, 5)
  bar(f, 0, y + 0.223, -0.006, 0, y + 0.411, -0.006, 0.031, 0x9c8d70, metal, 12)
  lathe(
    f,
    0,
    y + 0.411,
    -0.006,
    [
      [0.001, 0],
      [0.11, 0.008],
      [0.261, 0.089],
      [0.268, 0.103],
      [0.246, 0.099],
      [0.092, 0.026],
      [0, 0.014],
    ],
    0xb3b3a4,
    metal,
    31,
  )
}
function produceShop() {
  bankID(401, 'produce')
  let base = frame(-17.65, -22.575, 0.59045358)
  let f = Fwd(base, -0.191, 1.021, -0.036)
  tarp(base, 4.656, 2.434, 3.436, 2.539, 0.34, 0xa34928, 0xc5a265, 13, 0.17)
  for (let k of [-1, 1]) {
    bar(base, k * 2.184, 0.037, 2.429, k * 2.184, 2.626, 2.402, 0.027, 0x483426, roadRail)
    let p = base(k * 2.184, 0, 2.429)
    block(p.x, p.z, 0.065)
  }
  let len = 3.8
  bx(f, 0, 0.721, 0, len, 0.093, 1.029, 0x785332, wood)
  for (let x of [-1.807, -0.747, 0.811, 1.789])
    for (let z of [-0.414, 0.418]) {
      bx(f, x, 0.351, z, 0.081, 0.695, 0.081, 0x53482b, wood)
      bx(f, x, 0.083, z, 0.131, 0.093, 0.138, 0x846544, wood)
    }
  for (let z of [-0.314, 0.329]) bx(f, 0, 0.537, z, 3.669, 0.085, 0.066, 0x67492b, wood)
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.731,
      z = 0.09 + 0.034 * sin(i * 3.21),
      R = range(0.318, 0.367),
      h = 0.227 + 0.038 * sin(i + 0.14)
    hamper(f, x, 0.773, z, R, h, pick([0x986535, 0xa8793d, 0xb78442]))
    if (i > 0 && i !== 3) orangeStack(f, x, 0.773, z, R, h, [0, 1, 0, 0, 2][i], i === 1 ? 36 : 42)
    else
      for (let j = 0; j < 7; j++)
        bokChoy(
          f,
          x + 0.186 * sin(j * 2.39),
          0.718 + h,
          z + 0.168 * cos(j * 2.39),
          r() * tau,
          0.78 + 0.26 * r(),
        )
    if (i === 0 || i === 2 || i === 4) {
      let g = Fwd(f, x - 0.084, z + 0.259, 0.074 * (i - 1.5)),
        t = 1.253 + 0.01 * i
      bar(g, 0, 0.937, 0, 0, t, 0, 0.009, 0x9e7534, cork, 5)
      face(
        g,
        0,
        t,
        0.014,
        0.276,
        0.163,
        textSign(['青　菜', '潮州柑', '番　茄'][i / 2], '#c3a56b', '#402915', 'Swatow Kai', 'plain'),
      )
    }
  }
  for (let i of [-1, 1])
    for (let j = 0; j < (i > 0 ? 1 : 2); j++)
      woodenCrate(f, 1.234 * i, 0.017 + j * 0.311, 0.664, 0.712, 0.512, 0.305)
  for (let k = 0; k < 2; k++) {
    let p = Fwd(f, -0.498 + k * 0.744, 0.866, -0.085 + 0.276 * k)
    let h = hamper(p, 0, 0.031, 0, 0.382, 0.42, 0xb87d33, true)
    if (k) orangeStack(p, 0, 0.031, 0, 0.382, 0.42, 0, 58)
    else {
      for (let i = 0; i < 13; i++) {
        let a = 2.399 * i,
          x = 0.22 * sin(a),
          z = 0.22 * cos(a)
        cap(p, x, h - 0.173, z, x + 0.118 * sin(a), h + 0.078, z + 0.023, 0.013, 0.054, 0xdbcf9a, veg, 9)
        bokChoy(p, x + 0.108 * sin(a), h + 0.052, z + 0.008, a, 0.448)
      }
    }
  }
  for (let j = 0; j < 4; j++) woodenCrate(base, 1.429, 0.154 + j * 0.387, -0.919, 0.969, 0.749, 0.387)
  let g = Fwd(f, -2.132, 0.185, -0.19)
  bx(g, 0, 0.648, 0, 0.561, 0.077, 0.496, 0x866744, wood)
  for (let i of [-1, 1])
    for (let s of [-1, 1]) bx(g, 0.215 * i, 0.338, 0.183 * s, 0.049, 0.626, 0.049, 0x563a2a, wood)
  vegetableScale(g, 0, 0.688, 0)
  exclude(g, 0.644, 0.551)
  let k = Fwd(base, -1.968, 1.188, 0.062)
  board(k, 0, 2.284, 0.162, 0.698, 0.338, '时令瓜果', '#822d17', '#f3d38b', 'Swatow Kai', 'plain')
  for (let i of [-1, 1]) bar(k, i * 0.256, 2.415, 0.16, i * 0.256, 3.114, 0.162, 0.007, 0x65422b)
  bulb(base, -0.288, 2.303, 1.413, 0.84, 0xffc477, 3.91, 4.267, 0.682, true)
  exclude(f, 3.995, 1.85, 0, 0.31)
}

function threeWheeler(f) {
  bankID(502, 'cargo')
  let black = 0x212621,
    color = 0x315b58,
    ch = 0xaaa58e,
    brown = 0x7d502a
  let line = (x, y, z, X, Y, Z, r = 0.027, c = color) => bar(f, x, y, z, X, Y, Z, r, c, metal, 8)
  let wheel = Fwd(f, 0.977, 0, PI / 2 + 0.087)
  rubberWheel(wheel, 0.0001, 0, 0.32, 0.331, 0.023, true)
  for (let s of [-1, 1]) {
    let g = Fwd(f, 0, 0, PI / 2)
    rubberWheel(g, s * 0.529, -0.648, 0.313, 0.327, 0.031, true)
    line(0.816, 0.831, 0.032 * s, 0.983, 0.333, 0.068 * s, 0.016)
    line(-0.674, 0.329, 0.458 * s, -0.632, 0.656, 0.422 * s, 0.038)
    line(-0.651, 0.351, 0.478 * s, 0.131, 0.339, 0.024 * s, 0.022)
    line(-0.432, 0.634, 0.408 * s, 0.081, 0.339, 0.025 * s, 0.027)
    line(0.672, 1.079, 0.272 * s, 0.765, 1.092, 0.244 * s, 0.02, black)
    line(0.771, 1.092, 0.254 * s, 0.68, 1.059, 0.0, 0.016, ch)
    line(0.201, 0.341, 0.127 * s, 0.227, 0.341 + 0.172 * s, 0.143 * s, 0.018, ch)
    line(0.226, 0.341 + 0.171 * s, 0.109 * s, 0.228, 0.341 + 0.171 * s, 0.245 * s, 0.029, black)
    for (let j = 0; j < 17; j++) {
      let p = (j) =>
        f(
          -0.648 + cos((j / 17 - 0.052) * 3.403) * 0.343,
          0.327 + 0.345 * sin((j / 17 - 0.052) * 3.403),
          0.54 * s,
        )
      rod(p(j), p(j + 1), 0.022, 0x544633, metal, 1, 6)
    }
  }
  line(0.101, 0.87, 0, 0.23, 0.333, 0, 0.033)
  line(0.23, 0.351, 0, 0.802, 0.765, 0, 0.04)
  line(0.113, 0.761, 0, 0.742, 0.861, 0, 0.02)
  line(0.792, 0.718, 0, 0.683, 1.077, 0, 0.024, ch)
  line(-0.641, 0.327, -0.591, -0.641, 0.327, 0.589, 0.031, black)
  line(-0.653, 0.325, 0.107, 0.209, 0.337, 0.126, 0.019, black)
  bar(f, 0.206, 0.346, 0.116, 0.206, 0.346, 0.136, 0.126, 0x756d59, metal, 22)
  ell(f(0.136, 0.889, 0.006), 0.171, 0.055, 0.114, 0x4a2d1b, rubberMat, f.a)
  ell(f(0.746, 1.091, 0.141), 0.059, 0.047, 0.059, 0xc0bca0, nickel)
  let crate = Fwd(f, -0.694, 0)
  bx(crate, 0, 0.704, 0, 1.252, 0.066, 0.938, 0x5b422c, wood)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let y = 0.769 + j * 0.105
      bx(crate, 0, y, 0.466 * s, 1.26, 0.087, 0.024, pick([0x316159, 0x436f61, 0x56462a]), wood)
      bx(crate, s * 0.627, y, 0, 0.033, 0.084, 0.913, pick([0x42705e, 0x56482e, 0x406551]), wood)
    }
    for (let k of [-1, 0, 1]) bx(crate, 0.622 * k, 0.917, 0.481 * s, 0.046, 0.47, 0.037, 0x463b29, roadRail)
    bx(crate, 0, 1.15, 0.483 * s, 1.294, 0.034, 0.043, 0x3a3931, metal)
  }
  for (let j = 0; j < 2; j++) {
    let x = -0.292 + j * 0.623
    hamper(crate, x, 0.749, 0.029, 0.328, 0.395, 0x997235)
    if (j) orangeStack(crate, x, 0.757, 0.019, 0.32, 0.399, 0, 36)
    else
      for (let k = 0; k < 7; k++)
        bokChoy(crate, x + 0.152 * sin(k * 2.4), 1.064, 0.185 * cos(k * 2.4), r() * tau, 0.85)
  }
  for (let i of [-1, 1]) {
    let s = curve([
      crate(-0.403, 0.91, i * 0.492),
      crate(-0.397, 0.548, i * 0.271),
      crate(0.244, 0.53, i * 0.274),
      crate(0.454, 1.138, i * 0.489),
    ])
    pathRod(s.getPoints(14), 0.0092, 0xad9365, cork)
  }
  exclude(f, 1.382, 1.139, -0.699, 0)
  exclude(f, 1.411, 0.417, 0.621, 0)
}

export function dressMarket() {
  produceShop()
  threeWheeler(frame(-20.789, -18.126, 0.31))
}

export { veg }
