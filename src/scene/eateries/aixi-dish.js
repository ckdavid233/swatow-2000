import { noodleLift } from './serving.js'
import { Fwd, PI, bx, cos, sin, range, pick, tau, ell, contact, surface, sqrt } from '../core/geometry.js'
import { lathe } from '../props/utensils.js'
import { splineTube } from '../core/lettering.js'
import {
  eggThread,
  leanPork,
  braise,
  sesame,
  oil,
  noodleRaw,
  brothwear,
  glazed,
} from '../../materials/cookshop.js'
import { riceBowl, chiliSaucer, chopsticks, spoon, scallion, coriander, vapour } from './place-setting.js'

// Guoping Road. The strands are curves with a continuous 3D section, including
// those draped over the pile in the enamel tray and those inside the skimmer.
const wheat = [0xd29b4c, 0xd7a45d, 0xcd8d40, 0xdab466, 0xd69c4c, 0xd9a859, 0xc58338, 0xe1ab5b]
// Each portion has thin, hand-cut pieces rather than a single topping mesh.
// Keep the right foreground clear for the lifted strands.
const slicesAt = [
  [-0.051, 0.0026, 0.019, 0.806, 0.056, 0.037, 0.066],
  [-0.017, 0.0024, 0.054, -0.203, 0.052, 0.032, -0.088],
  [0.059, 0.0027, -0.012, -1.252, 0.058, 0.034, 0.061],
  [0.023, 0.0032, -0.044, 0.544, 0.064, 0.037, 0.086],
  [-0.032, 0.0038, -0.029, -0.557, 0.065, 0.035, -0.065],
  [-0.003, 0.0059, -0.004, 0.311, 0.061, 0.036, 0.046],
  [-0.032, 0.0053, 0.029, -0.511, 0.041, 0.023, -0.073],
  [0.039, 0.0055, -0.038, -0.932, 0.041, 0.027, 0.091],
]
function coverHeight(x, z, h) {
  let dh = 0
  for (const [u, , v, a, l, w] of slicesAt) {
    const dx = x - u,
      dz = z - v
    const X = (dx * cos(a) - dz * sin(a)) / (l * 0.552)
    const Z = (dx * sin(a) + dz * cos(a)) / (w * 0.568)
    const k = Math.min(1, Math.max(0, (1.64 - X * X - Z * Z) * 2.19))
    dh = Math.max(dh, k)
  }
  const limit = 0.1024 - 2.927 * (x * x + z * z)
  return h - Math.max(0, h - limit) * dh
}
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
      level = (i / count - 0.416) * Math.min(0.0079, h * 0.253)
    let n = quality > 1 ? 44 : 15
    for (let j = 0; j <= n; j++) {
      const u = j / n,
        theta = u * tau,
        lap = theta * weave + beta
      let length = (2 * u - 1) * l
      let along = length + 0.089 * sin(lap) * sin(PI * u) + 0.025 * sin(7 * theta + beta)
      let across =
        offset +
        shift * sin(lap - 1.334) +
        0.101 * sin(freq * theta + beta) +
        0.042 * sin(5.313 * theta + beta * 0.831) +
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
      if (quality === 2 && !raw && w > 0.091) {
        yy = y - 0.06444 + coverHeight(a * w, b * d, yy - y + 0.06444)
      }
      points.push(q(a * w, yy, b * d))
    }
    splineTube(
      points,
      range(0.00103, 0.00149) * (raw ? 1.19 : 1.084),
      pick(raw ? salted : wheat),
      raw ? noodleRaw : eggThread,
      quality > 1 ? 145 : quality ? 30 : 17,
      quality > 1 ? 9 : 4,
    )
  }
  // A second, circumferential layer hides the packed core. Loose tails
  // undercut the crest of a raw mound and curl back onto the enamel.
  const layers = raw ? 44 : quality > 0 ? 21 : 5
  for (let i = 0; i < layers; i++) {
    const start = 2.399963 * i + noise,
      rise = (i + 0.5) / layers
    const steps = raw ? 33 : 23,
      band = raw ? 2.8 : 2.11
    let pts = []
    for (let j = 0; j <= steps; j++) {
      const u = j / steps,
        a = start + band * u + 0.068 * sin(14 * u + start)
      let v = rise + 0.116 * sin(u * 12 + start) + 0.046 * cos(u * 23.32 + noise)
      let rad = 0.998 - 0.275 * v * v + 0.023 * cos(u * 35 + start)
      let slope = 0.099 + 0.594 * v + 0.051 * sin(u * 31 - start)
      let dx = cos(a) * rad,
        dz = sin(a) * rad
      let ht = Math.max(0.01, slope) - 0.093 * (2 * u - 1) ** 6
      pts.push(q(w * dx, y + h * ht, d * dz))
    }
    splineTube(
      pts,
      range(0.00107, 0.00147),
      pick(raw ? salted : wheat),
      raw ? noodleRaw : eggThread,
      raw ? 46 : quality > 1 ? 69 : 34,
      quality > 1 ? 8 : 5,
    )
  }
}
function pork(f, x, y, z, angle, length, width, tilt, idx, hot = false) {
  const q = Fwd(f, x, z, angle)
  let seed = 1.784 * idx,
    k = range(0.0014, 0.0025),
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
      0.024 * cos(13 * a + seed) +
      0.0137 * sin(17 * a + seed * 0.5) +
      0.026 * cos(9 * a - seed * 0.73)
    let dx = l * Math.sign(c) * Math.abs(c) ** 0.737 * p * v,
      dz = w * Math.sign(s) * Math.abs(s) ** 0.715 * (0.936 + 0.081 * c) * p * v
    let curve =
      k * (0.772 * sin(c * 3.793 * v + seed) + 0.423 * sin(7 * s * v + c * v) + 0.144 * sin(a * 9) * v * v) +
      0.00056 * v * v +
      0.000484 * sin((7.61 * dx) / l + seed) * sin((4.339 * dz) / w - seed) +
      0.00019 * sin((19.91 * dz) / w + 0.97 * idx) +
      0.000174 * sin(dx * 1876 + seed + 1.76 * sin(dz * 282)) * cos(dz * 494 - seed) -
      0.000529 * v ** 8 +
      0.000267 * v ** 6 * sin(26 * a + seed)
    const X = x + dx * cos(angle) + dz * sin(angle)
    const Z = z + dz * cos(angle) - dx * sin(angle)
    const slope = hot ? 0 : -2.894 * (X * X + Z * Z)
    return q(dx, y + curve + tilt * dz + 0.043 * dx + extra + slope, dz)
  }
  let col = hot ? 0xe5c69f : pick([0xd29f85, 0xe6b19b, 0xd49c84, 0xca896e, 0xdca88b])
  const thickness = (u) =>
    0.00274 + 0.000428 * sin(tau * 5 * u + seed) + 0.00028 * sin(tau * 12 * u - 0.533 * seed)
  surface(97, 26, (u, v) => loc(u, v, 0), leanPork, col)
  surface(
    97,
    8,
    (u, v) => loc(u, 1 + (0.033 + 0.009 * sin(13.7 * u + seed)) * sin(v * PI), -thickness(u) * v),
    braise,
    idx % 3 === 2 ? 0xb17347 : 0xd29a70,
  )
  surface(97, 8, (u, v) => loc(u, v, -thickness(u) * v - 0.00237 * (1 - v)), leanPork, 0x99552f)
  let start = 0.052 + 0.146 * (idx % 3)
  surface(
    16,
    3,
    (u, v) => loc(start + u * 0.312, 1 - (0.027 + 0.073 * sin(u * PI)) * v, 0.00009 + 0.00028 * sin(PI * v)),
    leanPork,
    0xf2cd9e,
  )
  if (!hot) {
    // Short islands of braising liquid sit flush with the tapering edge.
    // All fine fibres at the centre belong to the cut surface shader.
    for (let j = 0; j < 3; j++) {
      const origin = (0.371 * j + 0.172 * idx) % 1
      const span = 0.127 + 0.044 * cos(j + seed)
      surface(
        18,
        4,
        (s, v) => {
          let q = origin + span * s
          const slip = sin(PI * s) ** 0.61
          return loc(
            q,
            0.996 - (0.032 + 0.021 * cos(q * 74 + seed)) * slip * v,
            0.00025 * slip * sin(v * PI) + 0.000046,
          )
        },
        braise,
        j === 2 ? 0xb16d38 : 0xa26339,
      )
    }
  }
  // Reuse the slice parameterization for fried garlic and celery so they
  // follow the actual surface rather than a flat layer above the bowl.
  return (u, v) => {
    const pos = loc(u, v, 0.00069)
    const offset = pos.clone().sub(f(0, 0, 0))
    return [offset.x * cos(f.a) - offset.z * sin(f.a), pos.y, offset.z * cos(f.a) + offset.x * sin(f.a)]
  }
}
export function dryNoodles(f, x, y, z, full = true) {
  const q = Fwd(f, x, z)
  let rim = riceBowl(q, 0, y, 0, 0.104, 0xf4ebdb, 0x235b79, full ? 109 : 26)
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
  nest(q, 0, rim - 0.012, 0, 0.093, 0.091, 0.037, full ? 161 : 53, false, full ? 2 : 0)
  let b = rim + 0.0294
  let slices = []
  for (let [i, [u, h, v, a, L, W, tilt]] of slicesAt.entries())
    slices.push(pork(q, u, b + h, v, a, L, W, tilt, i))
  if (full) {
    for (let i = 0; i < 63; i++) {
      const [dx, h, dz] = slices[i % slices.length]((i * 0.61803) % 1, range(0.126, 0.918))
      const c = i % 5
      if (c <= 1) {
        let g = Fwd(q, dx, dz, i * 1.31)
        const col = pick([0x90431a, 0x632909, 0xb66722, 0x99531c, 0xc98b4d, 0x7b4314])
        const r = range(0.00063, 0.00204)
        ell(g(0, h, 0), r, 0.00117, r * 1.431, col, braise, g.a)
        if (c === 1) ell(g(0.0005, h + 0.00072, 0.0002), r * 0.46, 0.00071, r * 0.67, 0xc3893a, braise, g.a)
      } else {
        scallion(
          q,
          dx,
          h + 0.00053,
          dz,
          i * 0.7,
          pick([0x478e36, 0x90af48, 0x73ae33, 0x437f2d]),
          range(0.00142, 0.00287),
          range(0.0029, 0.0056),
        )
      }
    }
    for (let [u, v, a] of [
      [-0.006, -0.005, 2.9],
      [-0.017, -0.003, -0.214],
      [-0.021, 0.012, -1.303],
      [-0.023, -0.023, -1.962],
    ])
      coriander(q, u, b + 0.0055 - 2.96 * (u * u + v * v), v, a, 0.0171)
  }
  vapour(q, 0, b + 0.021, 0, 0.07, 0.315, 0.579)
  contact(q(0, y + 0.001, 0), 0.186, 0.187, q.a, 0.546)
}
function boneBroth(f, x, y, z) {
  const q = Fwd(f, x, z)
  const R = 0.0983,
    t = riceBowl(q, 0, y, 0, R, 0xf2eddf, 0x2b516d, 96) - 0.0146
  // The broth itself is shaded in the light pass, between the meniscus
  // and the geometry below it. The fish cake has a pepper-flecked cut face.
  for (let i = 0; i < 5; i++) {
    let a = i * 2.399,
      dx = 0.042 * sin(a),
      dz = 0.038 * cos(a),
      ht = t - 0.024 + 0.007 * sin(i * 3)
    const g = Fwd(q, dx, dz, a + 0.41)
    ell(g(0, ht, 0), 0.029, 0.0068, 0.0143, 0xf3e8cc, leanPork, g.a)
    for (let k = 0; k < 6; k++) {
      let u = 0.021 * cos(k * 2.399),
        v = 0.008 * sin(k * 2.399)
      ell(g(u, ht + 0.00458, v), 0.00091, 0.00084, 0.00094, 0x614731, braise, g.a)
    }
  }
  for (let [i, [u, v]] of [
    [-0.048, 0.023],
    [0.007, -0.041],
    [-0.016, -0.019],
  ].entries()) {
    let a = Fwd(q, u, v, 0.41 * i)
    surface(
      22,
      13,
      (s, w) => {
        let u = s * tau,
          k = PI * w,
          b = 1 + 0.025 * sin(3 * u + 5 * k) + 0.043 * cos(4 * k - 7 * u) + 0.017 * sin(12 * u + 9 * k)
        return a(0.0175 * b * sin(k) * sin(u), t - 0.009 - 0.0164 * b * cos(k), 0.0172 * b * sin(k) * cos(u))
      },
      leanPork,
      i === 1 ? 0xe8d6ab : 0xf3eace,
    )
  }
  for (let [i, [u, v, a]] of [
    [-0.008, 0.031, 0.31],
    [-0.025, -0.029, -0.763],
    [0.001, 0.006, 0.846],
  ].entries())
    pork(q, u, t - 0.0042 - i * 0.0011, v, a, 0.057, 0.025, 0.211 - i * 0.209, i + 7, true)
  for (let i = 0; i < 55; i++) {
    let a = 2.399 * i,
      d = range(0.009, 0.082),
      x = sin(a) * d,
      z = cos(a) * d
    if (i % 6 === 0) scallion(q, x, t + 0.0007, z, a + 0.1, 0x678048, 0.0025)
    else
      ell(
        q(x, t + 0.00004, z),
        range(0.00043, 0.00159),
        0.00018,
        range(0.00051, 0.00197),
        0xf4d48a,
        oil,
        q.a + a,
      )
  }
  // Chips of pickled mustard lie under the oil, partly visible through the broth.
  for (let j = 0; j < 23; j++) {
    const theta = 2.39996 * j,
      dx = 0.057 * cos(theta),
      dz = 0.066 * sin(theta)
    if (dx > 0.017 && dz > 0.012) continue
    const a = Fwd(q, dx, dz, theta + 0.7)
    const w = 0.0034 + 0.0016 * cos(1.37 * j),
      l = 0.008 + 0.004 * sin(j)
    surface(
      8,
      4,
      (u, v) =>
        a(
          (u - 0.5) * l,
          t - 0.0026 + 0.0013 * sin(u * 6 + j) + 0.0011 * cos(v * 5),
          w * (v - 0.5) * (0.73 + 0.22 * cos(u * 8)),
        ),
      braise,
      [0x918245, 0xa18d46, 0x86752c, 0x746421][j % 4],
    )
  }
  spoon(q, 0.039, t - 0.012, 0.009, -1.028, 0.145)
  vapour(q, 0, t + 0.003, 0, 0.071, 0.429, 0.806)
  contact(q(0, y + 0.001, 0), 0.201, 0.201, q.a, 0.413)
}
export function supperForOne(f, [x, y, z, a]) {
  const q = Fwd(f, x, z, a)
  dryNoodles(q, -0.085, y, 0.044, true)
  noodleLift(q, -0.054, y, 0.078)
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
