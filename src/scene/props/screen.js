import { sideTable } from '../../shared/piaoxiang.js'
import {
  Fwd,
  PI,
  T,
  V,
  block,
  bx,
  canvasTex,
  cap,
  contact,
  cos,
  ell,
  emit,
  face,
  floor,
  getMaterial,
  mechanize,
  metal,
  mix,
  rod,
  sin,
  source,
  sqrt,
  surface,
  tau,
  up,
  white,
} from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { circularStrip, pearlMix, splineTube } from '../core/lettering.js'
import { fans, milkPaint } from './appliances.js'
import { lathe, supper, wheelRing } from './utensils.js'
import { supperDetails } from './tableware.js'
import { textSign } from '../core/signs.js'
import { oldEnamel, porcelain, saltglaze } from '../../materials/tableware.js'
import { tube } from './shop-fixtures.js'
import { bentRack } from '../core/metalwork.js'

// Guoping Road. A hand-drawn Foshan-style printed ceramic landscape fills
// the recessed moon gate. The rim, grout, lighting and carved side panels
// are separate objects with thickness, viewed from both ends of the room.
function mountainTiles() {
  const map = canvasTex(1024, 1024, (c, W, H) => {
    let k = 84249
    const q = () => (k = Math.imul(k, 48271) >>> 0) / 4294967296
    const sym = () => 2 * q() - 1
    function cloud(x, y, rx, ry, ink, alpha = 0.65) {
      let n = 9
      c.beginPath()
      for (let i = 0; i < n; i++) {
        let z = 0.85 + q() * 0.3,
          a = (i * tau) / n,
          h = x + cos(a) * rx * z,
          v = y + sin(a) * ry * z
        if (!i) c.moveTo(h, v)
        else c.lineTo(h, v)
      }
      c.fillStyle = ink
      c.globalAlpha = alpha
      c.fill()
    }
    function line(p, w, ink, a = 1) {
      c.beginPath()
      p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.strokeStyle = ink
      c.lineWidth = w
      c.globalAlpha = a
      c.stroke()
    }
    function wash(inks, y, h) {
      let g = c.createLinearGradient(0, y, 0, y + h)
      inks.forEach((col, j) => g.addColorStop(j / (inks.length - 1), col))
      c.globalAlpha = 1
      c.fillStyle = g
      c.fillRect(0, y, W, h)
    }
    wash(['#53878c', '#d6d6c7', '#a8c9ba', '#c2d5c2', '#a9ccc1', '#478886', '#499398', '#365b59'], 0, H)
    cloud(691, 153, 46, 46, '#e27b4e', 0.88)
    for (let j = 0; j < 83; j++) {
      let x = q() * W,
        y = 114 + q() * 205
      for (let l = 0; l < 9; l++)
        cloud(x + sym() * 106, y + sym() * 9, 11 + q() * 128, 6 + q() * 8, '#ffe2c7', 0.07 + q() * 0.18)
    }
    let ridge = (index, y, ink, vari) => {
      const elevation = (x) =>
        y -
        vari *
          (0.41 * sin(0.009 * x + index * 4.02) +
            0.31 * cos(0.0291 * x + index) +
            0.14 * cos(0.07 * x) +
            0.093 * cos(0.13 * x + index) +
            0.033 * sin(0.29 * x))
      c.beginPath()
      for (let x = 0; x <= W; x += 2) {
        let Y = elevation(x) + sym() * 4
        x ? c.lineTo(x, Y) : c.moveTo(x, Y)
      }
      c.lineTo(W, 677)
      c.lineTo(0, 677)
      c.fillStyle = ink
      c.globalAlpha = 0.911
      c.fill()
      for (let i = 0; i < 800; i++) {
        let x = W * q(),
          y = elevation(x)
        cloud(x, y + q() * 83, 1 + q() * 14, 5 + q() * 25, q() < 0.42 ? '#37574a' : '#e0edcf', q() * 0.163)
      }
    }
    ridge(2, 244, '#92b3ae', 98)
    ridge(4, 295, '#6a9286', 101)
    ridge(5, 364, '#55766a', 81)
    for (let j = 0; j < 191; j++)
      cloud(q() * W, 343 + sym() * 41, 53 + q() * 124, 3 + q() * 11, '#fff7de', 0.045 + q() * 0.099)
    ridge(6, 419, '#415d4f', 57)
    for (let j = 0; j < 238; j++) {
      let x = 119 + q() * 800,
        y = 388 + 42 * sin(x * 0.01) + sym() * 11
      let h = 135 + q() * 244,
        w = q() * 48 + 9,
        a = 13 + sym() * 21
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + w, y - 7)
      c.lineTo(x + w * 0.63 + a, y + h * 0.67)
      c.lineTo(x + a + w * 0.96, y + h)
      c.lineTo(x + a - 21, y + h)
      c.closePath()
      c.globalAlpha = 0.21 + q() * 0.415
      c.fillStyle = ['#617062', '#847e68', '#5d6755', '#284c45'][Math.floor(q() * 4)]
      c.fill()
      for (let i = 0; i < 5; i++) {
        let b = x + q() * w
        line(
          [
            [b, y],
            [b + a * 0.4, y + h * 0.34],
            [b + a - 13, y + h * 0.79],
          ],
          q() * 3 + 1,
          i % 2 ? '#d0c2a4' : '#2a403d',
          q() * 0.223,
        )
      }
    }
    function cascade(x, y, width, h, displace, alpha = 1) {
      for (let i = 0; i < width * 1.34; i++) {
        let f = q(),
          u = width * f,
          s0 = q(),
          W = q() * 4.3 + 0.7,
          a = (f - 0.5) * width * 0.38
        let track = []
        for (let j = 0; j <= 17; j++) {
          let t = j / 17
          track.push([
            x + u + t * t * (displace + a) + sym() * (0.7 + t * 1.81) + 2.2 * sin(t * 7.6 + u * 0.08),
            y + t * h + 7 * sin(u * 0.17) + sym() * 1.65,
          ])
        }
        line(
          track,
          W,
          q() > 0.12 ? '#e6eadf' : '#9ac9c3',
          alpha * (0.23 + q() * 0.51) * (0.64 + 0.28 * sin(u * 0.19)),
        )
      }
      for (let i = 0; i < 84; i++) {
        let k = x + q() * width + displace
        cloud(k + sym() * 39, y + h + sym() * 8, q() * 27, 4 + q() * 12, '#ebeee1', alpha * q() * 0.327)
      }
    }
    cascade(173, 366, 89, 128, -26)
    cascade(263, 368, 30, 134, 16)
    cascade(329, 374, 64, 319, -38)
    cascade(398, 375, 135, 187, -13)
    cascade(564, 388, 69, 137, 29)
    cascade(643, 389, 68, 158, 46)
    cascade(822, 438, 55, 263, -67)
    cascade(480, 554, 39, 111, -29)
    cascade(575, 529, 78, 144, 19)
    cascade(655, 547, 47, 129, 33)
    for (let j = 0; j < 23; j++)
      cloud(q() * W, 735 + sym() * 41, 12 + q() * 147, 7 + q() * 31, '#b0d7c4', 0.243)
    wash(['#7eb5a9', '#33827d', '#2c8584', '#526c60'], 742, 282)
    for (let j = 0; j < 861; j++) {
      let x = q() * W,
        y = 735 + q() * 257
      line(
        [
          [x, y],
          [x + q() * 77, y + 0.91],
        ],
        0.4 + q() * 3,
        q() > 0.45 ? '#cfdbc0' : '#235d5d',
        q() * 0.34,
      )
    }
    function moss(x, y, w, d) {
      cloud(x, y, w, d, '#283e37', 0.942)
      for (let j = 0; j < w * 1.36; j++) {
        let z = sym(),
          tx = x + z * w,
          v = y - d * sqrt(1 - z * z) * (q() * 0.8 + 0.63)
        let l = 2 + q() * 8
        cloud(
          tx,
          v,
          l,
          l * 0.776,
          ['#174336', '#456344', '#425c43', '#71875b', '#8fa365', '#547760'][floor(q() * 6)],
          0.55 + 0.4 * q(),
        )
        cloud(tx - 2, v - 4, l * 0.525, l * 0.323, '#d9cb84', q() * 0.656)
      }
    }
    for (let z of [-1, 1])
      for (let j = 0; j < 32; j++)
        moss(512 + z * (335 + sym() * 113), 329 + q() * 561, q() * 98 + 19, q() * 68 + 27)
    for (let i = 0; i < 26; i++) {
      let x = 185 + q() * 662
      moss(x, 705 + 21 * sin(x * 0.041) + q() * 42, 11 + q() * 51, 9 + q() * 11)
    }
    cascade(354, 680, 135, 49, -1, 0.674)
    cascade(603, 670, 48, 71, 21, 0.92)
    for (let i = 0; i < 151; i++)
      cloud(286 + q() * 501, 742 + sym() * 16, 21 + q() * 54, 3 + q() * 13, '#d6e8d7', q() * 0.081)
    // A bent pine and egrets lend scale to the falls.
    function trunk(x, y, a, L, w, order) {
      let dx = cos(a) * L,
        dy = sin(a) * L,
        tx = x + dx,
        ty = y + dy
      let mid = [x + dx * 0.42 + sym() * 7, y + dy * 0.62]
      line([[x, y], mid, [tx, ty]], w, '#293a30')
      line([[x - 2, y], mid, [tx - 1, ty]], w * 0.23, '#ae8a59', 0.81)
      if (order > 0) {
        trunk(tx, ty, a - 0.413 + sym() * 0.17, L * 0.86, w * 0.75, order - 1)
        trunk(tx, ty, a + 0.807 + sym() * 0.514, L * 0.61, w * 0.53, order - 1)
      } else moss(tx, ty, 18 + q() * 31, 8 + q() * 12)
    }
    trunk(104, 865, -1.03, 146, 17, 4)
    trunk(863, 914, -2.23, 118, 15, 4)
    for (let j = 0; j < 5; j++) {
      let x = 402 + j * 35,
        y = 247 + (j - 2) ** 2 * 6 + sym() * 12
      line(
        [
          [x - 14, y - 5],
          [x - 5, y - 3],
          [x, y + 1],
          [x + 4, y - 5],
          [x + 13, y - 9],
        ],
        2.5,
        '#33423c',
        0.79,
      )
    }
    c.globalAlpha = 1
    let pix = c.getImageData(0, 0, W, H)
    for (let j = 0; j < pix.data.length; j += 4) {
      let a = sym() * 7
      for (let b = 0; b < 3; b++) pix.data[j + b] += a
    }
    c.putImageData(pix, 0, 0)
  })
  return getMaterial('shan-shui', { map, roughness: 0.398 })
}

const wovenWood = 0x522c1e,
  roseCarve = 0x802311,
  wornLeaf = 0xc39240
function paintedPanels(f, x, z, angle, count, W) {
  let g = Fwd(f, x, z, angle),
    w = W / count
  for (let j = 0; j < count; j++) {
    let h = Fwd(g, (j - (count - 1) * 0.5) * w, 0, j % 2 ? 0.079 : -0.079)
    bx(h, 0, 1.11, -0.018, w, 1.853, 0.051, 0x332719, wood)
    bx(h, 0, 1.415, 0.022, w - 0.092, 0.997, 0.046, roseCarve, wood)
    bx(h, 0, 0.586, 0.026, w - 0.102, 0.538, 0.041, 0x6e291d, wood)
    for (let s of [-1, 1]) {
      bx(h, s * (w * 0.5 - 0.023), 1.13, 0.031, 0.044, 1.943, 0.084, 0x37261a, wood)
      bx(h, s * (w * 0.5 - 0.056), 1.413, 0.061, 0.008, 0.961, 0.016, wornLeaf, metal)
      for (let Y of [0.272, 0.93, 1.916, 2.043]) bx(h, 0, Y, 0.052, w - 0.033, 0.047, 0.053, wovenWood, wood)
      bx(h, 0, 1.422 + s * 0.479, 0.064, w - 0.115, 0.009, 0.019, wornLeaf, metal)
    }
    // Hand-carved branch, leaf rosettes and gilt flower.
    const hand = j % 2 ? 1 : -1
    let pts = [
      [0.2, -0.435],
      [0.123, -0.336],
      [-0.184, -0.245],
      [-0.071, -0.114],
      [0.018, -0.058],
      [0.075, 0.096],
      [-0.104, 0.244],
      [0.025, 0.39],
    ]
    let pt = ([a, b], v = 0) => h(hand * a * w, 1.419 + b, 0.072 + v)
    splineTube(
      pts.map((p) => pt(p)),
      0.009,
      wornLeaf,
      metal,
      20,
      6,
    )
    for (let i = 1; i < 7; i++) {
      let s = i % 2 ? 1 : -1,
        b = pts[i],
        p = pt(b),
        dest = [b[0] + 0.112 * s, b[1] + 0.107],
        d = pt(dest)
      rod(p, d, 0.0052, 0xb88236, metal, 1, 5)
      let P = pt([dest[0], dest[1] + 0.016], 0.003)
      if (i % 2) {
        for (let k = 0; k < 5; k++) {
          let a = (k * tau) / 5,
            pt2 = pt([dest[0] + cos(a) * 0.051, dest[1] + 0.015 + 0.028 * sin(a)], 0.007)
          ell(pt2, 0.018, 0.022, 0.011, 0xd99d3d, metal, h.a)
        }
        ell(P, 0.017, 0.017, 0.021, 0xc68626, metal, h.a)
      } else {
        for (let s of [-1, 1])
          cap(
            h,
            hand * w * b[0],
            1.482 + b[1],
            0.064,
            hand * w * b[0] + 0.051 * s,
            1.523 + b[1],
            0.079,
            0.017,
            0.003,
            0xaf8135,
            metal,
            6,
          )
      }
    }
    let motif = 0.134
    let corners = [
      [0, motif],
      [motif, 0],
      [0, -motif],
      [-motif, 0],
      [0, motif],
    ]
    for (let k = 1; k < 5; k++)
      rod(
        h(corners[k - 1][0], 0.583 + corners[k - 1][1], 0.055),
        h(corners[k][0], 0.583 + corners[k][1], 0.055),
        0.007,
        wornLeaf,
        metal,
        0.97,
        5,
      )
  }
}
function dinerChair(f, x, z, dir, c = 0x5f93ba) {
  let g = Fwd(f, x, z, dir),
    b = 0.165,
    top = 0.604
  let u = Fwd(g, 0, -0.188)
  // Moulded backrest with an open handhold and four through slits.
  const pt = (a, t) => u(0.218 * a * (1 - 0.038 * t), top + t * 0.437, -0.127 * t - 0.051 * (1 - a * a))
  for (let [y0, y1, l, h] of [
    [0, 0.16, -1, 1],
    [0.58, 0.691, -1, 1],
    [0.839, 0.96, -1, 1],
    [0.69, 0.843, -1, -0.405],
    [0.69, 0.843, 0.405, 1],
  ]) {
    surface(10, 3, (a, b) => pt(mix(l, h, a), mix(y0, y1, b)), milkPaint, c)
  }
  for (let s of [-1, 1]) {
    splineTube(
      [0, 0.13, 0.58, 0.81, 0.916, 0.97].map((t) => pt(s * (1 - 0.055 * t * t), t)),
      0.015,
      c,
      milkPaint,
      9,
      7,
    )
    for (let a of [0, 0.38, 0.72])
      surface(4, 4, (u, v) => pt(s * (u * 0.26 + a), 0.152 + 0.447 * v), milkPaint, c)
  }
  for (let a of [0.151, 0.582, 0.694, 0.837, 0.961]) {
    let l = a > 0.63 && a < 0.95 ? 0.405 : 1
    splineTube(
      Array.from({ length: 9 }, (_, j) => pt(l * (j / 4 - 1), a)),
      0.011,
      c,
      milkPaint,
      10,
      6,
    )
  }
  bx(g, 0, top, 0, 0.458, 0.041, 0.442, c, milkPaint, true)
  for (let s of [-1, 1]) {
    bx(g, 0, top - 0.039, 0.196 * s, 0.414, 0.058, 0.026, c, milkPaint)
    bx(g, 0.202 * s, top - 0.035, 0, 0.022, 0.063, 0.418, c, milkPaint)
    for (let j of [-1, 1]) {
      cap(g, 0.221 * s, b, 0.221 * j, 0.164 * s, top - 0.017, 0.171 * j, 0.019, 0.038, c, milkPaint, 7)
      cap(g, 0.216 * s, b + 0.071, 0.214 * j, 0.176 * s, top - 0.083, 0.17 * j, 0.01, 0.025, c, milkPaint, 6)
    }
  }
  contact(g(0, b + 0.005, 0), 0.759, 0.714, dir, 0.418)
  let p = g(0, 0, 0)
  block(p.x, p.z, 0.223)
}
function diningTable(f, x, z, A, S, banquet = false) {
  let g = Fwd(f, x, z, A),
    top = 0.922
  lathe(
    g,
    0,
    top,
    0,
    [
      [0.001, -0.063],
      [S - 0.047, -0.061],
      [S, -0.031],
      [S, 0.006],
      [S - 0.011, 0.021],
      [0.002, 0.025],
    ],
    banquet && x > 0 ? 0x96432c : 0xeadabc,
    banquet && x > 0 ? wood : porcelain,
    48,
  )
  wheelRing(g, 0, top - 0.009, 0, S, 0.01, 0x716248, metal, 45, 6)
  for (let j = 0; j < 4; j++) {
    let a = PI * 0.25 + j * PI * 0.5
    cap(
      g,
      0.641 * S * sin(a),
      0.166,
      0.641 * S * cos(a),
      0.523 * S * sin(a),
      top - 0.044,
      0.523 * S * cos(a),
      0.022,
      0.033,
      wovenWood,
      wood,
      8,
    )
  }
  contact(g(0, 0.171, 0), S * 2.836, S * 2.948, 0, 0.461)
  let p = g(0, 0, 0)
  block(p.x, p.z, S - 0.011)
  supperDetails(g, x, z, banquet)
}
function ceilingFan(f, x, y, z, R = 0.711) {
  let k = 0xc5bda3
  cap(f, x, y, z, x, 3.515, z, 0.014, 0.013, 0x827965, metal, 8)
  cap(f, x, 3.372, z, x, 3.486, z, 0.046, 0.112, k, milkPaint, 18)
  cap(f, x, y, z, x, y + 0.126, z, 0.14, 0.064, k, milkPaint, 22)
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.002, -0.094],
      [0.076, -0.08],
      [0.108, -0.04],
      [0.142, -0.023],
      [0.151, 0.013],
      [0.14, 0.039],
      [0.102, 0.097],
      [0.056, 0.103],
    ],
    k,
    milkPaint,
    27,
  )
  wheelRing(f, x, y + 0.016, z, 0.147, 0.007, 0x806d48, metal, 24, 5)
  let stop = mechanize(f(x, y, z), up, -3.761, 5)
  for (let k = 0; k < 3; k++) {
    let g = Fwd(f, x, z, (k * tau) / 3)
    bx(g, 0.187, y, 0, 0.169, 0.017, 0.066, 0x6c604b, metal, true)
    for (let s of [-1, 1])
      cap(g, 0.228, y - 0.017, 0.029 * s, 0.228, y + 0.019, 0.029 * s, 0.01, 0.009, 0x544638, metal, 6)
    surface(
      10,
      6,
      (u, v) =>
        g(
          0.182 + (R - 0.182) * u - (v - 0.5) ** 2 * 0.051 * u,
          y + 0.013 * u + 0.023 * (v - 0.5),
          (0.137 + 0.044 * u) * (v - 0.5) - 0.028 * sin(u * PI),
        ),
      milkPaint,
      0xd5d0b6,
    )
  }
  stop()
}
function roseLamp(f, x, y, z) {
  let g = Fwd(f, x, z),
    C = 0xab7735
  cap(g, 0, y, 0, 0, 3.521, 0, 0.011, 0.012, C, metal, 8)
  lathe(
    g,
    0,
    y,
    0,
    [
      [0, -0.224],
      [0.042, -0.153],
      [0.036, -0.093],
      [0.132, -0.052],
      [0.126, 0.027],
      [0.056, 0.079],
      [0.031, 0.142],
    ],
    C,
    metal,
    24,
  )
  for (let i = 0; i < 6; i++) {
    let h = Fwd(g, 0, 0, (i * tau) / 6)
    bentRack(
      h,
      [
        [0, y, 0],
        [0.137, y - 0.047, 0],
        [0.206, y - 0.11, 0],
        [0.322, y - 0.128, 0],
        [0.39, y - 0.064, 0],
        [0.395, y + 0.037, 0],
      ],
      0.012,
      C,
      metal,
      12,
      6,
    )
    cap(h, 0.395, y, 0.0, 0.395, y + 0.062, 0.0, 0.035, 0.069, 0xb5894b, metal, 13)
    lathe(
      h,
      0.395,
      y + 0.044,
      0,
      [
        [0.043, 0],
        [0.062, 0.021],
        [0.078, 0.13],
        [0.111, 0.182],
        [0.101, 0.188],
        [0.082, 0.149],
        [0.042, 0.067],
      ],
      0xffefd6,
      pearlMix,
      19,
    )
  }
  source(g(0, y - 0.278, 0.027), 0xffcf95, 6.1, 5.73, 'bare')
}
function piaoxiangHall(f, w, back, depth) {
  let v = -depth + 0.216,
    R = 1.026,
    Y = 1.419
  // Back tile lining, skirt, washboard and dark suspended rafters.
  bx(back, 0, 1.811, 0.008, w * 1.953, 3.298, 0.062, 0xeae9d4, saltglaze)
  for (let s of [-1, 1]) {
    bx(f, (w - 0.148) * s, 2.433, -3.432, 0.086, 2.138, 5.489, 0xf6f3e5, saltglaze)
    let wall = Fwd(f, (w - 0.204) * s, -4.272, (-s * PI) / 2)
    paintedPanels(wall, 0, 0, 0, 6, 3.372)
    bx(wall, 0, 2.108, 0, 3.519, 0.127, 0.214, 0x66442d, wood)
    tube(wall, 0.023, 2.197, 0.149, 1.436, 0, 3.69)
  }
  for (let k = 0; k < 17; k++) bx(f, (k - 8) * 0.304, 3.489, -3.511, 0.066, 0.085, 5.918, 0x4a3524, wood)
  for (let k = 0; k < 4; k++) bx(f, 0, 3.392, -1.183 - 1.57 * k, w * 1.916, 0.135, 0.173, 0x472e21, wood)
  // Sunken mural with raised red frame, a fine brass line and its own glaze.
  let r0 = R + 0.036,
    c = 0x8d281a
  cap(back, 0, Y, 0.037, 0, Y, 0.106, r0 + 0.11, r0 + 0.105, c, wood, 76)
  emit(new T.CircleGeometry(R, 92), mountainTiles(), white, back(0, Y, 0.11), V(1, 1, 1), back.a, false)
  for (let [a, b, d, C] of [
    [0.054, 0.074, 0.121, 0x992e21],
    [0.125, 0.027, 0.083, 0x772219],
    [0.009, 0.023, 0.141, 0xad4729],
    [0.132, 0.009, 0.123, 0x9a4a2b],
  ]) {
    circularStrip(back, 0, Y, d, R + a, R + a, b, C, wood, 84, 8)
  }
  for (let s of [-1, 1]) {
    let x = 1.708 * s
    // Folded tops of spare circular dining tables leaning against the wall.
    cap(back, x, 0.793, 0.067, x, 0.793, 0.117, 0.594, 0.602, 0x926037, wood, 34)
    circularStrip(back, x, 0.793, 0.126, 0.582, 0.582, 0.017, 0x54362b, wood, 34, 6)
    tube(back, x, 2.231, 0.143, 1.037, 0, 3.94)
    fans(back, x + s * 0.041, 1.889, 0.208, 0.217, 1)
    for (let k = 0; k < 3; k++) {
      let t = Fwd(back, s * (1.321 + 0.141 * k), 0.061)
      cap(t, 0, 2.623 - k * 0.061, 0.014, 0, 2.623 - k * 0.061, 0.103, 0.048, 0.073, 0x986326, metal, 8)
      ell(t(0, 2.623 - k * 0.061, 0.113), 0.074, 0.085, 0.065, 0xcc9038, metal)
    }
  }
  bx(back, 0, 2.964, 0.116, 1.596, 0.807, 0.142, 0x302519, wood)
  bx(back, 0, 2.964, 0.188, 1.462, 0.694, 0.047, 0xd4c7a4, oldEnamel)
  for (let [j, t] of ['保持傳統', '精化技藝'].entries()) {
    face(
      back,
      0,
      3.116 - j * 0.308,
      0.217,
      1.286,
      0.313,
      textSign(t, '#e2d7bd', '#251f18', 'Swatow Kai', 'plain'),
    )
  }
  for (let s of [-1, 1]) {
    bx(back, s * 0.71, 2.967, 0.212, 0.013, 0.704, 0.023, 0xc99951, metal)
    bx(back, 0, 2.963 + s * 0.341, 0.213, 1.413, 0.015, 0.022, 0xc99951, metal)
  }
  ceilingFan(f, 1.223, 2.981, -4.771, 0.68)
  roseLamp(f, -0.245, 2.965, -3.077)
  diningTable(f, 1.371, -5.057, 0.03, 0.588, true)
  dinerChair(f, 1.182, -4.373, PI + 0.24)
  dinerChair(f, 0.745, -5.214, PI * 0.52, 0xb0ae94)
  diningTable(f, -1.342, -5.026, -0.17, 0.534, true)
  dinerChair(f, -1.661, -4.384, PI - 0.174, 0xc9c5ad)
  dinerChair(f, -0.711, -5.101, -PI * 0.56)
  diningTable(f, sideTable.x, sideTable.z, sideTable.yaw, sideTable.radius, false)
  dinerChair(f, -0.941, -2.608, -PI * 0.66)
  dinerChair(f, -1.669, -3.681, 0.12, 0x5892b7)
  supper(f, 1.23, -3.269, -0.063, 0.834)
  dinerChair(f, 1.847, -3.227, -PI * 0.477)
  dinerChair(f, 0.747, -3.569, 1.397, 0x659cc4)
}

export { mountainTiles, piaoxiangHall }
