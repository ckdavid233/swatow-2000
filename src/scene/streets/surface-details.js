import {
  Fwd,
  PI,
  V,
  abs,
  bankID,
  bx,
  cap,
  clamp,
  cos,
  ell,
  facings,
  floor,
  frame,
  geometrySeed,
  getMaterial,
  hypot,
  max,
  phase,
  pick,
  pow,
  r,
  range,
  rod,
  section,
  sin,
  sqrt,
  surface,
  tau,
  turn,
} from '../core/geometry.js'
import { printPlate } from '../core/printing.js'
import { xing } from './xinguan.js'
import { wheelRing } from '../props/utensils.js'
import { cork } from '../core/signs.js'
import { districtDistance, localPlace } from '../../shared/geography.js'
import { trees } from './trees.js'
import { furnishReunion } from '../house/family-table.js'
import { office } from '../post/masonry.js'

// Original neighbourhood ephemera. Ink is printed on bent, torn sheets;
// separate fragments and glue backings remain on the older layers.
const leafGround = getMaterial('fallen-fig'),
  scabbedIron = getMaterial('cast-iron'),
  backingPaper = getMaterial('paste-patch'),
  streetDebris = getMaterial('road-grit')
const placards = []
function billFromShop(kind) {
  if (placards[kind]) return placards[kind]
  const bill = printPlate(
    728,
    1012,
    (c, W, H, rect, line, circle, text) => {
      let ink = '#3b3026',
        red = '#a83121',
        cream = '#f4e1ad',
        jade = '#185948',
        navy = '#293f54',
        khaki = '#cbb67c',
        rust = '#b05d27'
      rect(0, 0, W, H, kind === 3 ? '#dad8ae' : kind === 4 ? '#eaced2' : '#eee0b5')
      const chirp = (p, t) => c.strokeRect(...p)
      function thin(x, y, w, h, d, l) {
        c.strokeStyle = d
        c.lineWidth = l
        c.strokeRect(x, y, w, h)
      }
      function oval(x, y, w, h, d, t = 0, angle = 0) {
        c.beginPath()
        c.ellipse(x, y, w, h, angle, 0, tau)
        if (t) {
          c.strokeStyle = d
          c.lineWidth = t
          c.stroke()
        } else {
          c.fillStyle = d
          c.fill()
        }
      }
      function chars(row, x, y, size, step, color, font = 'Swatow Song') {
        for (let k = 0; k < row.length; k++) text(row[k], x, y + k * step, size, color, font, 'bold')
      }
      if (kind === 0) {
        // A lychee twig recalls Chaozhou opera's familiar "Litchi Mirror".
        thin(28, 29, 670, 954, red, 8)
        thin(42, 45, 642, 922, red, 3)
        rect(51, 57, 626, 119, red)
        text('潮 剧 公 演', 363, 119, 74, cream, 'Swatow Song', 'bold')
        text('荔 镜 记', 377, 293, 147, red, 'Swatow Brush')
        line(
          [
            [78, 785],
            [211, 619],
            [315, 556],
            [370, 447],
            [513, 396],
          ],
          '#635331',
          13,
        )
        for (let k = 0; k < 15; k++) {
          let x = 233 + 113 * cos(2.4 * k),
            y = 531 + 119 * sin(2.4 * k),
            a = 0.52 + 0.48 * sin(k * 8.24)
          oval(x, y, 98, 25, k % 2 ? jade : '#608347', 0, a)
          line(
            [
              [x - 74 * cos(a), y - 79 * sin(a)],
              [x + 94 * cos(a), y + 94 * sin(a)],
            ],
            cream,
            2,
          )
        }
        for (let j = 0; j < 4; j++) {
          let x = 391 + (j % 2) * 131 + (j === 3 ? 41 : 0),
            y = 522 + Math.floor(j / 2) * 128 + 26 * sin(j)
          line(
            [
              [383, 462],
              [x - 36, y - 83],
              [x, y],
            ],
            '#644436',
            6,
          )
          circle(x, y, 78, red)
          circle(x, y, 74, cream, 4)
          for (let k = 0; k < 98; k++) {
            let d = sqrt((k + 0.5) / 99) * 68,
              a = 2.399 * k
            circle(x + cos(a) * d, y + sin(a) * d, 3 + (k % 3), k % 3 ? '#c55e31' : '#f4aa5b')
          }
        }
        text('今晚七时三十分', 366, 829, 59, ink, 'Swatow Hei', 'bold', 76)
        text('欢 迎 侨 胞　阖 家 欣 赏', 364, 916, 40, red, 'Swatow Song')
      } else if (kind === 1) {
        rect(18, 18, 692, 976, navy)
        rect(29, 29, 670, 954, cream)
        rect(45, 45, 638, 749, navy)
        circle(364, 417, 267, '#e8bd68')
        for (let j = 0; j < 9; j++) {
          let x = 86 + 71 * j
          line(
            [
              [x, 66],
              [x, 83 + (j % 3) * 34],
            ],
            cream,
            2,
          )
          let y = 106 + (j % 3) * 34
          oval(x, y, 26, 38, red)
          oval(x, y, 13, 39, '#d99037', 2)
          line(
            [
              [x, y + 37],
              [x, y + 77],
            ],
            '#e18a35',
            3,
          )
        }
        text('中秋', 354, 337, 179, red, 'Swatow Brush')
        text('灯 谜 会', 364, 518, 107, red, 'Swatow Song', 'bold')
        for (let j = 0; j < 7; j++) {
          let y = 682 + j * 13
          for (let k = 0; k < 12; k++) oval(76 + k * 53, y, 21, 7, khaki, 2)
        }
        text('农历八月十五日晚', 356, 852, 61, red, 'Swatow Hei', 'bold', 73)
        text('齐 来 猜 灯 谜　共 赏 一 轮 月', 364, 932, 33, navy, 'Swatow Kai')
      } else if (kind === 2) {
        rect(31, 23, 668, 951, red)
        rect(53, 44, 626, 914, '#ebc049')
        rect(46, 237, 636, 435, '#e8ddc2')
        text('彩色冲印', 367, 147, 129, red, 'Swatow Hei', 'bold', 146)
        c.save()
        c.translate(355, 433)
        c.rotate(-0.134)
        rect(-206, -115, 412, 242, '#293236')
        rect(-184, -87, 373, 181, '#454a46')
        rect(-103, -158, 181, 54, navy)
        rect(-172, -148, 45, 43, ink)
        rect(-172, -71, 62, 28, cream)
        for (let [r0, c0] of [
          [113, cream],
          [106, ink],
          [98, '#81837c'],
          [86, navy],
          [73, ink],
          [58, '#214455'],
          [36, navy],
        ])
          circle(19, 8, r0, c0)
        circle(1, -9, 19, '#7f9992')
        circle(32, 27, 9, '#b4b7a4')
        c.restore()
        text('快相　证件照', 364, 746, 77, ink, 'Swatow Hei', 'bold')
        rect(85, 818, 559, 107, red)
        text('立 等 可 取', 364, 874, 67, cream, 'Swatow Hei', 'bold')
      } else if (kind === 3) {
        c.setLineDash([16, 9])
        thin(33, 36, 660, 936, jade, 9)
        c.setLineDash([])
        text('修　鞋', 355, 214, 187, navy, 'Swatow Kai', 'bold')
        line(
          [
            [82, 338],
            [662, 338],
          ],
          jade,
          8,
        )
        text('换 底　钉 跟', 361, 470, 92, ink, 'Swatow Kai', 'bold')
        text('补 皮　车 线', 361, 606, 92, ink, 'Swatow Kai', 'bold')
        line(
          [
            [82, 721],
            [662, 721],
          ],
          jade,
          7,
        )
        text('旧 鞋 翻 新', 352, 832, 82, red, 'Swatow Hei', 'bold')
      } else if (kind === 4) {
        thin(26, 26, 676, 960, red, 9)
        text('公 用', 364, 206, 148, red, 'Swatow Song', 'bold')
        text('电 话', 364, 427, 176, red, 'Swatow Hei', 'bold')
        rect(47, 565, 634, 198, red)
        text('市 话　长 途', 364, 665, 87, cream, 'Swatow Hei', 'bold')
        text('请 在 柜 台 交 费', 364, 856, 59, ink, 'Swatow Kai')
      } else if (kind === 5) {
        thin(22, 27, 684, 958, rust, 6)
        text('招 工', 361, 176, 172, ink, 'Swatow Brush')
        text('本店诚聘', 364, 375, 86, red, 'Swatow Hei', 'bold')
        text('熟练车衣工', 359, 536, 103, navy, 'Swatow Kai', 'bold')
        text('学徒数名', 364, 681, 91, navy, 'Swatow Kai', 'bold')
        text('有　意　面　议', 364, 876, 78, red, 'Swatow Kai')
      } else {
        thin(17, 18, 694, 978, red, 7)
        for (let j = 0; j < 8; j++)
          line(
            [
              [57, 127 + j * 96],
              [671, 127 + j * 96],
            ],
            '#c69063',
            2.9,
          )
        text('通　告', 364, 155, 113, red, 'Swatow Song', 'bold')
        for (let [k, t] of [
          '今日营业时间',
          '由上午八时起',
          '至晚上九时止',
          '中秋佳节照常',
          '敬请互相知照',
        ].entries())
          text(t, 364, 356 + k * 101, 66, ink, 'Swatow Kai', '', 86)
        text('本 店 启', 507, 898, 54, red, 'Swatow Kai')
      }
      for (let k = 0; k < 7964; k++) {
        let x = range(0, W),
          y = range(0, H),
          n = 0.3 + 3 * pow(r(), 1.7)
        rect(x, y, n, n * 0.76, k % 3 ? 'rgba(94,62,35,.119)' : 'rgba(252,230,197,.31)')
      }
      for (let k = 0; k < 31; k++) {
        let x = range(-50, W),
          y = range(-60, H)
        c.globalAlpha = 0.036
        oval(x, y, range(6, 124), range(7, 77), ink, 0, range(0.5, 5))
        c.globalAlpha = 1
      }
    },
    'broadside',
  )
  return (placards[kind] = bill)
}
function pasteBill(g, x, y, v, W, H, kind, angle = 0, torn = 0.06) {
  let f = Fwd(g, x, v)
  let wrinkles = [range(0, 7), range(0, 10), range(0, 10)]
  const corner = kind % 2 ? 0 : 1
  let damaged = (t) => pow(0.51 + 0.383 * cos(4.286 * t) * sin(9.316 * t) + 0.095 * cos(t * 11.333), 1.427)
  let point = (u, t, front = true) => {
    let T = sin(PI * u),
      near = abs(u - corner),
      d = front ? 0 : 0.0284
    let X =
      (u - 0.5) * (W + d) +
      (0.0022 + 0.034 * torn) * sin(71 * t + wrinkles[1]) * cos(17 * t + 0.64) * pow(abs(u * 2 - 1), 5)
    let rip = torn * pow(1 - t, 5) * (0.565 * damaged(u * 6.743) + 0.635 * pow(near, 8))
    let Y =
      (t - 0.5 + rip) * (H + d) + 0.0034 * cos(u * 41 + wrinkles[0]) * sin(u * 84) * pow(abs(t * 2 - 1), 7)
    let wave = 0.0017 * cos(9 * t + 47 * u) * T + 0.0018 * sin(wrinkles[0] + 8 * t + 4 * u)
    let lifted = pow(max(0, 0.977 - (near + t) * 2.1), 2)
    const Z = front ? 0.0076 + wave + 0.035 * lifted + 0.0037 * pow(abs(2 * t - 1), 7) : 0.0027
    return f(X * cos(angle) - Y * sin(angle), y + X * sin(angle) + Y * cos(angle), Z)
  }
  surface(11, 13, (u, t) => point(u, t, false), backingPaper, 0xc7b391, false)
  surface(
    32,
    19,
    (u, t) => point(u, t),
    billFromShop(kind),
    0xfff4dd,
    false,
    (u, t) => [0.005 + 0.99 * u, 0.006 + 0.99 * (t + pow(1 - t, 5) * 0.185 * torn * damaged(u * 6.79))],
  )
  for (let j = 0; j < 4; j++) {
    let x = range(-W * 0.447, W * 0.336)
    let Y = y - H * 0.5 + range(-H * 0.116, H * 0.045)
    surface(
      6,
      2,
      (u, v) => f(x + 0.039 * u, Y - 0.012 * damaged(u * 6.74) + 0.027 * v - 0.011 * u, 0.0052 + 0.0027 * v),
      backingPaper,
      j % 2 ? 0xd0b785 : 0xaf9c79,
      false,
    )
  }
}
function distributeBills() {
  let save = [phase, section, geometrySeed.seed]
  geometrySeed.seed = 199507
  bankID(405, 'old-posters')
  let pos = new Set()
  for (let [p, a, w, id, big] of facings) {
    let g = frame(p[0], p[2], a)
    if (id === 41 || (big && id % 2 === 0)) continue
    let scheme = {
      0: 2,
      1: 3,
      9: 0,
      17: 1,
      19: 0,
      20: 4,
      22: 2,
      23: 5,
      24: 4,
      25: 5,
      26: 1,
      27: 3,
      28: 5,
      31: 6,
      34: 0,
      36: 5,
      39: 6,
      40: 0,
      42: 1,
      46: 0,
      48: 6,
      49: 4,
      50: 2,
      52: 1,
      54: 1,
      55: 6,
      63: 2,
      69: 5,
      75: 0,
      76: 1,
      78: 6,
      79: 2,
      88: 4,
      96: 3,
      100: 0,
      101: 4,
      103: 1,
      105: 3,
      110: 4,
      113: 1,
      115: 2,
      124: 1,
      130: 6,
      186: 6,
      189: 1,
      190: 0,
      191: 4,
      192: 3,
    }
    if (!(id in scheme) && !big) continue
    let b = big ? 0.575 : 0.454,
      V = -0.45,
      U = -w * 0.5
    let j = g(U, 0, V),
      key = j.x.toFixed(1) + ' ' + j.z.toFixed(1)
    if (pos.has(key)) continue
    pos.add(key)
    let f = Fwd(g, U, V)
    let k = big ? 2 : scheme[id]
    let W = big ? 0.384 : 0.286 + range(-0.042, 0.037)
    let H = 1.405 * W
    if (k === 4) H = 0.456
    // Paper stays on the pier, clear of doorways and shop lettering.
    pasteBill(
      f,
      0.016,
      1.608 + range(-0.184, 0.291),
      b * 0.5 + 0.0038,
      W,
      H,
      k,
      range(-0.055, 0.049),
      range(0.043, 0.189),
    )
    if (id % 4 === 2 || id === 190) {
      let s = Fwd(f, 0, 0, PI / 2)
      pasteBill(s, -0.024, 1.818, b * 0.5 + 0.005, 0.271, 0.411, (k + 5) % 7, 0.052, 0.147)
      pasteBill(f, -0.06, 1.103, b * 0.5 + 0.007, 0.164, 0.231, 6, -0.036, 0.23)
    }
    if ([0, 2, 19, 20, 26, 29, 39, 42, 48, 66, 69, 79, 95, 113, 189, 191].includes(id) && !big) {
      pasteBill(g, -w * 0.228, 1.641, -4.079, 0.501, 0.712, (k + 2) % 7, -0.023, 0.114)
      if (id % 2 === 0) pasteBill(g, -w * 0.111, 1.561, -4.062, 0.467, 0.633, k, 0.054, 0.165)
    }
  }
  let g = Fwd(office, 5.531, -5.121, -PI * 0.5)
  pasteBill(g, -0.97, 2.113, 0.037, 0.43, 0.612, 6, 0.008, 0.04)
  let b = Fwd(xing, 2.296, -3.021)
  pasteBill(b, -0.111, 2.006, 0.077, 0.386, 0.532, 1, 0.019, 0.09)
  geometrySeed.seed = save[2]
  bankID(save[0], save[1])
}

function blockHeight(x, z) {
  let d = hypot(x, z)
  if (d < 11.94) return 0.14
  if (x < 61 && abs(z) < 63) {
    let curb = clamp((d - 13.97) * 0.7),
      s = hypot(x, z)
    return (
      -0.004 -
      (1 - clamp((s - 11.9) * 0.34)) * 0.014 +
      curb * (0.013 + 0.0065 * sin(x * 0.484 + z * 0.37) + 0.00368 * sin(z * 1.384 - x * 0.27)) -
      0.008 * cos(x * 1.299 + z * 1.217)
    )
  }
  return (
    0.009 +
    0.004 * sin(x * 1.124 + z * 0.414) +
    0.006 * sin(z * 1.266 + x * 0.32) +
    0.004 * cos(z * 0.617 - x * 0.89)
  )
}
function ironCover(f, x, z) {
  let e = Fwd(f, x, z, range(0, tau)),
    b = e(0, 0, 0),
    h = blockHeight(b.x, b.z) + 0.013
  let m = scabbedIron,
    C = 0x57544a
  for (let [R, c, D] of [
    [0.451, 0x827662, -0.005],
    [0.389, 0x352e26, -0.002],
    [0.373, 0x594936, 0.001],
    [0.345, 0x23201d, 0.003],
    [0.337, 0x453e34, 0.0045],
  ]) {
    cap(e, 0, h - 0.031, 0, 0, h + D, 0, R + 0.0041, R, c, m, 43)
  }
  for (let R of [0.329, 0.285, 0.096, 0.076]) wheelRing(e, 0, h + 0.0054, 0, R, 0.0064, 0x645443, m, 41, 5)
  let j = Fwd(e, 0, 0, 0.614)
  for (let k = -5; k <= 5; k++)
    for (let l = -5; l <= 5; l++) {
      let d = hypot(k, l)
      if (d > 4.812 || d < 1.54) continue
      let x = k * 0.054,
        z = l * 0.054
      bx(j, x, h + 0.006, z, 0.037, 0.004, 0.008, C, m)
      bx(j, x, h + 0.006, z, 0.008, 0.004, 0.037, C, m)
    }
  for (let t of [-1, 1]) {
    bx(e, 0.207 * t, h + 0.01, 0, 0.047, 0.006, 0.071, 0x191a17, m)
    bx(e, 0.207 * t, h + 0.014, 0, 0.046, 0.004, 0.011, 0x75604d, m)
  }
}
function drain(g, x, z) {
  let f = Fwd(g, x, z),
    p = f(0, 0, 0),
    h = blockHeight(p.x, p.z) + 0.011
  bx(f, 0, h - 0.016, 0, 0.831, 0.035, 0.355, 0x201e19, scabbedIron)
  for (let s of [-1, 1]) {
    bx(f, 0, h + 0.003, 0.173 * s, 0.875, 0.018, 0.036, 0x7c6a52, scabbedIron)
    bx(f, 0.428 * s, h + 0.003, 0, 0.035, 0.018, 0.38, 0x635a4d, scabbedIron)
  }
  for (let k = -7; k <= 7; k++)
    bx(f, 0.054 * k, h + 0.003, 0, 0.029, 0.017, 0.313, k % 3 ? 0x615944 : 0x70644d, scabbedIron)
  for (let x of [-0.27, 0.27])
    for (let z of [-0.168, 0.168]) cap(f, x, h, z, x, h + 0.014, z, 0.01, 0.009, 0x604a36, scabbedIron, 6)
}
function wasteLeaf(x, y, z, j = 0, S = 1) {
  let f = frame(x, z, range(0, tau)),
    L = range(0.064, 0.137) * S,
    W = L * range(0.187, 0.324),
    U = range(0.003, 0.016)
  const pt = (t, b, d = 0) =>
    f(
      (t - 0.5) * L,
      y +
        0.004 +
        0.0031 * b * b +
        d +
        U * pow(t, 4) +
        0.0046 * t * cos(t * 4 + b) +
        0.0029 * b * sin(3.15 * t),
      b * W * pow(max(0, sin(t * PI)), 0.622) + 0.006 * cos(t * 4),
    )
  surface(
    7,
    4,
    (u, v) => pt(u, v * 2 - 1),
    leafGround,
    pick([0x897435, 0x814f21, 0x745429, 0xa17227, 0x657332, 0x748633, 0x906134, 0x634722]),
    false,
  )
  if (j % 5 === 0)
    rod(f(-0.581 * L, y + 0.003, 0.005), pt(0.89, 0, 0.0007), 0.00091, 0xbf9a59, cork, 0.39, 4, false)
}
function scraps(g, u, v, H, i) {
  let f = Fwd(g, u, v, range(-2, 2))
  let L = range(0.067, 0.154),
    k = range(0.4, 0.7)
  surface(
    7,
    4,
    (t, s) =>
      f(
        (t - 0.5) * L,
        H + 0.004 + 0.0039 * sin(3 * s + 11 * t) + 0.016 * pow(t * (1 - s), 3),
        k * (s - 0.5) * L + 0.0011 * cos(t * 6 + s),
      ),
    backingPaper,
    i % 2 ? 0xc1ae89 : 0x996633,
    false,
  )
}
function streetPatina() {
  let save = [phase, section, geometrySeed.seed]
  bankID(405, 'street-wear')
  geometrySeed.seed = 838208
  for (let [x, z] of [
    [9.817, -13.117],
    [-17.661, -9.576],
    [-32.667, -17.816],
    [-39.943, -11.237],
    [-13.667, 16.939],
    [16.867, 4.113],
    [-5.087, -37.941],
    [-0.855, -75.216],
    [33.65, -15.292],
  ])
    ironCover(frame(0, 0), x, z)
  ironCover(xing, 1.971, 4.241)
  ironCover(office, 7.618, 16.816)
  for (let j = 0; j < 6; j++) {
    let f = turn((j * PI) / 3 + 0.41)
    drain(f, 0, 12.762)
  }
  for (let [p, a, w, id, big] of facings) {
    if (districtDistance(p[0], p[2]) > 52.734) continue
    let g = frame(p[0], p[2], a)
    if ((id % 6 === 0 || [25, 41, 190, 189, 186].includes(id)) && !big) drain(g, -0.303 * w, 0.391)
    let clusters = 1 + (id % 4 === 0)
    for (let k = 0; k < clusters; k++) {
      const n = 3 + floor(r() * 8),
        x = range(-0.39, 0.39) * w
      for (let j = 0; j < n; j++) {
        let u = x + range(-0.471, 0.471),
          v = 0.143 + pow(r(), 2) * 1.375,
          P = g(u, 0, v),
          h = blockHeight(P.x, P.z) + 0.0023
        wasteLeaf(P.x, h, P.z, j)
        if (j % 5 === 0 && id % 3 === 1) scraps(g, u + 0.118, v + 0.024, h, j)
        if (j % 3 === 0)
          for (let l = 0; l < 5; l++) {
            let q = g(u + 0.019 * l, h, v + range(-0.091, 0.067))
            let size = range(0.0041, 0.0168)
            ell(q, size, size * 0.469, size * 0.793, pick([0x554739, 0x41392c, 0x867660]), streetDebris, 0.92)
          }
      }
    }
    if (id % 2 === 0 && !big) {
      for (let j = 0; j < (id % 3 ? 4 : 9); j++) {
        let P = g(-w * 0.5 + 0.326 + range(0, 0.436), 0.154, range(-0.951, -0.146))
        wasteLeaf(P.x, P.y, P.z, j, 0.851)
      }
    }
  }
  for (let [x, z, R] of trees) {
    for (let i = 0; i < 46; i++) {
      let d = range(0.47, 1.511) * R,
        t = i * 2.398 + range(-0.266, 0.266)
      let X = x + d * sin(t),
        Z = z + d * cos(t),
        h = blockHeight(X, Z) + 0.001
      if (Z > 160) {
        let [a, b] = localPlace('post', X, Z)
        if (abs(a) < 15.6 && b < 14.74 && b > 0 && a < 6.37) h = 0.113
      }
      if (hypot(X, Z) > 11.83 && hypot(X, Z) < 12.56) continue
      wasteLeaf(X, h, Z, i, range(0.781, 1.387))
    }
  }
  // Crumbled mortar stuck along the outside of the curb. No repeated trash scatter in the shop path.
  for (let i = 0; i < 220; i++) {
    let a = (tau * i) / 220,
      d = range(12.622, 12.913),
      x = sin(a) * d,
      z = cos(a) * d,
      w = range(0.008, 0.043)
    let p = V(x, blockHeight(x, z) + 0.002, z)
    if (i % 4 === 0) wasteLeaf(x, p.y, z, i)
    if (i % 3 === 0) ell(p, w, w * 0.226, w * 0.327, i % 2 ? 0x645342 : 0x8b7748, streetDebris, a)
  }
  geometrySeed.seed = save[2]
  bankID(save[0], save[1])
}

export function ageStreets() {
  distributeBills()
  streetPatina()
  furnishReunion()
}
