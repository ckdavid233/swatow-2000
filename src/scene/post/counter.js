import {
  Fwd,
  PI,
  V,
  abs,
  ball,
  bankID,
  bar,
  bx,
  canvasTex,
  cap,
  cos,
  ell,
  exclude,
  face,
  geometrySeed,
  getMaterial,
  max,
  mechanize,
  metal,
  pick,
  pow,
  range,
  rod,
  sin,
  source,
  sqrt,
  surface,
  tau,
  white,
} from '../core/geometry.js'
import { board, cork, curtain, lit, roadRail, rubberMat, textSign } from '../core/signs.js'
import { pressed } from '../shops/barber.js'
import { clothing, lathe, oldEnamel, porcelain, wheelRing } from '../props/utensils.js'
import { flared, office, poAsh, poBrown, poMould, postStone, postWoodWindow } from './hall.js'
import { bicycleChrome, oiledSeat, pearlMix } from '../core/lettering.js'
import { bentRack } from '../vehicles/bicycles.js'
import { scratchLine } from '../vehicles/microvan.js'
import { wood } from '../../materials/arcade.js'
import { greenBrick } from '../shops/piaoxiang.js'
import { fanCage } from '../shops/restaurants.js'
import { limeSoffit } from '../architecture/steps.js'

// An original postcard, addressed to the old town. Painted artwork is
// limited to the printing on the paper and the rubber mark. The press,
// packets and sorting table all occupy separate spaces in the hall.
const postalPaper = getMaterial('uncoated-paper')
const deepInk = 0x17251f,
  mailGreen = 0x256850
function printPlate(W, H, render, mode = 'stationery') {
  let key = geometrySeed.seed
  const map = canvasTex(W, H, (c, w, h) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.lineJoin = 'round'
    c.lineCap = 'round'
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const line = (points, C, t) => {
      c.beginPath()
      c.strokeStyle = C
      c.lineWidth = t
      for (let [i, p] of points.entries()) i ? c.lineTo(...p) : c.moveTo(...p)
      c.stroke()
    }
    const circle = (x, y, r, color, t = 0) => {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      if (t) {
        c.lineWidth = t
        c.strokeStyle = color
        c.stroke()
      } else {
        c.fillStyle = color
        c.fill()
      }
    }
    const text = (b, x, y, size, color, font = 'Swatow Kai', weight = '', space = 0) => {
      c.font = weight + ' ' + size + 'px "' + font + '","Swatow Kai","Swatow Song",serif'
      c.fillStyle = color
      if (space > 0)
        for (let [k, ch] of [...b].entries()) c.fillText(ch, x + space * (k - (b.length - 1) / 2), y)
      else c.fillText(b, x, y)
    }
    render(c, w, h, rect, line, circle, text)
  })
  geometrySeed.seed = key
  return getMaterial(mode, { map, roughness: 0.739 })
}
function homeCard() {
  return printPlate(1600, 1000, (c, W, H, rect, line, circle, text) => {
    const red = '#aa3930',
      blue = '#303849',
      green = '#355549'
    rect(0, 0, W, H, '#fff2d0')
    for (let j = 0; j < 47; j++) {
      let x = 36 + j * 33
      if (j % 3 === 1) continue
      for (let y of [27, H - 27])
        line(
          [
            [x - 5, y + 6],
            [x + 1, y - 6],
            [x + 12, y - 6],
            [x + 6, y + 6],
            [x - 4, y + 6],
          ],
          j % 3 ? blue : red,
          4.5,
        )
    }
    for (let j = 0; j < 6; j++) {
      let x = 91 + j * 91
      c.lineWidth = 4.8
      c.strokeStyle = red
      c.strokeRect(x - 34, 78, 68, 86)
      text('515000'[j], x, 125, 68, blue, 'Swatow Brush')
    }
    text('明 信 片', 811, 111, 61, green, 'Swatow Song')
    text('P O S T C A R D', 812, 166, 18, green, 'Swatow Roman')
    let x0 = 1348,
      y0 = 212
    // Perforated border, numbered face value and a little original drawing of a river boat.
    rect(x0 - 131, y0 - 155, 262, 320, '#fafafa')
    for (let j = -7; j <= 7; j++)
      for (let k of [-1, 1]) circle(x0 + j * 18.1, y0 + 160 * k + 4, 4.18, '#e5d5bc')
    for (let j = -8; j <= 8; j++)
      for (let k of [-1, 1]) circle(x0 + 129 * k, y0 + j * 18.44 + 5, 4.83, '#e5d5bc')
    rect(x0 - 115, y0 - 135, 230, 281, '#3a6c69')
    rect(x0 - 106, y0 - 127, 212, 265, '#f0dcaa')
    c.save()
    c.translate(x0, y0)
    for (let j = 0; j < 41; j++) {
      let k = 42 + j * 2.25,
        h = range(-51, 21)
      line(
        [
          [-105, k],
          [h, k],
          [h + 27, k + 1.342 * sin(j)],
          [105, k],
        ],
        j % 2 ? '#527f78' : '#98a585',
        0.876,
      )
    }
    circle(53, -74, 31, '#ad563a')
    for (let j = 0; j < 39; j++) {
      let x = -86 + j * 2.943,
        t = x + 91,
        h = (t + 4) / 120
      line(
        [
          [x, 21],
          [x + 4 * h, 4 - 106 * h - 16 * sin(PI * h)],
        ],
        '#9c4939',
        2.664,
      )
    }
    line(
      [
        [30, -116],
        [30, 39],
      ],
      green,
      6,
    )
    line(
      [
        [-74, 32],
        [3, 41],
        [74, 27],
        [49, 48],
        [-44, 51],
        [-74, 32],
      ],
      green,
      9,
    )
    text('80', -63, -78, 41, red, 'Swatow Roman', 'bold')
    text('中 国 邮 政', 0, 109, 29, green, 'Swatow Song', 'bold')
    c.restore()
    for (let j = 0; j < 3; j++)
      line(
        [
          [852, 521 + j * 146],
          [1508, 521 + j * 146],
        ],
        '#bb8c5b',
        2.52,
      )
    line(
      [
        [812, 281],
        [812, 867],
      ],
      '#c0af89',
      2.3,
    )
    const hand = (row, x, y, size, step) => {
      for (let [j, ch] of [...row].entries()) {
        c.save()
        c.translate(x + j * step, y + range(-6, 6) - j * 2.96)
        c.rotate(range(-0.094, 0.067))
        text(ch, 0, 0, size * range(0.958, 1.067), blue, 'Swatow Brush')
        c.restore()
      }
    }
    hand('阿妈，', 125, 322, 101, 102)
    hand('十五我转厝。', 229, 514, 103, 96)
    hand('碗箸，', 132, 713, 91, 93)
    hand('多摆一副。', 362, 849, 86, 85)
    hand('广东省汕头市', 932, 470, 76, 87)
    hand('小公园安平路', 934, 617, 77, 88)
    hand('阿 妈  收', 1039, 764, 83, 79)
    text('寄  信  人  邮  政  编  码', 1227, 917, 25, '#996641', 'Swatow Song')
    for (let j = 0; j < 4200; j++)
      rect(range(0, W), range(0, H), range(0.4, 2.2), range(0.33, 2.2), 'rgba(139,82,38,.09)')
  })
}
function mailDate() {
  return printPlate(
    512,
    512,
    (c, W, H, rect, line, circle, text) => {
      let ink = '#382320'
      c.translate(256, 256)
      c.rotate(-0.211)
      circle(0, 0, 238, ink, 10)
      circle(0, 0, 216, ink, 4.83)
      for (let h of [-62, 62])
        line(
          [
            [-222, h],
            [222, h],
          ],
          ink,
          9.34,
        )
      for (let [i, a] of [...'广东汕头'].entries()) {
        let e = (i - 1.5) * 0.472
        c.save()
        c.translate(162 * sin(e), -162 * cos(e))
        c.rotate(e)
        text(a, 0, 0, 69, ink, 'Swatow Hei', 'bold')
        c.restore()
      }
      text('2000.09.10', 0, 5, 79, ink, 'Swatow Hei', 'bold')
      text('安  平', 0, 134, 66, ink, 'Swatow Hei')
      c.globalCompositeOperation = 'destination-out'
      for (let j = 0; j < 1956; j++) circle(range(-243, 243), range(-243, 243), range(1, 4), 'black')
    },
    'date-mark',
  )
}
function fileOnTable(f, x, y, z, w, h, mat, n = 3, curl = 0.00054) {
  const point = (u, v) =>
    f(
      x + (u - 0.5) * w,
      y +
        curl * (0.56 * Math.pow(2 * u - 1, 4) + 0.55 * Math.pow(2 * v - 1, 4) + 0.139 * sin(12 * u + 5 * v)),
      z + (0.5 - v) * h,
    )
  surface(n, n, point, mat, white, false)
}
function packMails(f, x, y, z, angle, count = 9, large = false) {
  let g = Fwd(f, x, z, angle),
    w = large ? 0.246 : 0.207,
    d = large ? 0.161 : 0.118,
    t = 0.0021
  for (let k = 0; k < count; k++) {
    let C = [0xe8d6ae, 0xe3c89d, 0xe3d8c1, 0xae8c63, 0xe7d1ac][k % 5]
    let a = Fwd(g, range(-0.003, 0.003), range(-0.002, 0.002), range(-0.022, 0.022))
    bx(a, 0, y + 0.001 + k * t, 0, w, t, d, C, postalPaper)
  }
  let Y = y + count * t
  for (let sign of [-1, 1])
    bar(g, -w * 0.435, Y + 0.0004, sign * d * 0.431, 0, Y + 0.0006, 0, 0.00053, 0xb8a57c, cork, 4)
  for (let k of [-1, 1, 2]) {
    let xx = -w * 0.143 + k * 0.00193
    const B = [
      [xx, Y + 0.0013, -d * 0.524],
      [xx, Y + 0.0015, 0],
      [xx, Y + 0.0017, d * 0.524],
      [xx, y, d * 0.5],
      [xx, y, -d * 0.5],
      [xx, Y + 0.0013, -d * 0.524],
    ]
    for (let j = 0; j < B.length - 1; j++) bar(g, ...B[j], ...B[j + 1], 0.00086, 0xc2ac73, cork, 6)
  }
  bar(g, -w * 0.521, Y + 0.003, 0.009, w * 0.521, Y + 0.003, 0.003, 0.00108, 0xb8a059, cork, 5)
  for (let s of [-1, 1])
    bar(g, w * 0.517 * s, Y + 0.003, 0.006, w * 0.514 * s, y, 0.006, 0.00101, 0xad8351, cork, 5)
}
function tiedParcel(g, x, y, z, W, H, D, a = 0) {
  let f = Fwd(g, x, z, a),
    top = y + H,
    clr = pick([0xb88855, 0xad885c, 0xc0975b, 0xb98854, 0xc8975a])
  pressed(f, 0, y + H * 0.5, 0, W, H, D, 0.009, clr, clothing, 2)
  for (let s of [-1, 1]) {
    let z1 = s * (D * 0.5 + 0.002)
    for (let r of [-1, 1])
      bar(f, r * (W * 0.5 - 0.014), top - 0.003, z1, r * W * 0.18, y + H * 0.4, z1, 0.002, 0x93734a, cork, 5)
    for (let m of [-1, 1]) bar(f, W * 0.271 * m, y, z1, W * 0.271 * m, top, z1, 0.0027, 0xcbb782, cork, 6)
    bar(f, s * (W * 0.5 + 0.003), y, 0.012, s * (W * 0.5 + 0.003), top, 0.012, 0.0023, 0xd4b887, cork)
  }
  for (let m of [-1, 1])
    bar(
      f,
      W * 0.271 * m,
      top + 0.003,
      -D * 0.5,
      W * 0.271 * m,
      top + 0.003,
      D * 0.5,
      0.0026,
      0xd7b783,
      cork,
      6,
    )
  bx(f, 0.027, top + 0.001, 0, 0.334 * W, 0.002, 0.52 * D, 0xe2d8bf, postalPaper)
  bar(f, -W * 0.5, top + 0.006, 0.012, W * 0.5, top + 0.006, 0.012, 0.0026, 0xe0bf88, cork, 6)
}
function postDeskLamp(b, x, y, z, turn) {
  let g = Fwd(b, x, z, turn),
    t = 0x9d7c49,
    d = 0x124230
  flared(
    g,
    0,
    y,
    0,
    [
      [0, 0.084],
      [0.003, 0.095],
      [0.013, 0.093],
      [0.018, 0.071],
      [0.022, 0.051],
      [0.027, 0.03],
      [0.047, 0.017],
      [0.074, 0.009],
    ],
    0x855731,
    bicycleChrome,
  )
  bentRack(
    g,
    [
      [0, y + 0.043, 0],
      [0, y + 0.292, -0.017],
      [0, y + 0.364, 0.003],
      [0, y + 0.407, 0.042],
      [0, y + 0.409, 0.117],
    ],
    0.009,
    t,
    bicycleChrome,
    33,
    9,
  )
  // Green enamel reading light with cream underside, rim slightly folded back.
  let q = (u, v, delta = 0) => {
    let theta = PI * (0.081 + v * 0.889),
      amp = 0.077 * (1 - 0.34 * Math.pow(2 * u - 1, 10)) + delta
    return g(0.293 * (u - 0.5), y + 0.331 + sin(theta) * amp, 0.123 + amp * cos(theta))
  }
  surface(28, 25, (u, v) => q(u, v), oldEnamel, d)
  surface(28, 25, (u, v) => q(u, v, -0.003), porcelain, 0xffecb4)
  for (let s of [0, 1]) {
    scratchLine(26, (u) => q(u, s), 0.003, t, bicycleChrome)
    surface(18, 6, (u, v) => q(s, u).lerp(g((s - 0.5) * 0.293, y + 0.336, 0.123), v), oldEnamel, d)
    cap(
      g,
      (s - 0.5) * 0.293,
      y + 0.344,
      0.123,
      (s - 0.5) * 0.324,
      y + 0.344,
      0.123,
      0.013,
      0.011,
      t,
      bicycleChrome,
      12,
    )
  }
  cap(g, -0.128, y + 0.337, 0.128, 0.115, y + 0.337, 0.128, 0.015, 0.016, 0xffe4ad, lit, 20)
  source(g(0, y + 0.302, 0.136), 0xffd799, 0.577, 0.877, 'shop', V(0, -1, 0))
}
function letterPress(g, x, y, z) {
  const f = Fwd(g, x, z, -0.043)
  // Edge of the green blotter, three sheets underneath, ink pad and pencil.
  pressed(f, 0, y + 0.005, 0.011, 0.508, 0.009, 0.278, 0.004, 0x583621, wood, 2)
  bx(f, 0, y + 0.01, 0.011, 0.483, 0.002, 0.263, 0x325444, oiledSeat)
  let w = 0.27,
    H = 0.169,
    Y = y + 0.0124,
    card = Fwd(f, -0.029, 0.015, -0.018)
  bx(card, 0, Y - 0.00053, 0, w, 0.00119, H, 0xdecea5, postalPaper)
  fileOnTable(card, 0, Y + 0.00035, 0, w, H, homeCard(), 36, 0.00069)
  let u = 0.075,
    v = -0.0439
  fileOnTable(card, u, Y + 0.00127, v, 0.054, 0.054, mailDate(), 9, 0)
  const b = Fwd(card, u, v)
  let metalDark = 0x3b3e33,
    M = metal
  // 'Gooseneck' spring hand press with a sliding plunger. No loose stamp in the air.
  const neck = [
    [0, Y - 0.004, -0.124],
    [0, Y + 0.063, -0.133],
    [0, Y + 0.119, -0.119],
    [0, Y + 0.138, -0.07],
    [0, Y + 0.141, 0],
  ]
  let base = Fwd(b, 0, 0)
  for (let j of [-1, 1]) {
    bentRack(
      b,
      neck.map(([a, y, d]) => [a + j * 0.0094, y, d]),
      0.0094,
      metalDark,
      roadRail,
      19,
      9,
    )
    scratchLine(
      16,
      (t) => b(j * 0.0183, Y + 0.129 * sin(t * PI * 0.5), -0.129 + 0.067 * pow(t, 3)),
      0.00183,
      0xad8b57,
      bicycleChrome,
      5,
    )
  }
  pressed(b, 0, y + 0.009, -0.134, 0.097, 0.019, 0.079, 0.005, metalDark, roadRail, 2)
  for (let j of [-1, 1])
    for (let k of [-1, 1])
      cap(
        b,
        j * 0.037,
        y + 0.014,
        -0.136 + k * 0.027,
        j * 0.037,
        y + 0.021,
        -0.136 + k * 0.027,
        0.004,
        0.0034,
        0x877c62,
        metal,
        9,
      )
  flared(
    b,
    0,
    Y,
    0,
    [
      [0.124, 0.016],
      [0.127, 0.018],
      [0.162, 0.018],
      [0.165, 0.02],
      [0.177, 0.02],
      [0.179, 0.011],
    ],
    0x60563e,
    metal,
    31,
  )
  let stop = mechanize(b(0, Y, 0), V(0, 1, 0), -0.068, 2)
  let start = Y + 0.06939
  flared(
    b,
    0,
    start,
    0,
    [
      [0, 0.02466],
      [0.003, 0.02466],
      [0.004, 0.026],
      [0.009, 0.026],
      [0.011, 0.028],
      [0.015, 0.028],
      [0.0155, 0.026],
      [0.017, 0.026],
      [0.02, 0.023],
      [0.021, 0.022],
      [0.023, 0.014],
      [0.03, 0.012],
      [0.031, 0.009],
      [0.164, 0.009],
      [0.165, 0.019],
      [0.167, 0.019],
    ],
    0x90744e,
    bicycleChrome,
    48,
  )
  cap(b, 0, start - 0.0005, 0, 0, start + 0.004, 0, 0.025, 0.025, 0x322620, rubberMat, 44)
  for (let t of [0.0064, 0.009, 0.013, 0.019])
    wheelRing(b, 0, start + t, 0, 0.026, 0.00088, 0x3e3527, roadRail, 36, 6)
  flared(
    b,
    0,
    start + 0.166,
    0,
    [
      [0, 0.015],
      [0.01, 0.016],
      [0.02, 0.024],
      [0.03, 0.031],
      [0.045, 0.033],
      [0.054, 0.029],
      [0.062, 0.019],
      [0.066, 0.007],
      [0.068, 0],
    ],
    0x63371c,
    wood,
    32,
  )
  wheelRing(b, 0, start + 0.167, 0, 0.016, 0.00291, 0xaf8d55, bicycleChrome, 24, 5)
  stop()
  let a = Fwd(f, 0.179, 0.008, -0.094)
  bar(a, 0, Y + 0.004, -0.064, 0, Y + 0.004, 0.083, 0.0048, 0xc09c53, wood, 6)
  cap(a, 0, Y + 0.004, 0.083, 0, Y + 0.004, 0.098, 0.0048, 0.0008, 0xe7cc95, wood, 6)
  cap(a, 0, Y + 0.004, 0.096, 0, Y + 0.004, 0.101, 0.00143, 0.0001, deepInk, roadRail, 6)
  cap(a, 0, Y + 0.004, -0.057, 0, Y + 0.004, -0.073, 0.0052, 0.0052, 0xbeb292, bicycleChrome, 12)
  cap(a, 0, Y + 0.004, -0.073, 0, Y + 0.004, -0.08, 0.0051, 0.0051, 0xae644d, rubberMat, 9)
  let h = Fwd(f, -0.309, 0.025, 0.147)
  pressed(h, 0, y + 0.01, 0, 0.109, 0.021, 0.079, 0.006, 0x222720, roadRail)
  pressed(h, 0, y + 0.021, 0, 0.089, 0.004, 0.061, 0.003, 0x712b1e, curtain)
  pressed(h, 0, y + 0.003, -0.097, 0.114, 0.008, 0.079, 0.004, 0x473824, oldEnamel)
  for (let j of [-1, 1])
    bar(h, j * 0.051, y + 0.02, -0.034, j * 0.051, y + 0.006, -0.051, 0.0021, 0x947c4a, bicycleChrome, 6)
}

function counterGrille(f, W, opening) {
  let metalC = 0x454234,
    D = 0.081,
    H = 2.384,
    Z = -0.155
  for (let x of [-1, 1]) {
    bx(f, x * W * 0.5, 1.984, Z, 0.058, 0.844, 0.062, metalC, roadRail)
    cap(f, x * W * 0.5, 2.393, Z, x * W * 0.5, 2.452, Z, 0.042, 0.015, 0x85774f, metal, 11)
    ball(f, x * W * 0.5, 2.446, Z, 0.024, 0xad955d, bicycleChrome)
  }
  for (let h of [1.616, 2.258, 2.371]) bx(f, 0, h, Z, W, h < 2 ? 0.047 : 0.029, 0.049, metalC, roadRail)
  for (let i = -10; i <= 10; i++) {
    let X = (i * W) / 21.3,
      bot = opening && abs(X) < 0.366 ? 1.769 + 0.227 * sqrt(max(0, 1 - (X / 0.357) ** 2)) : 1.621
    bar(f, X, bot, Z, X, 2.26, Z, 0.012, metalC, roadRail, 7)
    if (!(opening && abs(X) < 0.355)) cap(f, X, 1.63, Z, X, 1.701, Z, 0.021, 0.011, 0x8a7e5d, metal, 7)
  }
  if (opening) {
    for (let s of [-1, 1]) bar(f, s * 0.364, 1.614, Z, s * 0.364, 1.789, Z, 0.021, metalC, roadRail, 8)
    scratchLine(33, (u) => f(0.364 * cos(u * PI), 1.784 + 0.219 * sin(u * PI), Z), 0.021, metalC, roadRail, 8)
  }
  for (let j = 0; j < 20; j++) {
    let x = ((j - 9.5) * W) / 20
    let prev
    for (let [k, h] of [
      [-0.5, 1],
      [-0.5, 0],
      [0.31, 0],
      [0.31, 0.724],
      [-0.198, 0.724],
      [-0.198, 0.306],
      [0.075, 0.306],
    ]) {
      let p = f(x + (k * W) / 20, 2.274 + h * 0.084, Z)
      if (prev) rod(prev, p, 0.005, 0x676b52, metal, 1, 5)
      prev = p
    }
  }
}
function counterBank(f, u, v) {
  let g = Fwd(f, u, v)
  const W = 2.411,
    side = 0x704126,
    oak = 0x804522,
    top = 1.587
  bx(g, 0, 1.074, -0.014, W, 1.008, 0.676, 0x5c2d17, wood)
  for (let x of [-2, -1, 0, 1, 2]) {
    let b = Fwd(g, x * 0.47, 0.348)
    bx(b, 0, 1.041, -0.014, 0.404, 0.772, 0.056, 0x8a542f, wood)
    for (let s of [-1, 1]) {
      bx(b, s * 0.193, 1.042, 0.034, 0.025, 0.763, 0.035, 0xa8764b, wood)
      bx(b, 0, 1.042 + s * 0.38, 0.034, 0.407, 0.022, 0.036, 0xa57143, wood)
    }
  }
  for (let [h, w, d, c] of [
    [0.569, 0.102, 0.776, side],
    [0.653, 0.079, 0.769, oak],
    [1.462, 0.069, 0.754, side],
    [1.516, 0.034, 0.829, oak],
    [1.557, 0.06, 0.863, 0x80411e],
  ])
    bx(g, 0, h, 0, W + 0.015, w, d, c, wood)
  for (let i of [0, 1])
    bar(
      g,
      -W * 0.5,
      1.545 + i * 0.037,
      0.423,
      W * 0.5,
      1.545 + i * 0.037,
      0.423,
      0.0079,
      0xbf9c54,
      bicycleChrome,
      8,
    )
  exclude(g, W + 0.014, 0.874)
  counterGrille(g, W, u == 0 || abs(u) < 4)
  if (!u) {
    letterPress(g, 0.018, top, 0.164)
    postDeskLamp(g, -0.423, top, 0.018, 0.331)
    packMails(g, 0.604, top, 0.22, 0.046, 19, true)
    penHolder(g, 0.884, top, 0.048)
    packMails(g, -0.788, top, 0.237, -0.154, 14, true)
    packMails(g, -0.852, top + 0.03, 0.25, 0.055, 7)
    let e = Fwd(g, -0.958, 0.112, 0.126)
    angledCard(e, top, '平信　挂号')
    source(g(0.002, 1.977, 0.301), 0xffead1, 0.239, 1.046, 'shop', V(0, -1, 0))
  } else if (abs(u) < 4) {
    postDeskLamp(g, 0.682, top, 0.023, -0.377)
    tiedParcel(g, -0.776, top, 0.117, 0.456, 0.258, 0.288, 0.053)
    tiedParcel(g, -0.748, top + 0.263, 0.11, 0.26, 0.162, 0.24, 0.119)
    penHolder(g, 0.384, top, 0.058)
    let e = Fwd(g, 0.893, 0.238, -0.079)
    angledCard(e, top, u < 0 ? '邮政汇款' : '包裹交寄')
    packMails(g, -0.254, top, 0.267, 0.121, 14)
  }
}
function angledCard(e, y, s) {
  bx(e, 0, y + 0.093, 0, 0.315, 0.176, 0.019, 0x604124, wood)
  face(e, 0, y + 0.093, 0.012, 0.284, 0.121, textSign(s, '#eae2c3', '#2e4238', 'Swatow Hei', 'plain'))
  bx(e, 0, y + 0.012, -0.037, 0.362, 0.024, 0.135, 0x633e1e, wood)
}
function penHolder(f, x, y, z) {
  lathe(
    f,
    x,
    y,
    z,
    [
      [0, 0],
      [0.051, 0],
      [0.053, 0.01],
      [0.046, 0.103],
      [0.049, 0.109],
      [0.043, 0.108],
      [0.039, 0.012],
      [0, 0.012],
    ],
    mailGreen,
    oldEnamel,
    21,
  )
  for (let i = 0; i < 11; i++) {
    let x1 = 0.034 * sin(i * 2.399),
      z1 = 0.031 * cos(i * 2.399)
    let H = range(0.129, 0.195),
      t = (j) => f(x + x1 * (0.52 + j), y + 0.024 + H * j, z + z1 * (0.41 + j))
    rod(t(0), t(0.944), 0.006, [0xbc6929, 0x27251e, 0x714d20][i % 3], wood, 1, 7)
    rod(t(0.944), t(1), 0.006, 0xb2b19c, bicycleChrome, 1, 7)
  }
}
function wireDesk(g, x, y, z) {
  let b = Fwd(g, x, z, 0.02)
  for (let level of [0, 1]) {
    let Y = y + 0.018 + level * 0.109
    for (let i = -4; i <= 4; i++)
      bar(b, 0.041 * i, Y, -0.123, 0.041 * i, Y, 0.123, 0.0028, poBrown, roadRail, 5)
    for (let i = 0; i < 7; i++)
      bar(b, -0.187, Y, 0.041 * (i - 3), 0.187, Y, 0.041 * (i - 3), 0.0028, poBrown, roadRail, 5)
    for (let s of [-1, 1]) {
      for (let h of [0, 0.029, 0.055])
        bar(b, 0.189 * s, Y + h, -0.124, 0.189 * s, Y + h, 0.122, 0.0036, poBrown, roadRail, 7)
      for (let k of [-1, 1])
        bar(b, 0.189 * s, Y - 0.015, 0.122 * k, 0.189 * s, Y + 0.094, 0.122 * k, 0.0048, poBrown, roadRail, 7)
    }
    packMails(b, -0.012, Y + 0.006, 0.016, 0.082 * sin(level * 11.19), level ? 11 : 23, true)
  }
}
function pigeonHoles(f, x, z, W, H, N, R) {
  let g = Fwd(f, x, z),
    y = 0.555,
    width = W / N,
    h = H / R,
    C = 0x814721
  bx(g, 0, y + H * 0.5, 0, W, H, 0.225, 0x492516, wood)
  for (let j = 0; j <= N; j++)
    bx(g, (j - N * 0.5) * width, y + H * 0.5, 0.256, 0.031, H + 0.041, 0.38, C, wood)
  for (let k = 0; k <= R; k++) {
    bx(g, 0, y + k * h, 0.263, W, 0.027, 0.387, k > 0 ? C : poBrown, wood)
    if (k < R)
      for (let i = 0; i < N; i++) {
        let X = (i - (N - 1) * 0.5) * width,
          d = range(0.097, 0.135),
          Y = y + k * h + 0.013
        if ((k + 4 * i) % 5 === 0) continue
        if (i % 3 && !((i + 3 * k) % 7)) {
          for (let t = 0; t < 6; t++)
            bx(
              g,
              X + (t - 2.5) * 0.046,
              Y + 0.119,
              0.287,
              0.039,
              0.236,
              0.258,
              pick([0x3c6648, 0x443428, 0xab704a, 0xd2bd99]),
              curtain,
            )
        } else if ((k * 3 + i) % 3 === 0)
          tiedParcel(g, X, Y, 0.281, width * 0.776, h * 0.65, 0.284, range(-0.072, 0.087))
        else {
          let count = 2 + ((3 * i + k) % 8)
          for (let t = 0; t < count; t++) {
            let b = Fwd(g, X + range(-0.011, 0.011), 0.322 + range(-0.02, 0.02), range(-0.051, 0.055))
            bx(
              b,
              0,
              Y + t * 0.0145 + 0.007,
              0.014,
              width * 0.834,
              0.014,
              0.217,
              pick([0xc4b394, 0xc2b28e, 0xd1bc90, 0xe3d0bc]),
              postalPaper,
            )
          }
        }
        bx(g, X, Y - 0.012, 0.462, 0.103, 0.024, 0.017, 0xc6b796, metal)
      }
  }
  bx(g, 0, y + H + 0.044, 0.233, W + 0.154, 0.066, 0.517, 0x8d5530, wood)
  exclude(g, W + 0.044, 0.588, 0, 0.168)
}
function postTimepiece(f, u, y, z) {
  let e = Fwd(f, u, z)
  for (let [v, w, R, C, M] of [
    [0, 0.17, 0.479, 0x512b1d, wood],
    [0.163, 0.205, 0.454, 0xb28c57, bicycleChrome],
    [0.202, 0.208, 0.421, 0xffeacf, porcelain],
  ]) {
    cap(e, 0, y, v, 0, y, w, R, R - 0.005, C, M, 55)
  }
  for (let k = 0; k < 60; k++) {
    let a = (k / 60) * tau,
      T = sin(a),
      U = cos(a),
      w = k % 5 ? 0.369 : 0.319
    bar(
      e,
      0.395 * T,
      y + 0.395 * U,
      0.209,
      w * T,
      y + w * U,
      0.209,
      k % 5 ? 0.0046 : 0.013,
      0x4a3121,
      roadRail,
      6,
    )
  }
  for (let [a, w, d, m, c] of [
    [5.283, 0.232, 0.027, 0.224, 0x333028],
    [1.498, 0.346, 0.017, 0.248, 0x231916],
    [3.961, 0.394, 0.008, 0.272, 0x952519],
  ]) {
    let act = a === 3.961 ? mechanize(e(0, y, 0.272), e(0, 0, 1).sub(e(0, 0, 0)), -0.104719755, 0) : () => {}
    bar(e, -0.06 * sin(a), y - 0.06 * cos(a), m, w * sin(a), y + w * cos(a), m, d, c, roadRail)
    act()
  }
  cap(e, 0, y, 0.212, 0, y, 0.291, 0.031, 0.022, 0xe7b46f, bicycleChrome, 19)
}
function postLamp(f, x, y, z, k = 1, indoor = true) {
  let a = Fwd(f, x, z)
  let t = 0x725336
  bar(a, 0, y + 0.1, 0, 0, y + (indoor ? 5.318 : 5.284) - y, 0, 0.015, t, metal)
  for (let i of [0, 0.063, 0.161])
    flared(
      a,
      0,
      y + 0.14 + i,
      0,
      [
        [0, 0.062],
        [0.043, 0.041],
        [0.058, 0.065],
      ],
      0x9b7442,
      metal,
      18,
    )
  ell(a(0, y, 0), 0.194, 0.201, 0.194, 0xffe1b5, pearlMix)
  wheelRing(a, 0, y + 0.115, 0, 0.158, 0.012, 0xa07744, metal, 24, 6)
  cap(a, 0, y + 0.1, 0, 0, y + 0.21, 0, 0.164, 0.032, t, metal, 19)
  cap(a, 0, y - 0.194, 0, 0, y - 0.235, 0, 0.046, 0.021, t, metal, 12)
  if (indoor)
    for (let j = 0; j < 4; j++) {
      let c = Fwd(a, 0, 0, PI * 0.25 + j * PI * 0.5)
      bentRack(
        c,
        [
          [0, y + 0.28, 0],
          [0.162, y + 0.21, 0],
          [0.421, y + 0.147, 0],
          [0.452, y + 0.27, 0],
        ],
        0.017,
        0x8e6833,
        metal,
        16,
        6,
      )
      cap(c, 0.447, y + 0.206, 0, 0.447, y + 0.288, 0, 0.041, 0.095, t, metal, 14)
      ell(c(0.447, y + 0.369, 0), 0.121, 0.135, 0.121, 0xfff0cf, pearlMix)
    }
  source(a(0, y - 0.269, 0), 0xffddaa, k * 13.115, 8.693, indoor ? 'shop' : 'street', V(0, -1, 0))
  if (indoor) source(a(0, y + 0.48, 0), 0xffe1be, 3.444, 3.898, 'shop', V(0, 1, 0))
}
function postHall() {
  let f = office
  bankID(401, 'post-interior')
  for (let s of [-1, 1]) {
    let g = Fwd(f, s * 5.518, -9.271, (-s * PI) / 2)
    for (let [h, H, z, d, C, m] of [
      [1.174, 1.318, 0, 0.09, 0x7f8b6d, greenBrick],
      [0.657, 0.216, 0.067, 0.114, 0x634529, wood],
      [1.891, 0.079, 0.048, 0.14, 0x765335, wood],
      [4.881, 0.094, 0.139, 0.29, poAsh, postStone],
      [5.091, 0.112, 0.234, 0.451, poMould, postStone],
    ])
      bx(g, 0, h, z, 13.164, H, d, C, m)
    for (let j = -1; j <= 1; j++) postWoodWindow(g, j * 4.103, 3.24, 0.088, 1.411, 2.921, 0, true)
    for (let i = 0; i < 4; i++) bx(g, (i - 1.5) * 3.842, 2.954, 0.087, 0.356, 4.93, 0.259, poAsh, postStone)
    for (let i = 0; i < 2; i++) fanCage(g, 2.077 * (i ? 1 : -1), 3.226, 0.256, 0.482)
    for (let j of [0, 1, 2, 3]) {
      let v = -4.486 - 3.647 * j
      bx(f, 0, 5.166, v, 11.035, 0.217, 0.427, poAsh, limeSoffit)
      for (let i of [-1, 1]) bx(f, 0, 5.048, v + i * 0.207, 10.933, 0.041, 0.058, poMould, postStone)
    }
    for (let j of [0, 1]) postLamp(f, s * 2.961, 3.897, -5.006 - 5.809 * j, 1.034)
  }
  postLamp(f, 0, 3.823, -7.953, 1.45)
  bx(f, 0, 2.971, -12.343, 11.393, 4.986, 0.299, poAsh, limeSoffit)
  for (let x of [-3.818, 3.818]) {
    postWoodWindow(f, x, 3.373, -12.178, 1.708, 2.978, 1, true)
    pigeonHoles(f, x, -11.957, 2.899, 1.613, 7, 5)
  }
  postTimepiece(f, 0, 4.308, -12.064)
  pigeonHoles(f, 0, -12.003, 4.066, 2.932, 11, 9)
  bankID(402, 'post-counters')
  for (let x of [-2.412, 0, 2.412]) counterBank(f, x, -7.34)
  for (let s of [-1, 1]) {
    let b = Fwd(f, s * 4.56, -7.34)
    bx(b, 0, 1.111, 0, 1.861, 1.194, 0.394, 0x673e26, wood)
    exclude(b, 1.856, 0.401)
    for (let i of [-1, 0, 1]) {
      bx(b, i * 0.631, 1.123, 0.204, 0.561, 0.921, 0.054, 0x8c5735, wood)
      bx(b, i * 0.631, 1.123, 0.232, 0.483, 0.84, 0.024, 0x72411d, wood)
    }
    bx(b, 0, 1.733, 0, 1.861, 0.079, 0.466, 0x8f592e, wood)
    for (let j = 0; j < 3; j++)
      tiedParcel(b, -0.61 + j * 0.55, 1.774, -0.034, 0.47, 0.139 + j * 0.071, 0.291, 0.022 + j * 0.037)
    let e = Fwd(f, s * 4.455, -5.372, -PI * 0.5 * s)
    for (let i of [-1, 1])
      for (let k of [-1, 1]) bx(e, i * 0.714, 1.011, 0.314 * k, 0.081, 0.981, 0.081, 0x693e26, wood)
    bx(e, 0, 1.431, 0, 1.661, 0.133, 0.782, 0x774421, wood)
    exclude(e, 1.727, 0.814)
    bx(e, 0, 1.549, -0.373, 1.658, 0.133, 0.061, 0x6a3c21, wood)
    wireDesk(e, -0.562, 1.502, 0.031)
    penHolder(e, -0.188, 1.502, -0.191)
    packMails(e, 0.208, 1.502, 0.037, -0.013, 4, true)
    postDeskLamp(e, 0.671, 1.499, -0.197, -0.421)
  }
  bankID(403, 'post-emblems')
  for (let i of [-1, 0, 1]) {
    let X = i * 2.413,
      letter = ['邮政汇款', '信函收寄', '包裹交寄'][i + 1]
    board(f, X, 3.014, -7.458, 1.246, 0.316, letter, '#22513d', '#f0dbad', 'Swatow Hei', 'plain')
    for (let s of [-1, 1])
      bar(f, X + s * 0.487, 3.167, -7.458, X + s * 0.487, 5.29, -7.458, 0.006, 0x584f36, metal, 5)
    if (i !== 0) {
      let e = Fwd(f, X, -9.947, i * 0.05)
      bx(e, 0, 1.391, 0, 1.714, 0.119, 0.773, poBrown, wood)
      for (let s of [-1, 1]) bx(e, s * 0.681, 0.956, 0, 0.256, 0.836, 0.641, 0x764528, wood)
      postDeskLamp(e, 0.565, 1.452, -0.122, -0.43)
      wireDesk(e, -0.481, 1.452, -0.008)
      packMails(e, -0.028, 1.452, 0.068, -0.175, 11)
    }
  }
}

export function furnishPostOffice() {
  postHall()
}

export { fileOnTable, homeCard, mailDate, postLamp, postalPaper, printPlate }
