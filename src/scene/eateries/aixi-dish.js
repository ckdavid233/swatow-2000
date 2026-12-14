import { noodleLift } from './serving.js'
import { Fwd, PI, bx, cos, sin, range, pick, tau, ell, contact, surface, sqrt } from '../core/geometry.js'
import { lathe } from '../props/utensils.js'
import { splineTube } from '../core/lettering.js'
import {
  eggThread,
  leanPork,
  braise,
  sesame,
  soup,
  oil,
  noodleRaw,
  brothwear,
  glazed,
} from '../../materials/cookshop.js'
import { riceBowl, chiliSaucer, chopsticks, spoon, scallion, coriander, vapour } from './place-setting.js'

// Guoping Road. The strands are curves with a continuous 3D section, including
// those draped over the pile in the enamel tray and those inside the skimmer.
const wheat = [0xd6a14a, 0xe2b565, 0xcc9748, 0xefd183, 0xd6933c, 0xe1ae50, 0xc48535, 0xe6b971]
const salted = [0xe4ca8f, 0xd9bf85, 0xe8cd92, 0xf5dd9c, 0xd6b574, 0xd3b788]
export function nest(f, x, y, z, w, d, h, count = 106, raw = false, quality = 1) {
  const q = Fwd(f, x, z)
  const noise = range(0, 6.28)
  function top(a, b) {
    let rr = Math.sqrt(a * a + b * b)
    return (
      y +
      h *
        (0.092 +
          Math.max(0, 1 - rr ** 1.956) ** 0.596 *
            (0.787 +
              0.036 * sin(5.52 * a + noise) +
              0.058 * cos(11.6 * b + 5.1 * a) +
              0.021 * sin(16.87 * a - 9.8 * b)))
    )
  }
  surface(
    35,
    13,
    (u, v) => {
      let a = sin(tau * u) * (1 - v),
        b = cos(tau * u) * (1 - v)
      return q(w * a * 0.979, top(a, b) - 0.0042, d * b * 0.979)
    },
    raw ? noodleRaw : sesame,
    raw ? 0xb9985c : 0x9a5922,
  )
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963 + range(-0.19, 0.19),
      offset = range(-0.826, 0.826)
    let l = sqrt(0.886 - offset * offset),
      beta = range(0, tau),
      shift = range(0.015, 0.199),
      weave = range(1.796, 3.113)
    let points = [],
      freq = range(0.878, 1.481),
      level = (i / count - 0.368) * Math.min(0.009, h * 0.26)
    let n = quality > 1 ? 24 : 15
    for (let j = 0; j <= n; j++) {
      const u = j / n,
        theta = u * tau,
        lap = theta * weave + beta
      let length = (2 * u - 1) * l
      let along = length + 0.089 * sin(lap) * sin(PI * u) + 0.025 * sin(7 * theta + beta)
      let across =
        offset +
        shift * sin(lap - 1.334) +
        0.109 * sin(freq * theta + beta) +
        0.0211 * cos(5.119 * theta + beta)
      let shrink = Math.max(1, Math.hypot(along, across) / 0.997)
      let a = (along * cos(angle) - across * sin(angle)) / shrink
      let b = (along * sin(angle) + across * cos(angle)) / shrink
      let yy =
        top(a, b) +
        level +
        0.0027 * sin(lap + angle) +
        0.0019 * sin(theta * 4.14 + noise) -
        0.008 * (2 * u - 1) ** 8
      points.push(q(a * w, yy, b * d))
    }
    splineTube(
      points,
      range(0.00104, 0.001382) * (raw ? 1.19 : 1),
      pick(raw ? salted : wheat),
      raw ? noodleRaw : eggThread,
      quality > 1 ? 72 : quality ? 30 : 17,
      quality > 1 ? 6 : 4,
    )
  }
}
function pork(f, x, y, z, angle, length, width, tilt, idx, hot = false) {
  const q = Fwd(f, x, z, angle)
  let seed = 1.784 * idx,
    k = range(0.0021, 0.0033),
    w = width * 0.5,
    l = length * 0.5
  // The dish is cut across boiled pork. The cured edge curls and has its
  // own dark soy stain and the lighter seam of fat underneath.
  function loc(u, v, extra = 0) {
    let a = u * tau,
      c = cos(a),
      s = sin(a)
    let p =
      1 +
      0.062 * sin(a * 2 - seed) +
      0.073 * sin(a * 3 + seed) +
      0.047 * cos(a * 6 + 2.84) +
      0.021 * cos(13 * a + seed)
    let dx = l * c * p * v,
      dz = w * s * (0.936 + 0.081 * c) * p * v
    let curve =
      k * (0.772 * sin(c * 3.793 * v + seed) + 0.423 * sin(7 * s * v + c) + 0.144 * sin(a * 9) * v * v) +
      0.0027 * v * v
    return q(dx, y + curve + tilt * dz + 0.055 * dx + extra, dz)
  }
  let col = hot ? 0xd7a676 : pick([0xdbaf8a, 0xe6ba98, 0xe3b499, 0xc68f6e, 0xe5ad8d])
  surface(31, 7, (u, v) => loc(u, v, 0), leanPork, col)
  surface(
    31,
    4,
    (u, v) => loc(u, 1 + 0.023 * sin(v * PI), -0.0044 * v),
    braise,
    idx % 3 === 2 ? 0xb17347 : 0xd29a70,
  )
  surface(31, 3, (u, v) => loc(u, v, -0.00439), leanPork, 0x99552f)
  let start = 0.052 + 0.146 * (idx % 3)
  surface(
    16,
    3,
    (u, v) => loc(start + u * 0.312, 1 - (0.056 + 0.124 * sin(u * PI)) * v, 0.00048 + 0.00056 * sin(PI * v)),
    leanPork,
    0xffdbad,
  )
  // Thin streak of sauce follows a short segment of the fibrous cut edge.
  let line = Array.from({ length: 13 }, (_, i) =>
    loc(0.432 + i * 0.025, 0.926 + 0.02 * sin(i * 2.8), 0.00039),
  )
  splineTube(line, 0.00047, 0xbc8155, braise, 22, 4)
}
export function dryNoodles(f, x, y, z, full = true) {
  const q = Fwd(f, x, z)
  let rim = riceBowl(q, 0, y, 0, 0.104, 0xf4ebdb, 0x235b79, full ? 57 : 26)
  lathe(
    q,
    0,
    rim - 0.019,
    0,
    [
      [0, 0],
      [0.083, 0],
      [0.087, 0.009],
      [0.04, 0.016],
      [0, 0.02],
    ],
    0x90451e,
    sesame,
    37,
  )
  nest(q, 0, rim - 0.012, 0, 0.093, 0.091, 0.039, full ? 134 : 53, false, full ? 2 : 0)
  let b = rim + 0.026
  for (let [i, [u, h, v, a, L, W, tilt]] of [
    [-0.048, 0.001, 0.026, 0.826, 0.071, 0.036, 0.171],
    [0.006, 0.002, 0.05, -0.13, 0.071, 0.035, -0.173],
    [0.046, 0.003, 0.026, -0.899, 0.062, 0.036, -0.093],
    [0.038, 0.008, -0.014, -1.29, 0.067, 0.041, 0.185],
    [-0.036, 0.014, -0.003, 0.23, 0.078, 0.035, -0.19],
    [0.007, 0.011, -0.034, -0.168, 0.059, 0.039, 0.096],
  ].entries())
    pork(q, u, b + h, v, a, L, W, tilt, i)
  if (full) {
    for (let i = 0; i < 38; i++) {
      let z0 = (i + 1) / 39,
        theta = i * 2.399
      let dx = cos(theta) * 0.076 * sqrt(z0),
        dz = sin(theta) * 0.062 * sqrt(z0)
      let h = b + 0.019 - 0.022 * z0 + 0.0024 * sin(i)
      if (i % 3 === 2)
        ell(q(dx, h, dz), 0.0026, 0.0015, 0.0021, pick([0xa65312, 0x873f0f, 0xcb873c]), braise, q.a + i)
      else
        scallion(
          q,
          dx,
          h,
          dz,
          i * 0.7,
          pick([0x24711d, 0x6d9d2a, 0x68a031, 0x3d6323]),
          range(0.0013, 0.0033),
          range(0.0035, 0.006),
        )
    }
    for (let [u, v, a] of [
      [0.011, 0.005, 2.9],
      [0.024, -0.003, -0.214],
      [0.019, 0.016, -1.303],
      [-0.022, -0.023, -1.962],
    ])
      coriander(q, u, b + 0.016, v, a, 0.026)
  }
  vapour(q, 0, b + 0.021, 0, 0.07, 0.315, 0.579)
  contact(q(0, y + 0.001, 0), 0.186, 0.187, q.a, 0.546)
}
function boneBroth(f, x, y, z) {
  const q = Fwd(f, x, z)
  const R = 0.0983,
    t = riceBowl(q, 0, y, 0, R, 0xf2eddf, 0x2b516d, 47) - 0.0146
  lathe(
    q,
    0,
    t,
    0,
    [
      [0, -0.022],
      [0.071, -0.019],
      [0.089, 0.00064],
      [0.084, 0.00009],
      [0.011, 0],
      [0, 0],
    ],
    0xc6a777,
    soup,
    51,
  )
  for (let [i, [u, v]] of [
    [-0.042, 0.033],
    [0.045, -0.037],
    [0.036, -0.007],
  ].entries()) {
    let a = Fwd(q, u, v, 0.41 * i)
    surface(
      22,
      13,
      (s, w) => {
        let u = s * tau,
          k = PI * w,
          b = 1 + 0.025 * sin(3 * u + 5 * k) + 0.043 * cos(4 * k - 7 * u) + 0.017 * sin(12 * u + 9 * k)
        return a(0.0175 * b * sin(k) * sin(u), t - 0.005 - 0.0164 * b * cos(k), 0.0172 * b * sin(k) * cos(u))
      },
      leanPork,
      i === 1 ? 0xe8d6ab : 0xf3eace,
    )
  }
  for (let [i, [u, v, a]] of [
    [-0.008, 0.031, 0.31],
    [-0.025, -0.029, -0.763],
    [0.034, 0.029, 0.846],
  ].entries())
    pork(q, u, t + 0.0023, v, a, 0.057, 0.025, 0.211 - i * 0.209, i + 7, true)
  for (let i = 0; i < 55; i++) {
    let a = 2.399 * i,
      d = range(0.009, 0.082),
      x = sin(a) * d,
      z = cos(a) * d
    if (i % 6 === 0) scallion(q, x, t + 0.002, z, a + 0.1, 0x678048, 0.0025)
    else
      ell(
        q(x, t + 0.00027, z),
        range(0.0008, 0.0026),
        0.00038,
        range(0.00051, 0.0022),
        0xd9ac54,
        oil,
        q.a + a,
      )
  }
  spoon(q, 0.044, t - 0.003, 0.026, -0.41, 0.131)
  vapour(q, 0, t + 0.003, 0, 0.071, 0.429, 0.806)
  contact(q(0, y + 0.001, 0), 0.201, 0.201, q.a, 0.413)
}
export function supperForOne(f, [x, y, z, a]) {
  const q = Fwd(f, x, z, a)
  dryNoodles(q, -0.085, y, 0.044, true)
  noodleLift(q, -0.063, y, 0.061)
  boneBroth(q, 0.099, y, -0.085)
  chiliSaucer(q, 0.088, y, 0.102, 0.047, true)
  chopsticks(q, -0.216, y, 0.013, -0.108, 0.017, 0.257, 0.001)
}
export function enamelTray(f, x, y, z, angle = 0, high = false) {
  const q = Fwd(f, x, z, angle),
    w = 0.477,
    d = 0.329
  bx(q, 0, y + 0.002, 0, w, 0.011, d, 0xf3ecd7, glazed, true)
  for (let s of [-1, 1]) {
    bx(q, 0, y + 0.021, s * d * 0.488, w - 0.014, 0.034, 0.012, 0xdcdac8, glazed)
    bx(q, s * w * 0.49, y + 0.021, 0, 0.011, 0.034, d - 0.014, 0xdcd9c6, glazed)
  }
  let path = []
  for (let i = 0; i < 4; i++) {
    let a = i * PI * 0.5
    for (let j = 0; j <= 5; j++) {
      let theta = a + (j / 5) * PI * 0.5
      path.push(
        q(
          (i === 0 || i === 3 ? 1 : -1) * (w * 0.5 - 0.016) + cos(theta) * 0.014,
          y + 0.04,
          (i < 2 ? 1 : -1) * (d * 0.5 - 0.016) + sin(theta) * 0.014,
        ),
      )
    }
  }
  splineTube(path, 0.0046, high ? 0x665c50 : 0x183a6c, high ? brothwear : glazed, 63, 6, true)
  for (let s of [-1, 1])
    nest(q, 0.082 * s, y + 0.019, 0.011 * s, 0.152, 0.14, high ? 0.092 : 0.063, 95, true, 1)
  nest(q, -0.026, y + 0.039, -0.018, 0.159, 0.122, high ? 0.103 : 0.081, 101, true, 1)
}
