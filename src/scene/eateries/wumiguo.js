import { tongs } from './serving.js'
import {
  mechanize,
  Fwd,
  PI,
  tau,
  bar,
  range,
  pick,
  r,
  cos,
  sin,
  ell,
  surface,
  sqrt,
  contact,
} from '../core/geometry.js'
import { lathe, wheelRing } from '../props/utensils.js'
import { splineTube } from '../core/lettering.js'
import { dumpling, chives, fried, oil, brothwear, lattice, relish } from '../../materials/cookshop.js'
import { chiliSaucer, chopsticks, vapour } from './place-setting.js'

// 商平无米粿 — soft cassava envelope, open glossy chive seam, and a thin
// uneven contact crust that forms only on the parts touching the griddle.
const greens = [0x183512, 0x22421c, 0x39481a, 0x4f6118, 0x2a4610, 0x16391e, 0x4d6323]
const crust = [0xc38b3b, 0xb77022, 0x8b5417, 0xc5822f, 0x9b6129, 0xad6924]
export function cake(f, x, y, z, a = 0, size = 1, done = true, detail = 1, split = false) {
  const q = Fwd(f, x, z, a)
  let phase = range(0.15, 6.12)
  let R = 0.036 * size,
    H = (done ? 0.0218 : 0.029) * size
  const circle = (t) =>
    1 +
    0.063 * cos(3 * t + phase) +
    0.091 * sin(2 * t - 0.9 * phase) +
    0.048 * cos(5 * t + phase) +
    0.028 * cos(9 * t - phase)
  const base = (t, w, dh = 0) => {
    let l = circle(t) * R * w,
      px = l * sin(t),
      pz = l * cos(t) * 0.855
    let dz =
      0.00187 * sin(5 * t + phase) * w +
      0.00184 * sin((8.49 * px) / 0.031 + phase) * sin((6.87 * pz) / 0.031) +
      0.00079 * cos((16 * px) / 0.031 - (14 * pz) / 0.031) +
      0.00044 * cos(px * 842 + pz * 364) * sin(px * 691 - pz * 581 + phase)
    let high = H * (0.976 + 0.036 * sin(t * 3) * w - 0.132 * w * w) + dz + dh
    return q(px, y + high, pz)
  }
  const n = detail > 1 ? 113 : detail ? 26 : 15
  const S = detail > 1 ? 35 : detail ? 8 : 4
  const pr = [
    [0, 0.092],
    [0.522, 0.042],
    [0.837, 0.084],
    [0.937, 0.147],
    [0.985, 0.265],
    [1, 0.454],
    [0.992, 0.545],
    [0.979, 0.636],
    [0.935, 0.747],
    [0.918, 0.802],
    [0.843, 0.896],
  ]
  surface(
    n,
    pr.length - 1,
    (u, v) => {
      let t = tau * u,
        [w, high] = pr[Math.round(v * (pr.length - 1))]
      if (v === 1) return base(t, 0.843)
      let l =
        R *
        w *
        circle(t) *
        (1 +
          0.0256 * sin(12 * t + v * 6.63) +
          0.016 * sin(17 * t + v * 11.17) +
          0.0132 * cos(7 * t + v * 15.4 + phase))
      return q(
        l * sin(t),
        y + high * (H + 0.0015 * sin(5 * t + phase) + 0.001 * sin(13 * t + v * 2.6)),
        l * 0.855 * cos(t),
      )
    },
    dumpling,
    done ? 0xaf9d65 : 0x82a352,
  )
  surface(n, S, (u, v) => base(tau * u, (1 - v) * 0.843), done ? fried : dumpling, done ? 0xe2c087 : 0xa2b776)
  if (detail) {
    let ridges = detail > 1 ? 14 : 6
    // Fold marks only at the rim; at centre one can see through to the chives.
    for (let j = 0; j < ridges; j++) {
      let start = (tau * j) / ridges + range(-0.104, 0.108)
      let L = range(0.074, 0.258),
        ring = range(0.642, 0.772)
      let path = Array.from({ length: 6 }, (_, i) =>
        base(start + (i / 5) * L, ring + 0.033 * sin(i + phase), -0.00014),
      )
      splineTube(path, range(0.0006, 0.00138), done ? 0xc3a065 : 0xd4d7ad, dumpling, 7, 4)
    }
    let count = detail > 1 ? 95 : 10
    for (let k = 0; k < count; k++) {
      let t = k * 2.39,
        b = 0.77 * sqrt((k + r()) / count),
        cp = base(t, b, 0.00004)
      let dry = done && r() < 0.663
      ell(
        cp,
        range(0.00054, 0.001569),
        range(0.00012, 0.00044),
        range(0.00088, 0.00327),
        pick(dry ? crust : greens),
        dry ? fried : chives,
        q.a + range(0, PI),
      )
    }
    if (done) {
      for (let i = 0; i < (detail > 1 ? 16 : 7); i++) {
        let t = tau * r(),
          R0 = range(0.142, 0.761)
        let path = Array.from({ length: 4 }, (_, k) =>
          base(t + 0.067 * k, R0 + 0.067 * sin(k * 2 + phase), 0.000112),
        )
        splineTube(path, 0.00052, pick(crust), fried, 13, 7)
      }
    }
  }
  if (detail > 1) {
    // Small scalloped windows in the skin expose flat, wet cuts of chive.
    for (let j = 0; j < 26; j++) {
      let a = j * 2.399 + phase
      let mid = range(0.23, 0.75),
        k = range(0.062, 0.2),
        l = range(0.05, 0.12),
        tilt = range(-0.21, 0.21)
      let color = pick(greens)
      surface(
        6,
        4,
        (u, v) => {
          let t = a + (u - 0.5) * k
          let h = mid + tilt * (u - 0.5) + (v - 0.5) * l * sin(u * PI) ** 0.4
          let rad = R * circle(t) * (1.01 - 0.48 * (h - 0.439) ** 2)
          return q(sin(t) * rad, y + h * H, cos(t) * rad * 0.855)
        },
        chives,
        color,
      )
    }
  }
  if (done && detail > 1) {
    // Underside browned by the first press. Some of this crust is exposed
    // again for a fraction of a second when the turner rolls the parcel over.
    surface(
      n,
      21,
      (u, v) => {
        let a = u * tau,
          r = v * 0.871 * R * circle(a),
          l = sin(a) * r,
          m = cos(a) * r * 0.855
        return q(
          l,
          y +
            0.000139 +
            0.00049 * sin(l * 472 + phase) * sin(m * 357) +
            0.0012 * v ** 6 +
            0.000218 * cos(l * 946 - m * 789),
          m,
        )
      },
      fried,
      0xc5822f,
    )
    // Amber islands form on the patches that stick to the pan. Scatter
    // uneven broken crumbs around them, leaving green chives in between.
    for (let i = 0; i < 12; i++) {
      const start = phase + 2.399963 * i,
        rad = range(0.21, 0.81),
        col = pick(crust)
      let k = range(0.087, 0.357),
        width = range(0.031, 0.104)
      const spot = (u, v) =>
        base(
          start + k * (u - 0.5),
          rad + width * (v - 0.5) * sin(PI * u) ** 0.4 + 0.038 * sin(u * 4.69 + i),
          0.00034 + 0.00024 * sin(PI * u) * sin(PI * v),
        )
      surface(7, 3, spot, fried, col)
      for (let m = 0; m < 3; m++) {
        const pt = spot(r(), r())
        ell(
          pt,
          range(0.00042, 0.00131),
          0.00042,
          range(0.00052, 0.00139),
          m % 2 ? 0x854411 : 0xc57c28,
          fried,
          start + 0.12 * m,
        )
      }
    }
  }
  if (split) {
    // A torn mouth in the parcel. The cut glossy leaves pass under two flaps.
    surface(
      13,
      5,
      (u, v) =>
        q(
          (u - 0.5) * 0.046,
          y + H * (0.19 + 0.646 * v) + 0.001 * sin(u * 18),
          0.0294 - 0.0078 * (2 * u - 1) ** 2 + 0.002 * sin(v * PI),
        ),
      chives,
      0x1f320c,
    )
    for (let i = 0; i < 68; i++) {
      let u = range(-0.02, 0.02),
        dy = range(0.005, 0.0187)
      let dz = 0.0299 - 0.0068 * (u / 0.022) ** 2 + 0.0017 * sin(i * 2.97)
      let g = Fwd(q, u, dz, i * 2.38),
        L = range(0.0034, 0.008),
        W = range(0.0011, 0.0024)
      const color = pick(greens),
        a = range(-0.35, 0.35)
      // Folded chive ribbons have a darker wet middle and thin cut edges.
      surface(
        7,
        5,
        (s, v) => {
          const t = L * (s - 0.5),
            r = W * (v - 0.5)
          return g(
            t,
            y + dy + sin(s * PI) * 0.00118 + a * t + r * 0.94,
            r * 0.62 + 0.00063 * cos(PI * v) * sin(s * PI),
          )
        },
        chives,
        color,
      )
      if (i % 3 === 0) {
        ell(g(0.00076, y + dy + 0.00039, 0.00014), 0.00168, 0.00113, 0.00087, pick(greens), chives, g.a)
      }
    }
    for (let side of [-1, 1]) {
      const shell = (u, v) => {
        let dx = 0.046 * (u - 0.5),
          gap = sin(PI * u)
        let h = H * (side === 1 ? 0.715 : 0.198)
        return q(
          dx,
          y + h + 0.00084 * cos(u * 21.2) + side * 0.00331 * v,
          0.0319 -
            0.0092 * ((u - 0.5) * 2) ** 2 +
            0.00083 * sin(u * 35) +
            0.00049 * cos(v * PI) -
            0.00381 * v * gap,
        )
      }
      surface(37, 6, shell, dumpling, 0xb68f55)
      splineTube(
        Array.from({ length: 28 }, (_, k) => shell(k / 27, 0)),
        0.00091,
        0xb88e59,
        dumpling,
        32,
        5,
      )
    }
  }
}
export function basket(f, x, y, z, R = 0.258, level = 1) {
  let q = Fwd(f, x, z, -0.191),
    brim = y + 0.074
  lathe(
    q,
    0,
    y,
    0,
    [
      [0, 0.006],
      [R * 0.696, 0.004],
      [R * 0.863, 0.016],
      [R * 0.973, 0.053],
      [R, 0.072],
      [R * 0.98, 0.078],
      [R * 0.941, 0.056],
      [R * 0.783, 0.019],
      [R * 0.64, 0.018],
      [0, 0.018],
    ],
    0x937049,
    lattice,
    52,
  )
  for (let j = 0; j < 3; j++)
    wheelRing(
      q,
      0,
      brim - j * 0.0088,
      0,
      R - j * 0.0054,
      0.0047,
      j === 0 ? 0x6d4625 : 0xba8451,
      lattice,
      51,
      4,
    )
  for (let i = -11; i <= 11; i++)
    for (let j = 0; j < 2; j++) {
      let a = R * i * 0.077,
        b = sqrt(R * R * 0.832 - a * a),
        p = j ? Fwd(q, 0, 0, PI * 0.5) : q
      bar(
        p,
        a,
        y + 0.017 + j * 0.003,
        -b,
        a,
        y + 0.017 + j * 0.003,
        b,
        0.0035,
        (i + j) % 2 ? 0xa9783e : 0xbc8e58,
        lattice,
        5,
      )
    }
  for (let i = 0; i < 49; i++) {
    let t = (i * tau) / 49
    let g = Fwd(q, 0, 0, t)
    splineTube(
      [
        g(0, y + 0.018, R * 0.813),
        g(0.002, brim - 0.012, R * 0.93),
        g(0.002, brim + 0.006, R * 0.991),
        g(0, brim - 0.004, R + 0.005),
        g(0, brim - 0.028, R * 0.941),
      ],
      0.00289,
      i % 2 ? 0xc99557 : 0x926331,
      lattice,
      8,
      4,
    )
  }
  const count = Math.round(32 * (R / 0.25) ** 2)
  for (let j = 0; j < count; j++) {
    let angle = j * 2.399,
      rad = sqrt((j + 0.1) / count) * 0.842 * R
    let s = range(0.927, 1.142)
    let u = rad * sin(angle),
      v = rad * cos(angle),
      b = y + 0.019 + 0.016 * (rad / R) ** 3
    cake(q, u, b, v, angle + 0.561, s, false, level && j % 4 === 0 ? 1 : 0)
    if (j < count * 0.759)
      cake(
        q,
        u + 0.013 * sin(j * 11.1),
        b + 0.025,
        v + 0.019 * cos(16.7 * j),
        angle + 0.87,
        s * 0.971,
        false,
        level && j % 2 === 0 ? 1 : 0,
      )
  }
}
export function tinPlate(f, [x, y, z, a]) {
  const g = Fwd(f, x, z, a),
    q = Fwd(g, -0.017, 0.01, -0.08)
  const R = 0.119
  lathe(
    q,
    0,
    y,
    0,
    [
      [0, 0.002],
      [0.073, 0.001],
      [0.088, 0.007],
      [0.098, 0.016],
      [0.107, 0.023],
      [R, 0.025],
      [R, 0.027],
      [0.107, 0.026],
      [0.097, 0.02],
      [0.084, 0.009],
      [0.069, 0.005],
      [0.042, 0.0049],
      [0, 0.005],
    ],
    0x928f84,
    brothwear,
    86,
  )
  wheelRing(q, 0, y + 0.026, 0, R, 0.00185, 0xd2c4af, brothwear, 54, 5)
  wheelRing(q, 0, y + 0.009, 0, 0.082, 0.00114, 0x96937f, brothwear, 44, 5)
  for (let [i, [x0, z0, rot, diameter]] of [
    [-0.056, -0.026, 0.306, 0.989],
    [0.018, -0.049, 0.91, 1.103],
    [0.053, 0.024, 1.33, 1.016],
    [-0.031, 0.039, -0.224, 1.154],
  ].entries()) {
    let bottom = y + 0.0064
    cake(q, x0, bottom, z0, rot, diameter, true, 2, i === 3)
  }
  // One last cake overlaps the others, so the silhouettes separate at table level.
  let centre = g(-0.0245, y + 0.037, 0.0033)
  const done = mechanize(centre, g(1, 0, 0).sub(g(0, 0, 0)), 1, 37)
  cake(q, -0.008, y + 0.0263, -0.006, 0.513, 1.084, true, 2, true)
  done()
  // A bead gathers at the low seam after the dip. Break the narrow neck
  // separately from the falling drop so the strip cannot stretch past it.
  const axis = g(1, 0, 0).sub(g(0, 0, 0))
  for (const mode of [39, 40]) {
    const close = mechanize(centre, axis, 1, mode)
    if (mode === 39) {
      const band = [
        [0.0043, 0.0],
        [0.0033, 0.0028],
        [0.0019, 0.0057],
        [0.00135, 0.0092],
        [0.00117, 0.0121],
        [0, 0.01265],
      ]
      surface(
        16,
        band.length - 1,
        (u, v) => {
          const [radius, h] = band[Math.round(v * (band.length - 1))]
          return g(-0.0245 + radius * cos(u * tau), y + 0.037 - h, 0.0033 + radius * sin(u * tau))
        },
        relish,
        0xc9290a,
      )
    } else {
      ell(centre, 0.00279, 0.00397, 0.00269, 0xce2c0a, relish, 0.2)
    }
    close()
  }
  tongs(g, -0.0245, y + 0.038, 0.0033, 38)
  for (let i = 0; i < 37; i++) {
    let d = range(0.017, 0.083),
      t = range(0, tau)
    ell(
      q(d * cos(t), y + 0.00572 + 0.002 * (d / 0.083) ** 4, d * sin(t)),
      0.0016,
      0.00043,
      0.001,
      i % 4 ? 0xdca849 : 0x7e3c0a,
      i % 4 ? oil : fried,
      t,
    )
  }
  contact(q(0, y + 0.001, 0), 0.261, 0.254, q.a, 0.615)
  vapour(q, -0.01, y + 0.045, 0.015, 0.058, 0.286, 0.343)
  chiliSaucer(g, 0.137, y, 0.116, 0.051, false)
  chopsticks(g, -0.159, y, 0.026, 0.149, 0.018, 0.259, 0.001)
}
