import {
  Fwd,
  PI,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  face,
  metal,
  range,
  sin,
  surface,
} from '../core/geometry.js'
import { textSign, cork, curtain, whiteTile } from '../core/signs.js'
import { splineTube, bicycleChrome } from '../core/lettering.js'
import { lathe, wheelRing } from '../props/utensils.js'
import { cottonPrint, littleOutfit } from '../props/clothes.js'
import { wood } from '../../materials/arcade.js'
import { cardboard, hansom, bakelite, mohair } from '../../materials/department.js'
import { enamelCup } from './housewares.js'
import { oldEnamel } from '../../materials/tableware.js'

const russet = 0x864529,
  cream = 0xd3ba8b,
  bronze = 0xb39760
export function abacus(f, x, y, z, a) {
  let g = Fwd(f, x, z, a)
  for (let s of [-1, 1]) {
    bx(g, 0, y + 0.015, 0.091 * s, 0.421, 0.03, 0.014, russet, wood)
    bx(g, s * 0.205, y + 0.015, 0, 0.014, 0.03, 0.198, russet, wood)
    for (let d of [-1, 1]) {
      bx(g, s * 0.195, y + 0.031, d * 0.092, 0.032, 0.002, 0.012, bronze, hansom)
      ell(g(s * 0.196, y + 0.034, d * 0.092), 0.002, 0.002, 0.002, 0x634d37, hansom)
    }
  }
  bx(g, 0, y + 0.017, -0.034, 0.405, 0.029, 0.009, russet, wood)
  for (let k = -6; k <= 6; k++) {
    const x = 0.0295 * k,
      counts = ((k + 8) * 3) % 6
    bar(g, x, y + 0.016, -0.087, x, y + 0.016, 0.087, 0.0021, 0x9a733d, hansom, 6)
    for (let i = -2; i < 5; i++) {
      let zz =
        i < 0
          ? -0.052 + (i + 1) * 0.0161 + (k % 3 === 0 ? 0.006 : -0.006)
          : i * 0.0161 + (i < counts ? -0.02 : 0.014)
      ell(g(x, y + 0.016, zz), 0.014, 0.013, 0.0082, 0x42281a, bakelite, g.a)
    }
    if (k % 3 === 0) ell(g(x, y + 0.032, -0.034), 0.0028, 0.001, 0.0028, cream, whiteTile)
  }
}
function noteBook(f, x, y, z, a, invoice = false) {
  const g = Fwd(f, x, z, a),
    w = invoice ? 0.143 : 0.238,
    D = invoice ? 0.176 : 0.325
  bx(g, 0, y + 0.012, 0, w + 0.009, 0.027, D + 0.009, 0x7d452e, wood)
  for (let k = 0; k < 5; k++)
    bx(
      g,
      0.003,
      y + 0.027 + 0.0031 * k,
      range(-0.003, 0.003),
      w,
      0.00298,
      D,
      k % 2 ? 0xdbcba8 : 0xe8dbb5,
      cardboard,
    )
  const rows = invoice ? 7 : 13
  for (let i = 0; i <= rows; i++)
    bx(g, 0, y + 0.042, -0.299 * D + (0.706 * D * i) / rows, w * 0.885, 0.0006, 0.0007, 0xa44636, cardboard)
  for (let k of [-0.44, -0.16, 0.09, 0.239, 0.443])
    bx(g, k * w, y + 0.042, 0.055 * D, 0.0009, 0.0007, D * 0.711, 0x8e5444, cardboard)
  const label = textSign(
    invoice ? '销 货 单' : '商 品 登 记 簿',
    '#e7dcba',
    '#762d25',
    'Swatow Song',
    'plain',
  )
  surface(2, 1, (u, v) => g((u - 0.5) * w * 0.757, y + 0.042, -0.407 * D + 0.11 * D * (0.5 - v)), label)
  for (let j = 0; j < 3; j++) {
    const t = Fwd(g, 0, 0, j === 0 ? -0.218 : -0.143)
    if (j === 0) {
      bar(t, -w * 0.372, y + 0.047, D * 0.313, w * 0.213, y + 0.047, 0.06 * D, 0.0049, 0x202d2c, bakelite, 8)
      cap(
        t,
        w * 0.213,
        y + 0.047,
        0.06 * D,
        w * 0.277,
        y + 0.047,
        0.029 * D,
        0.0048,
        0.0006,
        0xcfba7a,
        hansom,
        8,
      )
    }
    for (let k = 0; k < 7; k++) {
      const offset = range(-0.38, 0.178) * w,
        d = range(-0.29, 0.15) * D
      bar(g, offset, y + 0.0426, d, offset + 0.009, y + 0.0426, d - 0.003, 0.0007, 0x243a3e, cardboard, 4)
    }
  }
}
export function register(f, x, y, z, a = 0) {
  const g = Fwd(f, x, z, a)
  // Old cash drawer, banks of keys, two-sided customer display and paper roll.
  bx(g, 0, y + 0.047, 0, 0.381, 0.097, 0.393, 0x42413b, bakelite, true)
  bx(g, 0, y + 0.063, 0.197, 0.354, 0.056, 0.009, 0x696451, metal)
  bx(g, 0, y + 0.056, 0.206, 0.139, 0.018, 0.021, 0x382f21, hansom)
  bx(g, 0.011, y + 0.126, 0, 0.336, 0.072, 0.354, 0xd1c6a7, bakelite, true)
  for (let k = 0; k < 8; k++)
    for (let j = 0; j < 6; j++) {
      const c = k === 7 ? 0x7a1b19 : k >= 5 ? 0x437068 : j === 5 ? 0xcda657 : 0xd9d1ad
      bx(
        g,
        0.036 * k - 0.114,
        y + 0.166 + 0.003 * j,
        0.138 - 0.032 * j,
        0.032,
        0.018 + 0.006 * j,
        0.027,
        c,
        bakelite,
      )
    }
  bx(g, 0.011, y + 0.21, -0.123, 0.326, 0.129, 0.124, 0xbfb295, bakelite, true)
  bx(g, -0.018, y + 0.258, -0.115, 0.191, 0.058, 0.109, 0x355b55, bakelite)
  face(
    g,
    -0.017,
    y + 0.254,
    -0.059,
    0.178,
    0.041,
    textSign('1 8 . 6 0', '#112d27', '#b2d497', 'Swatow Song', 'plain'),
  )
  cap(g, 0.114, y + 0.261, -0.122, 0.114, y + 0.354, -0.122, 0.013, 0.012, 0x2b3330, bakelite, 10)
  bx(g, 0.091, y + 0.372, -0.122, 0.218, 0.068, 0.042, 0x404439, bakelite, true)
  const m = textSign('￥ 18.60', '#192d22', '#d7dd94', 'Swatow Song', 'plain')
  for (let k of [0, PI]) face(Fwd(g, 0.091, -0.122, k), 0, y + 0.372, 0.024, 0.192, 0.051, m)
  surface(
    7,
    2,
    (u, v) => g(-0.087 + 0.067 * v, y + 0.277 + 0.066 * u - 0.019 * u * u, -0.12 - 0.06 * u * u),
    cardboard,
    0xeee0c7,
  )
}
export function paymentDesk(f, w, y) {
  abacus(f, -w * 0.223, y, 0.046, -0.096)
  register(f, w * 0.245, y, 0, 0.118)
  noteBook(f, 0.024, y, 0.067, -0.231)
  noteBook(f, 0.221, y, 0.203, 0.109, true)
  enamelCup(f, -w * 0.288, y, -0.213, 2, -0.292, true)
  const box = Fwd(f, -0.108, -0.202, 0.111)
  bx(box, 0, y + 0.016, 0, 0.279, 0.022, 0.123, 0x723e22, wood)
  for (let k = 0; k < 6; k++) {
    const x = -0.112 + 0.044 * k
    for (let j = 0; j < (k % 4) + 1; j++)
      cap(
        box,
        x,
        y + 0.03 + j * 0.003,
        0,
        x,
        y + 0.033 + j * 0.003,
        0,
        0.015,
        0.015,
        j % 2 ? 0xaa9070 : 0xb1a27b,
        metal,
        11,
      )
  }
}
const clothTones = [
  0x8b2d25, 0x2d4b63, 0x9a6334, 0xa98463, 0x456666, 0x345650, 0x633d4a, 0xb95328, 0x875742, 0x5a7765,
]
export function bolts(f, x, y, z, w, n) {
  for (let k = 0; k < n; k++) {
    const X = x + w * ((k + 0.5) / n - 0.5),
      R = (w / n) * 0.457
    const a = range(-0.035, 0.031),
      h = range(0.731, 1.109)
    const p = Fwd(f, X, z + a, 0.021 * range(-1, 1))
    const col = clothTones[k % 10]
    cap(p, 0, y, 0, a, y + h, 0, R, R, col, curtain, 13)
    cap(p, a, y + h, 0, a, y + h + 0.002, 0, R * 0.59, R * 0.59, cream, cork, 9)
    cap(p, a, y + h, 0, a, y + h + 0.004, 0, R * 0.314, R * 0.314, 0x4c3e2d, cork, 9)
    surface(
      8,
      3,
      (u, v) => p(a * v + (u - 0.5) * R * 1.445, y + h * v, R * 0.704 + 0.252 * R * sin(u * PI)),
      cottonPrint(k % 10),
    )
    cap(
      p,
      0.361 * a,
      y + h * 0.36,
      0,
      0.429 * a,
      y + h * 0.429,
      0,
      R + 0.002,
      R + 0.002,
      0xd6bd91,
      cardboard,
      15,
    )
  }
}
export function folded(f, x, y, z, w, count, index, patterned = false) {
  const depth = w * 0.732
  for (let i = 0; i < count; i++) {
    const h = w * 0.145
    const g = Fwd(f, x + range(-0.012, 0.014), z + range(-0.01, 0.009), range(-0.058, 0.038))
    const tone = clothTones[(i + index) % 10]
    bx(g, 0, y + h * (i + 0.5), 0, w, h - 0.0018, depth, tone, curtain)
    const m = patterned ? cottonPrint((i + index) % 10) : curtain
    surface(
      4,
      5,
      (u, v) =>
        g(w * (u - 0.5), y + h * (i + 0.5 + 0.48 * cos(v * PI)), depth * 0.499 + h * 0.471 * sin(v * PI)),
      m,
      patterned ? 0xffffff : tone,
    )
    if (patterned && i === count - 1)
      surface(4, 4, (u, v) => g(w * (u - 0.5), y + h * count + 0.001, depth * (0.5 - v)), m)
    bx(g, w * 0.24, y + h * (i + 0.66), depth * 0.504 + 0.48 * h, 0.029, 0.019, 0.002, 0xe7d1aa, cardboard)
  }
}
export function clothingRack(f, y, w, colors = [0, 2, 7, 3, 5, 6, 8, 4]) {
  let z = 0
  for (let s of [-1, 1]) {
    let x = s * (w * 0.5 - 0.025)
    bx(f, x, y + 0.08, z, 0.051, 0.034, 0.587, 0x823c20, wood)
    for (let t of [-1, 1])
      cap(
        f,
        x - 0.019,
        y + 0.045,
        t * 0.258,
        x + 0.018,
        y + 0.045,
        t * 0.258,
        0.042,
        0.042,
        0x372e26,
        bakelite,
        12,
      )
    bar(f, x, y + 0.067, z, x, y + 1.843, z, 0.018, 0xa2a18a, bicycleChrome, 9)
    bar(f, x, y + 0.111, z + s * 0.237, x, y + 0.447, z, 0.014, bronze, hansom)
    cap(f, x, y + 1.735, z, x, y + 1.84, z, 0.028, 0.025, bronze, hansom, 10)
  }
  bar(f, -w / 2, y + 1.827, z, w / 2, y + 1.827, z, 0.016, 0xc7ba9f, bicycleChrome)
  bar(f, -w / 2, y + 0.182, z, w / 2, y + 0.182, z, 0.019, 0x766340, hansom)
  for (const [i, c] of colors.entries()) {
    let g = Fwd(
      f,
      ((i - (colors.length - 1) / 2) * (w - 0.164)) / colors.length,
      range(-0.019, 0.015),
      1.225 + range(-0.109, 0.113),
    )
    littleOutfit(g, y + 1.815, c, 1.33 + range(-0.045, 0.157), i % 3, true)
  }
  contact(f(0, y + 0.004, 0), w + 0.419, 0.843, f.a, 0.535)
}
export function plush(f, x, y, z, size, a = 0, colour = 0x9c6a3b, rabbit = false) {
  const g = Fwd(f, x, z, a),
    S = size / 0.437
  const p = (x, h, b) => g(S * x, y + S * h, S * b)
  const oval = (x, h, z, r, w, v, c, m = mohair) => ell(p(x, h, z), S * r, S * w, S * v, c, m, g.a)
  oval(0, 0.162, 0, 0.1, 0.136, 0.097, colour)
  oval(0, 0.157, 0.049, 0.074, 0.094, 0.056, 0xd8ad7d)
  oval(0, 0.327, 0.019, 0.123, 0.118, 0.116, colour)
  for (let k of [-1, 1]) {
    oval(k * 0.091, 0.409, 0.018, 0.048, rabbit ? 0.109 : 0.051, 0.032, colour)
    oval(k * 0.091, 0.411, 0.039, 0.027, rabbit ? 0.077 : 0.032, 0.019, 0xe1ac92)
    oval(k * 0.043, 0.349, 0.119, 0.012, 0.014, 0.009, 0x211b14, bakelite)
    oval(k * 0.043 + 0.003, 0.353, 0.126, 0.003, 0.003, 0.003, 0xe6c993, whiteTile)
    oval(k * 0.102, 0.184, 0.044, 0.042, 0.075, 0.037, colour)
    oval(k * 0.077, 0.066, 0.086, 0.055, 0.063, 0.086, colour)
    oval(k * 0.077, 0.074, 0.153, 0.036, 0.044, 0.022, 0xd7ad82)
    oval(k * 0.031, 0.225, 0.102, 0.038, 0.026, 0.019, 0x933226, curtain)
  }
  oval(0, 0.305, 0.123, 0.064, 0.048, 0.031, 0xe3be92)
  oval(0, 0.321, 0.152, 0.024, 0.016, 0.013, 0x39261c, bakelite)
  for (let k of [-1, 1])
    splineTube(
      [
        p(0, 0.316, 0.156),
        p(0.004 * k, 0.294, 0.154),
        p(0.019 * k, 0.292, 0.153),
        p(0.029 * k, 0.298, 0.151),
      ],
      0.0018 * S,
      0x432b1c,
      curtain,
      6,
      4,
    )
  oval(0, 0.229, 0.117, 0.015, 0.017, 0.011, 0xb55137, curtain)
}
