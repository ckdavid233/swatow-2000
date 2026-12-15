import {
  Fwd,
  bar,
  bx,
  cap,
  cos,
  sin,
  range,
  r,
  pick,
  tau,
  PI,
  ell,
  steam,
  surface,
  contact,
} from '../core/geometry.js'
import { lathe, wheelRing } from '../props/utensils.js'
import { face } from '../core/geometry.js'
import { textSign } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { splineTube } from '../core/lettering.js'
import { glazed, brothwear, herb, relish } from '../../materials/cookshop.js'

// Tableware shared by two separate streets. Heights refer to the top of each table.
const blue = 0x1c4863
export function riceBowl(f, x, y, z, R = 0.101, tint = 0xeee6d7, band = blue, n = 44) {
  const profile = [
    [0.01, 0.043],
    [0.31, 0.041],
    [0.316, 0.002],
    [0.361, 0.001],
    [0.372, 0.071],
    [0.38, 0.084],
    [0.561, 0.125],
    [0.711, 0.217],
    [0.817, 0.337],
    [0.929, 0.521],
    [0.979, 0.672],
    [1, 0.72],
    [0.995, 0.736],
    [0.97, 0.737],
    [0.927, 0.651],
    [0.878, 0.529],
    [0.78, 0.369],
    [0.672, 0.268],
    [0.497, 0.179],
    [0.361, 0.143],
    [0.026, 0.138],
    [0, 0.14],
  ]
  lathe(
    f,
    x,
    y,
    z,
    profile.map(([a, b]) => [R * a, R * b]),
    tint,
    glazed,
    n,
  )
  if (band) {
    wheelRing(f, x, y + 0.652 * R, z, R * 0.974, 0.0096 * R, band, glazed, n, 5)
    wheelRing(f, x, y + 0.6 * R, z, R * 0.959, 0.0051 * R, band, glazed, n, 4)
    wheelRing(f, x, y + 0.137 * R, z, R * 0.584, 0.0184 * R, band, glazed, n, 5)
  }
  return y + R * 0.735
}
export function chiliSaucer(f, x, y, z, width = 0.048, ceramic = true) {
  let q = Fwd(f, x, z)
  const M = ceramic ? glazed : brothwear,
    base = ceramic ? 0xfff8e7 : 0xbeb4a6
  let list = [
    [0, 0.002],
    [0.49, 0.001],
    [0.536, 0.114],
    [0.817, 0.207],
    [1, 0.463],
    [0.986, 0.513],
    [0.93, 0.494],
    [0.758, 0.249],
    [0.05, 0.195],
    [0, 0.2],
  ]
  lathe(
    f,
    x,
    y,
    z,
    list.map(([a, b]) => [a * width, b * width]),
    base,
    M,
    36,
  )
  let h = y + 0.388 * width
  wheelRing(f, x, y + width * 0.489, z, width * 0.984, width * 0.019, ceramic ? 0xbc623a : 0xf1d6b1, M, 37, 5)
  lathe(
    f,
    x,
    h,
    z,
    [
      [0, -0.009],
      [width * 0.844, -0.005],
      [width * 0.91, 0.00074],
      [width * 0.816, 0],
      [0, 0],
    ],
    ceramic ? 0xbd3516 : 0xc44a0e,
    relish,
    67,
  )
  for (let i = 0; i < 37; i++) {
    let t = i * 2.3998,
      rad = width * 0.791 * Math.sqrt((i + r()) / 37),
      u = rad * sin(t),
      v = rad * cos(t)
    ell(
      q(u, h + range(-0.00047, 0.00013), v),
      range(0.0007, 0.0018),
      0.00046,
      0.00081,
      i % 8 ? pick([0xec4316, 0x9c1405, 0xbf2411]) : 0xf5c973,
      relish,
      t,
    )
  }
  // A few tiny seeds lie flat. Keep most of the strained sauce translucent.
  for (let j = 0; j < 26; j++) {
    const t = 2.39996 * j,
      r = width * (0.127 + 0.652 * Math.sqrt((j + 0.167) / 26))
    const dx = sin(t) * r,
      dz = cos(t) * r
    const g = Fwd(q, dx, dz, t * 1.726)
    const cap = 0.0011 + 0.000272 * cos(9 * t)
    surface(
      12,
      4,
      (u, v) =>
        g(
          cap * v * cos(tau * u),
          h + 0.000094 + 0.00037 * (1 - v * v) + 0.000112 * sin(tau * u) * v,
          cap * v * (0.7 + 0.11 * cos(tau * u)) * sin(tau * u),
        ),
      relish,
      j % 5 ? 0xdd4a0b : 0xf0b454,
    )
  }
  contact(q(0, y + 0.001, 0), width * 1.793, width * 1.793, q.a, 0.48)
}
export function chopsticks(f, x, y, z, a = 0, gap = 0.014, L = 0.253, raise = 0.002) {
  const g = Fwd(f, x, z, a)
  for (let s of [-1, 1]) {
    let h = y + 0.00387,
      slip = s * 0.0039,
      t = s * gap * 0.5
    cap(g, t, h + raise, -L * 0.5 + slip, t * 0.724, h, L * 0.5 + slip, 0.00453, 0.00235, 0x804326, wood, 10)
    for (let i = 0; i < 3; i++) {
      let z0 = -L * 0.425 + slip + i * 0.00468
      bar(
        g,
        t * 0.98,
        h + raise * 0.911,
        z0,
        t * 0.977,
        h + raise * 0.903,
        z0 + 0.00253,
        0.00451,
        i === 1 ? 0xb65b29 : 0xb58956,
        wood,
        9,
      )
    }
  }
}
export function spoon(f, x, y, z, a = 0.7, length = 0.145) {
  let q = Fwd(f, x, z, a)
  let t = length / 0.145
  surface(
    29,
    9,
    (u, v) => {
      let d = (1 - u) * tau
      return q(
        0.019 * t * v * sin(d) * (1 + 0.25 * cos(d)),
        y + 0.0121 * v * v + 0.0009 * sin(d * 3) * v,
        0.029 * t * v * cos(d),
      )
    },
    glazed,
    0xf4eedd,
  )
  surface(
    15,
    6,
    (u, v) => {
      let w = 0.0207 * t * (0.627 + 0.169 * cos(u * tau) + 0.205 * u),
        v0 = v - 0.5
      return q(
        v0 * w,
        y + 0.0077 + 0.0271 * u + 0.0221 * u * u + 0.0098 * v0 * v0,
        -0.022 * t - u * 0.113 * t + 0.015 * v0 * v0,
      )
    },
    glazed,
    0xe7e0d5,
  )
  // Rounded bone china walls on the spoon and a rolled handle section
  // remain thick enough to catch the window light in the close-up.
  surface(
    25,
    12,
    (u, v) => {
      const w = 0.0207 * t * (0.627 + 0.169 * cos(u * tau) + 0.205 * u)
      const g = cos(tau * v) * 0.5
      return q(
        g * w,
        y + 0.0066 + 0.0271 * u + 0.0221 * u * u + 0.0098 * g * g + 0.00179 * sin(tau * v),
        -0.022 * t - u * 0.113 * t + 0.015 * g * g,
      )
    },
    glazed,
    0xf4eee1,
  )
  surface(
    35,
    9,
    (u, v) => {
      const a = u * tau
      return q(
        0.019 * t * v * sin(a) * (1 + 0.25 * cos(a)),
        y - 0.0024 + 0.0128 * v * v + 0.0009 * sin(a * 3) * v,
        0.029 * t * v * cos(a),
      )
    },
    glazed,
    0xf1ecdd,
  )
  splineTube(
    Array.from({ length: 18 }, (_, i) => {
      let d = (tau * i) / 18
      return q(0.019 * t * sin(d) * (1 + 0.25 * cos(d)), y + 0.0121 + 0.0009 * sin(d * 3), 0.029 * t * cos(d))
    }),
    0.00117,
    0xe4e5db,
    glazed,
    28,
    5,
    true,
  )
}
export function scallion(f, x, y, z, a = 0, tint = 0x417c28, rad = 0.0034, length = 0.0051) {
  const g = Fwd(f, x, z, a)
  let tilt = range(-0.44, 0.44)
  const twist = range(0.62, 1.15)
  surface(
    10,
    3,
    (u, v) => {
      let t = u * tau
      let d = rad * (v > 0.5 ? 0.683 : 1)
      let side = Math.round(v * 3) === 1 || Math.round(v * 3) === 2 ? 0.5 : -0.5
      return g(side * length + 0.0011 * sin(t), y + side * tilt * length + sin(t) * d, cos(t) * d * twist)
    },
    herb,
    tint,
  )
}
export function coriander(f, x, y, z, angle = 0.12, l = 0.037) {
  let g = Fwd(f, x, z, angle)
  const green = pick([0x458e2e, 0x386820, 0x568221, 0x62983c])
  let e = range(0.0011, 0.0047)
  splineTube(
    [g(0, y, 0), g(l * 0.073, y + e * 0.91, l * 0.47), g(-0.001, y + e, l)],
    0.00083,
    0x93a844,
    herb,
    10,
    5,
  )
  for (let s of [-1, 1, 0]) {
    let q = Fwd(g, 0, s === 0 ? l * 0.736 : l * 0.343, s * 0.91)
    let base = y + e * (s === 0 ? 0.862 : 0.63)
    for (let k = -1; k <= 1; k++) {
      let h = Fwd(q, 0, 0, k * 0.476),
        len = l * (k === 0 ? 0.728 : 0.566)
      surface(
        7,
        4,
        (u, v) => {
          let split = sin(PI * u) ** 0.835,
            vv = v - 0.5
          return h(
            len * split * vv * (0.576 + 0.081 * sin(13 * u)),
            base + 0.00241 * u + 0.00779 * vv * vv * split + 0.00196 * sin(u * 4.84),
            len * u - 0.00151 * cos(u * tau * 3) * vv,
          )
        },
        herb,
        green,
      )
    }
  }
}
export function tabletopJar(f, x, y, z, index = 0) {
  const h = [0.137, 0.116, 0.17, 0.162][index],
    width = [0.042, 0.048, 0.035, 0.033][index]
  const t = index % 2 ? 0x9d321c : 0x523219
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.003, 0],
      [width * 0.84, 0],
      [width, 0.013],
      [width, h * 0.671],
      [width * 0.9, h * 0.812],
      [width * 0.57, h * 0.851],
      [width * 0.512, h],
      [0.004, h],
    ],
    t,
    index > 1 ? glazed : relish,
    22,
  )
  bar(f, x, y + 0.029, z, x, y + h * 0.65, z, width + 0.00076, 0xe5c689, glazed, 22)
  let badge = Fwd(f, x, z, -0.224 + 0.143 * index)
  face(
    badge,
    0,
    y + 0.023 + h * 0.275,
    width + 0.002,
    width * 1.267,
    h * 0.314,
    textSign(['卤', '辣', '醋', '酱'][index], '#dec38e', '#9c2616', 'Swatow Kai', 'gold'),
  )
  for (let dy of [0.031, h * 0.643])
    bar(f, x, y + dy, z, x, y + dy + 0.00191, z, width + 0.00121, 0xa44326, glazed, 18)
  bar(f, x, y + h, z, x, y + h + 0.012, z, width * 0.519, index % 2 ? 0xa5240e : 0xc58c31, glazed, 16)
  if (index < 2) bar(f, x, y + h + 0.012, z, x, y + h + 0.02, z, 0.01, 0x321f13, glazed, 10)
  else cap(f, x, y + h + 0.012, z, x, y + h + 0.051, z, 0.012, 0.002, 0xcd4a22, glazed, 12)
}
export function tabletopRack(f, x, y, z, a = 0) {
  let q = Fwd(f, x, z, a)
  bx(q, 0, y + 0.015, 0, 0.264, 0.025, 0.124, 0x9b3d24, glazed, true)
  for (let s of [-1, 1]) {
    bx(q, 0, y + 0.031, s * 0.06, 0.263, 0.032, 0.005, 0x953c10, glazed)
    bx(q, 0.13 * s, y + 0.031, 0, 0.005, 0.032, 0.116, 0xa33e21, glazed)
  }
  for (let j = 0; j < 3; j++) tabletopJar(q, (j - 1) * 0.085, y + 0.028, 0, [3, 1, 2][j])
}
export function vapour(f, x, y, z, R = 0.085, h = 0.34, strength = 0.43) {
  steam.push([f(x, y, z).toArray(), R, h, strength, false])
}
