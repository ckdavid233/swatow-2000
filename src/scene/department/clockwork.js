import {
  Fwd,
  PI,
  up,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  face,
  mechanize,
  metal,
  rod,
  sin,
  source,
  surface,
  tau,
} from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { textSign, roadRail, rubberMat } from '../core/signs.js'
import { circularStrip, splineTube } from '../core/lettering.js'
import { wheelRing } from '../props/utensils.js'
import { bakelite, hansom, prism, apricot, satin, aggregate } from '../../materials/department.js'
import { STORE, TOY } from '../../shared/department.js'
import { hall } from './layout.js'
import { pressedShell, hub } from './pressed-tin.js'
import { oldEnamel, porcelain } from '../../materials/tableware.js'

// Original display piece, not a claim about the store's inventory. A tin
// bus circles a hand-built, one-thirtieth-scale pavilion. Sections rotate
// around the vertical spindle. Nothing here is a video or a sprite.
const ocean = 0x335552,
  brass = 0xb9904a,
  vintage = 0xd0b27b,
  cherry = 0xaa3422,
  cream = 0xe9d4a4
const rubber = 0x292522,
  smoke = 0x474338

export function tinBus(f, x, y, z, a = 0, col = cherry, detailed = true, running = false) {
  const g = Fwd(f, x, z, a)
  const wheel = 0.0274
  // The narrow ledge under the roof and the pressed chassis give the
  // windows, belt line and mudguards a different outline seen edge-on.
  if (running) pressedShell(g, y, col)
  else {
    bx(g, 0, y + 0.055, 0, 0.248, 0.045, 0.091, col, oldEnamel, true)
    bx(g, 0, y + 0.033, 0, 0.238, 0.013, 0.086, 0x3a3831, metal)
    bx(g, 0, y + 0.1, 0, 0.246, 0.059, 0.089, cream, oldEnamel, true)
    bx(g, 0.001, y + 0.129, 0, 0.245, 0.014, 0.092, cream, oldEnamel, true)
    bx(g, 0.007, y + 0.137, 0, 0.138, 0.009, 0.061, col, oldEnamel, true)
  }
  for (let s of [-1, 1]) {
    bx(g, 0, y + 0.073, s * 0.045, 0.239, 0.008, 0.003, cream, oldEnamel)
    bx(g, 0, y + 0.059, s * 0.046, 0.241, 0.002, 0.002, vintage, hansom)
    for (let k = -3; k <= 3; k++) {
      let xx = k * 0.0326
      bx(g, xx, y + 0.104, s * 0.045, 0.028, 0.033, 0.002, 0x163231, prism)
      if (detailed) {
        bx(g, xx, y + 0.111, s * 0.046, 0.027, 0.002, 0.002, 0xd4b980, hansom)
        bx(g, xx - 0.013, y + 0.103, s * 0.046, 0.0018, 0.032, 0.002, 0x9f875e, hansom)
      }
    }
    for (let q of [-1, 1]) {
      const xx = q * 0.081
      cap(
        g,
        xx,
        y + wheel,
        s * 0.037,
        xx,
        y + wheel,
        s * 0.049,
        wheel,
        wheel,
        rubber,
        rubberMat,
        running ? 32 : 18,
      )
      cap(g, xx, y + wheel, s * 0.049, xx, y + wheel, s * 0.05, 0.016, 0.015, 0x988c77, satin, 16)
      cap(g, xx, y + wheel, s * 0.05, xx, y + wheel, s * 0.051, 0.009, 0.009, cream, oldEnamel, 12)
      if (running) hub(g, xx, y + wheel, s)
      if (detailed) {
        const path = Array.from({ length: 11 }, (_, k) =>
          g(xx + 0.029 * cos((k * PI) / 10), y + wheel + 0.029 * sin((k * PI) / 10), s * 0.047),
        )
        splineTube(path, 0.0016, 0xab8c68, satin, 12, 5)
      }
    }
    const head = Fwd(g, 0.123 * s, 0, (s * PI) / 2)
    bx(head, 0, y + 0.105, 0.001, 0.079, 0.032, 0.003, 0x1e3b3d, prism)
    bx(head, 0, y + 0.104, 0.003, 0.003, 0.035, 0.002, cream, oldEnamel)
    bx(head, 0, y + 0.037, 0.001, 0.094, 0.01, 0.009, 0xaea884, satin)
    if (detailed) {
      for (let d of [-1, 1]) {
        cap(head, 0.032 * d, y + 0.057, 0.002, 0.032 * d, y + 0.057, 0.007, 0.0067, 0.0061, brass, hansom, 14)
        cap(
          head,
          0.032 * d,
          y + 0.057,
          0.007,
          0.032 * d,
          y + 0.057,
          0.009,
          0.0044,
          0.0046,
          s === 1 ? 0xffdfa6 : 0xa62a13,
          s === 1 ? apricot : oldEnamel,
          12,
        )
      }
      for (let k = -2; k <= 2; k++)
        bx(head, 0, y + 0.056 + 0.003 * k, 0.003, 0.038, 0.0018, 0.002, smoke, metal)
      bx(head, 0, y + 0.13, 0.001, 0.053, 0.015, 0.008, smoke, metal)
      face(
        head,
        0,
        y + 0.13,
        0.006,
        0.049,
        0.013,
        textSign(s > 0 ? '小公园' : '汕  头', '#214234', '#f0da9d', 'Swatow Song', 'plain'),
      )
      const side = Fwd(g, 0, 0, s === 1 ? 0 : PI)
      face(
        side,
        0.001,
        y + 0.053,
        0.048,
        0.087,
        0.017,
        textSign('汕 头 公 交', col === cherry ? '#992f1e' : '#255553', '#f7d596', 'Swatow Song', 'plain'),
      )
    }
  }
}
function tinyRoof(g, base, R, rise, r2, curve, tier) {
  for (let j = 0; j < 8; j++) {
    const f = Fwd(g, 0, 0, (j * PI) / 4),
      width = 0.41421356
    const point = (u, t, d = 0, angle = 0) => {
      const rad = R * (1 - t) + r2 * t
      const flare = Math.pow(Math.abs(u), 3.7) * (1 - t) ** 1.9
      const y = base + rise * (0.359 * t + 0.641 * t * t) + curve * flare + d
      return f((width * rad + 0.001) * u, y, rad + angle)
    }
    surface(11, 5, (s, t) => point(s * 2 - 1, t), oldEnamel, ocean)
    surface(14, 1, (s, t) => point(s * 2 - 1, 0, 0.004 - 0.015 * t, 0.0002), oldEnamel, cherry)
    surface(9, 2, (s, t) => point(s * 2 - 1, t, -0.01), bakelite, 0x662c1e)
    for (let k = 0; k <= 10 - tier * 2; k++) {
      const x = (2 * k) / (10 - tier * 2) - 1
      const a = point(x, 0, 0.001),
        b = point(x, 0.44, 0.0015),
        c = point(x, 0.807, 0.001),
        d = point(x, 1, 0.0012)
      for (const [p, q] of [
        [a, b],
        [b, c],
        [c, d],
      ])
        rod(p, q, 0.0016, k % 2 ? 0x528061 : 0x3f725a, oldEnamel, 1, 5)
      const p = point(x, 0, 0.001, 0.002)
      ell(p, 0.0021, 0.0021, 0.0026, brass, hansom, f.a)
    }
    const curl = [
      [0.0, 0],
      [0.006, 0.009],
      [0.009, 0.019],
      [0.003, 0.023],
      [-0.002, 0.022],
      [-0.002, 0.017],
      [0.002, 0.015],
    ]
    const top = point(1, 0, 0.001)
    splineTube(
      curl.map(([r, h]) => f(R * width + r * 0.35, top.y + h, R + r)),
      0.0021,
      cherry,
      oldEnamel,
      14,
      4,
    )
  }
}
function tinyKiosk(f, y) {
  const g = Fwd(f, 0, 0, -0.094)
  const oct = (r, h, hh, shade, mat = oldEnamel) => cap(g, 0, y + h, 0, 0, y + hh, 0, r, r, shade, mat, 8)
  oct(0.403, 0.003, 0.01, 0x8e7555)
  oct(0.388, 0.01, 0.019, vintage)
  oct(0.378, 0.019, 0.024, 0x56795a)
  oct(0.219, 0.021, 0.031, cream)
  oct(0.175, 0.031, 0.074, 0xcabe94)
  oct(0.181, 0.072, 0.083, 0xe3cea0)
  for (let j = 0; j < 8; j++) {
    let u = Fwd(g, 0, 0, (PI * j) / 4)
    cap(u, 0.062, y + 0.083, 0.152, 0.062, y + 0.274, 0.152, 0.008, 0.007, cherry, oldEnamel, 10)
    cap(u, 0.062, y + 0.081, 0.152, 0.062, y + 0.106, 0.152, 0.012, 0.013, 0xb6a88a, aggregate, 8)
    for (let k = 0; k < 3; k++) {
      const Y = y + 0.239 + 0.017 * k
      bx(u, 0, Y, 0.151, 0.135, 0.009, 0.019, k % 2 ? ocean : 0x842313, oldEnamel)
    }
    if (j % 2 === 0) {
      for (let t = 0; t < 7; t++)
        bx(u, 0, y + 0.032 + 0.007 * t, 0.229 - 0.0098 * t, 0.081, 0.008, 0.015, 0xe0c9a1, oldEnamel)
      face(
        u,
        0,
        y + 0.232,
        0.168,
        0.114,
        0.026,
        textSign('中山纪念亭', '#2a2220', '#edca83', 'Swatow Song', 'plain'),
      )
    } else {
      bx(u, 0, y + 0.122, 0.158, 0.124, 0.008, 0.009, cream, porcelain)
      for (let t = -3; t <= 3; t++)
        bar(u, t * 0.015, y + 0.083, 0.158, t * 0.015, y + 0.123, 0.158, 0.002, cream, porcelain, 6)
    }
    let lamp = Fwd(u, -0.096, 0.297, 0)
    cap(lamp, 0, y + 0.022, 0, 0, y + 0.163, 0, 0.0039, 0.0025, smoke, roadRail, 8)
    cap(lamp, 0, y + 0.023, 0, 0, y + 0.043, 0, 0.009, 0.005, brass, hansom, 9)
    ell(lamp(0, y + 0.167, 0), 0.009, 0.013, 0.009, 0xffe1ad, apricot)
    if (j % 2) {
      const trunk = Fwd(u, 0.119, 0.282)
      bar(trunk, 0, y + 0.023, 0, 0, y + 0.104, 0, 0.007, brown, wood, 7)
      for (let [a, b, h] of [
        [0.008, 0.016, 0.109],
        [-0.03, -0.01, 0.122],
        [0.007, -0.016, 0.143],
        [0.022, 0.009, 0.131],
      ])
        ell(trunk(a, y + h, b), 0.031, 0.035, 0.033, 0x356955, oldEnamel)
    }
  }
  oct(0.092, 0.274, 0.352, 0x892c1a)
  oct(0.066, 0.366, 0.416, 0x87301e)
  for (let j = 0; j < 8; j++) {
    const p = Fwd(g, 0, 0, (j * PI) / 4)
    for (let h of [0.326, 0.387])
      bx(p, 0, y + h, h > 0.35 ? 0.059 : 0.085, 0.044, 0.029, 0.011, 0x875431, bakelite)
  }
  tinyRoof(g, y + 0.269, 0.19, 0.051, 0.083, 0.029, 0)
  tinyRoof(g, y + 0.345, 0.136, 0.041, 0.055, 0.021, 1)
  tinyRoof(g, y + 0.409, 0.101, 0.04, 0.007, 0.016, 2)
  cap(g, 0, y + 0.444, 0, 0, y + 0.492, 0, 0.009, 0.002, brass, hansom, 11)
  for (let h of [0.456, 0.466]) ell(g(0, y + h, 0), 0.0085, 0.0067, 0.0085, brass, hansom)
  ell(g(0, y + 0.208, 0), 0.022, 0.033, 0.022, 0xffd692, apricot)
}
const brown = 0x66402e
export function clockworkDisplay() {
  const { x, z, radius: R } = TOY,
    f = Fwd(hall, x, z),
    y = STORE.level2,
    H = y + 0.987
  cap(f, 0, y + 0.037, 0, 0, y + 0.113, 0, 0.427, 0.441, brown, wood, 34)
  for (let j = 0; j < 6; j++) {
    let g = Fwd(f, 0, 0, (j * PI) / 3)
    for (const [r, h, v, c, m] of [
      [0.042, 0.023, 0.117, brown, wood],
      [0.033, 0.116, 0.787, brown, wood],
      [0.045, 0.144, 0.191, brass, hansom],
      [0.07, 0.772, 0.823, vintage, wood],
    ])
      cap(g, 0, y + h, 0.493, 0, y + v, 0.493, r, r, c, m, 12)
    bx(g, 0, y + 0.228, 0.249, 0.05, 0.043, 0.474, brown, wood)
    bx(g, 0, y + 0.706, 0.23, 0.054, 0.158, 0.51, 0x925531, wood)
  }
  cap(f, 0, H - 0.177, 0, 0, H - 0.078, 0, 0.753, 0.764, 0x743828, wood, 64)
  cap(f, 0, H - 0.078, 0, 0, H - 0.031, 0, 0.769, 0.781, vintage, hansom, 64)
  cap(f, 0, H - 0.034, 0, 0, H - 0.01, 0, 0.785, 0.777, 0x944334, wood, 64)
  cap(f, 0, H - 0.013, 0, 0, H, 0, 0.766, 0.766, 0x5b645e, bakelite, 64)
  for (let [r, c, rad] of [
    [0.743, brass, 0.012],
    [0.681, cream, 0.003],
    [0.638, brown, 0.004],
    [0.453, cream, 0.003],
    [0.421, brass, 0.014],
    [0.398, brown, 0.003],
  ]) {
    wheelRing(f, 0, H + 0.003, 0, r, rad, c, hansom, 80, 6)
  }
  for (let j = 0; j < 37; j++) {
    const u = Fwd(f, 0, 0, (tau * j) / 37 + 0.012)
    bx(u, 0, H + 0.003, 0.597, 0.053, 0.003, 0.007, 0xdecba9, oldEnamel)
  }
  for (let j = 0; j < 60; j++) {
    const u = Fwd(f, 0, 0, (tau * j) / 60)
    ell(u(0, H - 0.106, 0.759), 0.01, 0.011, 0.007, j % 4 ? brass : 0xffb742, j % 4 ? hansom : apricot, u.a)
    if (j % 5 === 0) bx(u, 0, H + 0.007, 0.71, 0.027, 0.003, 0.006, 0xcda970, oldEnamel)
  }
  const shaft = Fwd(f, 0, 0, -0.789)
  cap(shaft, 0, H - 0.108, 0.748, 0, H - 0.108, 0.844, 0.019, 0.016, 0xada166, hansom, 15)
  const reset = mechanize(shaft(0, H - 0.108, 0.85), shaft(0, 0, 1).sub(shaft(0, 0, 0)), 3, 26)
  for (let k of [-1, 1]) {
    circularStrip(shaft, k * 0.038, H - 0.108, 0.846, 0.032, 0.024, 0.0053, 0xd9b674, hansom, 18, 5)
    bar(shaft, 0, H - 0.108, 0.846, 0.022 * k, H - 0.108, 0.846, 0.008, brass, hansom, 9)
  }
  reset()
  tinyKiosk(f, H)
  for (let k of [0, 1]) {
    const move = mechanize(f(0, H, 0), up, 1, 25)
    const g = Fwd(f, 0, 0, -0.519 + PI * k)
    tinBus(g, 0, H + 0.006, R, 0, k ? ocean : cherry, true, true)
    move()
  }
  const m = Fwd(f, 0, 0, -0.592)
  bx(m, 0, H - 0.126, 0.758, 0.294, 0.081, 0.019, brass, hansom)
  face(
    m,
    0,
    H - 0.126,
    0.768,
    0.282,
    0.069,
    textSign('环城小客车', '#862d1c', '#ebd296', 'Swatow Song', 'small'),
  )
  contact(f(0, y + 0.004, 0), 2.04, 2.01, f.a, 0.489)
  source(f(0.121, H + 0.874, 0.32), 0xffd8a6, 1.284, 2.172, 'spot')
}
