import { bentRack } from '../vehicles/bicycles.js'
import { wood } from '../../materials/arcade.js'
import {
  Fwd,
  PI,
  V,
  ball,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  face,
  geometrySeed,
  getMaterial,
  mechanize,
  metal,
  obstacles,
  phase,
  r,
  section,
  sin,
  solidAreas,
  source,
  surface,
  tau,
} from '../core/geometry.js'
import { bulb, cork, curtain, glassBlue, lit, rubberMat, textSign } from '../core/signs.js'
import { printPlate } from '../post/counter.js'
import { pressed } from '../shops/barber.js'
import { bowl, lathe, oldEnamel, stool, tinpot, wheelRing } from '../props/utensils.js'
import { bicycleChrome } from '../core/lettering.js'
import { fans, milkPaint } from '../props/appliances.js'
import { homeFrame, newLinen, servingTea } from './family-table.js'
import { scratchLine } from '../vehicles/microvan.js'
import { teaGranite } from '../shops/piaoxiang.js'
import { oldLime } from '../architecture/relief.js'
import { mountainTiles } from '../props/screen.js'
import { pottedFern } from '../architecture/verandahs.js'

// Dinner table is already in the film. For the walkable cut, finish the sides
// and the reverse angle: a tenement living room, with a timber door, a tube set
// and a suite of hand-bent cane chairs. Everything here is above the arcade.
const floorHome = 4.657
function rattan(g, w = 0.83, sag = 0.027) {
  const base = floorHome,
    W = w * 0.5,
    peel = 0x916035,
    honey = 0xb38351,
    cane = 0xa56b3c
  const curved = (pts, r, C = cane, n = 9) =>
    bentRack(
      g,
      pts.map(([x, y, z]) => [x, base + y, z]),
      r,
      C,
      wood,
      n,
      7,
    )
  for (let i of [-1, 1]) {
    let x = i * (W - 0.045)
    curved(
      [
        [x, 0.018, 0.323],
        [x, 0.362, 0.274],
        [x, 0.415, 0.101],
        [x, 0.404, -0.186],
        [x, 0.122, -0.297],
        [x, 0.018, -0.333],
      ],
      0.0227,
      peel,
      16,
    )
    curved(
      [
        [x, 0.031, -0.337],
        [x, 0.318, -0.279],
        [x, 0.664, -0.305],
        [x, 0.841, -0.363],
        [x, 0.978, -0.391],
      ],
      0.024,
      peel,
      18,
    )
    curved(
      [
        [x, 0.354, 0.28],
        [x, 0.586, 0.209],
        [x, 0.612, -0.16],
        [x, 0.645, -0.319],
        [x, 0.854, -0.36],
      ],
      0.031,
      honey,
      17,
    )
    for (let j = 0; j < 5; j++)
      curved(
        [
          [x, 0.368, 0.192 - 0.083 * j],
          [x, 0.472, 0.063 - 0.04 * j],
          [x, 0.603, -0.161 + 0.077 * j],
        ],
        0.0086,
        peel,
        9,
      )
    for (let h of [0.105, 0.126, 0.142, 0.162, 0.181, 0.198])
      cap(
        g,
        x,
        base + h,
        0.314 - h * 0.148,
        x,
        base + h + 0.01,
        0.312 - h * 0.148,
        0.024,
        0.024,
        0xc29763,
        cork,
        11,
      )
    bar(g, -W + 0.027, base + 0.383, i * 0.263, W - 0.027, base + 0.383, i * 0.263, 0.024, peel, wood, 12)
    bar(g, -W + 0.028, base + 0.164, i * 0.298, W - 0.028, base + 0.164, i * 0.298, 0.0158, peel, wood, 10)
  }
  let K = Math.floor(w / 0.025),
    range = W - 0.059
  // Individually bowed seat slats and splines, rather than a printed seat.
  for (let i = 0; i <= K; i++) {
    let x = ((2 * i) / K - 1) * range
    let y = 0.406 - sag * (1 - (x / W) ** 2)
    curved(
      [
        [x, 0.402, -0.273],
        [x, y, -0.11],
        [x, y, 0.138],
        [x, 0.402, 0.23],
        [x, 0.391, 0.284],
      ],
      0.0115,
      i % 7 ? cane : honey,
      8,
    )
    curved(
      [
        [x, 0.412, -0.241],
        [x, 0.551, -0.252],
        [x, 0.799, -0.316],
        [x, 0.94 + 0.081 * (1 - (x / W) ** 2), -0.389],
      ],
      0.0088,
      i % 3 ? cane : peel,
      9,
    )
  }
  for (let k = 0; k < 2; k++)
    curved(
      [
        [-W + 0.037, 0.931 + 0.04 * k, -0.394],
        [-W * 0.52, 0.983 + 0.04 * k, -0.393],
        [0, 1.008 + 0.041 * k, -0.396],
        [W * 0.52, 0.983 + 0.04 * k, -0.393],
        [W - 0.037, 0.931 + 0.04 * k, -0.394],
      ],
      0.021,
      k === 1 ? peel : honey,
      17,
    )
  for (let j = 0; j <= 4; j++) {
    let y = 0.517 + j * 0.079,
      z = -0.254 - j * 0.021
    bar(g, -W + 0.045, base + y, z, W - 0.045, base + y, z, 0.0094, peel, cork)
  }
  contact(g(0, base + 0.003, 0), w + 0.284, 1.05, g.a, 0.59)
}
function septemberTwelve(g, x, h, z) {
  let f = Fwd(g, x, z),
    rc = 0xa13a25
  let calendar = printPlate(896, 1024, (c, W, H, rect, line, circle, txt) => {
    rect(0, 0, W, H, '#ecdbb7')
    rect(0, 0, W, 149, '#922b1d')
    const red = '#a12a18',
      nor = '#3a2b23',
      gold = '#ffe4a5'
    txt('汕 头 日 历', 448, 81, 82, gold, 'Swatow Song', 'bold')
    txt('二〇〇〇年    九月', 448, 235, 64, nor, 'Swatow Song')
    rect(36, 305, 822, 3, red)
    txt('12', 453, 543, 462, red, 'Swatow Roman', 'bold')
    txt('星期二', 444, 812, 54, nor, 'Swatow Hei')
    rect(55, 863, 784, 117, red)
    txt('八月十五    中秋', 450, 924, 64, gold, 'Swatow Song')
    for (let j = 0; j < 28; j++) rect(38 + j * 30, 282, 16, 7, red)
  })
  bx(f, 0, h, 0, 0.409, 0.541, 0.024, 0x744327, wood)
  bx(f, 0, h - 0.021, 0.018, 0.367, 0.448, 0.029, 0xf0d6a2, cork)
  face(f, 0, h - 0.019, 0.033, 0.371, 0.449, calendar)
  bx(f, 0, h + 0.236, 0.022, 0.426, 0.031, 0.039, 0xb38150, metal)
  for (let s of [-1, 1]) {
    bar(f, s * 0.128, h + 0.248, 0.013, 0, h + 0.335, 0, 0.0031, 0x743e20, cork)
    cap(f, s * 0.146, h + 0.237, 0.044, s * 0.146, h + 0.237, 0.052, 0.006, 0.006, 0xb3b095, metal, 10)
  }
  cap(f, 0, h + 0.334, -0.027, 0, h + 0.334, 0.026, 0.007, 0.006, 0xa99681, metal)
}
function oldCabinet(g, w, h, d) {
  let c = 0x784426,
    y = floorHome
  for (let t of [-1, 1])
    for (let i of [-1, 1])
      cap(
        g,
        t * (w * 0.5 - 0.087),
        y,
        d * i * 0.387,
        t * (w * 0.5 - 0.086),
        y + 0.161,
        d * i * 0.354,
        0.024,
        0.03,
        0x57351f,
        wood,
      )
  bx(g, 0, y + 0.072 + (h - 0.19) * 0.5, 0, w - 0.056, h - 0.129, d, c, wood)
  for (let j of [0.119, h - 0.03]) pressed(g, 0, y + j, 0, w, 0.053, d + 0.046, 0.011, 0x65381e, wood, 3)
  for (let i of [-1, 1]) {
    let x = i * w * 0.244
    bx(g, x, y + 0.038 + h * 0.506, d * 0.5 + 0.009, w * 0.464, h - 0.21, 0.02, 0x9e5e36, wood)
    bx(g, x, y + 0.038 + h * 0.506, d * 0.5 + 0.029, w * 0.418, h - 0.277, 0.017, 0x74442d, wood)
    for (let u of [-1, 1])
      bx(g, x + u * w * 0.209, y + 0.04 + h * 0.5, d * 0.5 + 0.042, 0.021, h - 0.239, 0.016, 0x965a33, wood)
    bx(g, x, y + h * 0.742, d * 0.5 + 0.053, w * 0.463, 0.013, 0.014, 0x633722, wood)
    for (let r of [h * 0.76 - 0.028, h * 0.704 - 0.036]) {
      cap(
        g,
        i * 0.074,
        y + r,
        d * 0.5 + 0.042,
        i * 0.074,
        y + r,
        d * 0.5 + 0.063,
        0.009,
        0.009,
        0x967442,
        metal,
      )
    }
    bar(
      g,
      i * 0.074,
      y + h * 0.76 - 0.028,
      d * 0.5 + 0.065,
      i * 0.074,
      y + h * 0.704 - 0.036,
      d * 0.5 + 0.065,
      0.0075,
      0xaf9056,
      metal,
    )
  }
  contact(g(0, y + 0.005, 0), w + 0.344, d + 0.146, g.a, 0.61)
}
function tubeSet(g) {
  let dark = 0x342f2b,
    ch = 0x5a5652,
    edge = 0x8b8882,
    Y = floorHome + 0.697
  oldCabinet(g, 1.914, 0.697, 0.619)
  // A 21 inch 4:3 tube, a tapered shell, and a real curved faceplate.
  let h = Fwd(g, -0.143, 0.013, -0.024)
  pressed(h, 0, Y + 0.257, -0.098, 0.574, 0.416, 0.342, 0.051, dark, rubberMat, 5)
  pressed(h, 0, Y + 0.255, 0.126, 0.707, 0.469, 0.162, 0.029, ch, oldEnamel, 4)
  pressed(h, 0, Y + 0.266, 0.209, 0.538, 0.416, 0.027, 0.026, dark, metal, 4)
  for (let s of [-1, 1]) {
    for (let j = 0; j < 34; j++)
      bx(h, s * 0.308, Y + 0.095 + 0.00943 * j, 0.211, 0.053, 0.003, 0.006, 0x171515, rubberMat)
    for (let j = 0; j < 12; j++)
      bx(h, s * 0.29, Y + 0.33, -0.186 + 0.021 * j, 0.006, 0.054, 0.009, 0x181819, rubberMat)
    bx(h, s * 0.236, Y + 0.013, 0.066, 0.175, 0.029, 0.216, dark, rubberMat)
    bar(h, s * 0.077, Y + 0.457, -0.07, s * 0.267, Y + 0.851, -0.167, 0.0035, edge, bicycleChrome)
    ball(h, s * 0.267, Y + 0.851, -0.167, 0.0063, 0x50483e, rubberMat)
  }
  let crt = getMaterial('home-crt')
  surface(
    28,
    28,
    (u, v) => {
      let x = 2 * u - 1,
        y = 2 * v - 1
      return h(
        0.254 * x * (1 - 0.042 * y ** 6),
        Y + 0.264 + 0.188 * y * (1 - 0.048 * x ** 6),
        0.245 - 0.014 * (x * x + y * y),
      )
    },
    crt,
    0x78858a,
  )
  for (let i = 0; i < 6; i++)
    bx(h, 0.142 + i * 0.021, Y + 0.042, 0.212, 0.015, 0.009, 0.012, 0xa39c87, milkPaint, true)
  cap(h, -0.222, Y + 0.041, 0.213, -0.222, Y + 0.041, 0.219, 0.0034, 0.0034, 0xe73c28, lit, 7)
  bx(h, 0.008, Y + 0.037, 0.213, 0.056, 0.008, 0.004, 0xab9677, metal)
  // Cassette deck, an askew tape and an infrared remote.
  let k = Fwd(g, 0.489, 0.039)
  bx(k, 0, Y + 0.061, 0, 0.414, 0.129, 0.321, 0x222021, rubberMat, true)
  bx(k, -0.055, Y + 0.074, 0.165, 0.245, 0.048, 0.009, 0x141514, metal)
  for (let j = 0; j < 6; j++) bx(k, 0.07 + j * 0.019, Y + 0.028, 0.167, 0.014, 0.012, 0.012, edge, metal)
  bx(k, 0.138, Y + 0.083, 0.167, 0.071, 0.034, 0.006, 0x395652, glassBlue)
  let tape = Fwd(k, -0.016, 0.013, 0.197)
  for (let i = 0; i < 2; i++) {
    let b = Fwd(tape, -0.018 * i, 0.011 * i, 0.17 * i)
    bx(b, 0, Y + 0.145 + 0.027 * i, 0, 0.182, 0.027, 0.117, 0x322e2a, rubberMat, true)
    bx(b, 0, Y + 0.159 + 0.027 * i, 0, 0.098, 0.002, 0.047, i ? 0xcbab78 : 0xbba57f, cork)
  }
  let r = Fwd(g, -0.708, 0.117, 0.173)
  bx(r, 0, Y + 0.011, 0, 0.048, 0.021, 0.183, dark, rubberMat, true)
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 8; j++)
      bx(
        r,
        0.013 * i,
        Y + 0.023,
        -0.066 + 0.017 * j,
        0.009,
        0.005,
        0.008,
        j === 0 ? 0x90291c : edge,
        oldEnamel,
        true,
      )
}

function everydayObjects(room, right, left, rear, back) {
  let f = room,
    F = floorHome,
    C = 0x874d2c,
    rim = 0x4d3122,
    bronze = 0xb18143
  // Dial and pendulum. The time is just after dinner, at quarter past seven.
  let w = Fwd(rear, 0.146, 0.096),
    Y = F + 2.021
  bx(w, 0, Y - 0.134, 0, 0.418, 0.826, 0.124, rim, wood, true)
  bx(w, 0, Y - 0.133, 0.072, 0.385, 0.791, 0.036, C, wood, true)
  bx(w, 0, Y - 0.303, 0.093, 0.279, 0.312, 0.032, 0x382821, rubberMat)
  for (let s of [-1, 1]) {
    bx(w, 0, Y - 0.14 + s * 0.398, 0.012, 0.448, 0.062, 0.183, C, wood, true)
    cap(w, s * 0.17, Y - 0.491, 0.111, s * 0.17, Y + 0.116, 0.111, 0.019, 0.017, bronze, metal)
  }
  function reel(r, d, c, m, j = 36) {
    cap(w, 0, Y, d - 0.021, 0, Y, d, r, r, c, m, j)
  }
  reel(0.229, 0.133, rim, wood)
  reel(0.211, 0.153, bronze, metal)
  reel(0.192, 0.161, 0xe3daba, cork)
  for (let k = 0; k < 60; k++) {
    let t = (tau * k) / 60,
      a = k % 5 === 0,
      r = a ? 0.15 : 0.162
    bar(
      w,
      r * sin(t),
      Y + r * cos(t),
      0.165,
      0.174 * sin(t),
      Y + 0.174 * cos(t),
      0.165,
      a ? 0.0052 : 0.0017,
      0x251d18,
      rubberMat,
      6,
    )
  }
  for (let [a, r, s, c] of [
    [0.599, 0.11, 0.008, 0x1d1e1c],
    [0.25, 0.149, 0.0048, 0x1b201c],
    [0.17, 0.16, 0.0019, 0x943223],
  ]) {
    let h = a === 0.17 ? 0.181 : a === 0.25 ? 0.176 : 0.171
    let done = a === 0.17 ? mechanize(w(0, Y, h), w(0, 0, 1).sub(w(0, 0, 0)), -tau / 60) : () => {}
    bar(
      w,
      -0.023 * sin(a * tau),
      Y - 0.023 * cos(a * tau),
      h,
      r * sin(a * tau),
      Y + r * cos(a * tau),
      h,
      s,
      c,
      metal,
      7,
    )
    done()
  }
  cap(w, 0, Y, 0.171, 0, Y, 0.185, 0.014, 0.008, bronze, metal, 14)
  let swing = mechanize(w(0, Y - 0.134, 0.116), w(0, 0, 1).sub(w(0, 0, 0)), 0.218, 12)
  bar(w, 0, Y - 0.134, 0.116, 0, Y - 0.383, 0.116, 0.008, bronze, metal, 6)
  cap(w, 0, Y - 0.356, 0.109, 0, Y - 0.356, 0.137, 0.063, 0.057, bronze, metal, 21)
  swing()
  // Wrapped enamel thermos, a lacquer tea tin, old keys and the working switch.
  let e = Fwd(back, 0.043, 0.066, -0.171),
    b = F + 0.892
  lathe(
    e,
    0,
    b,
    0,
    [
      [0.012, 0],
      [0.089, 0.009],
      [0.095, 0.042],
      [0.092, 0.35],
      [0.074, 0.392],
      [0.049, 0.407],
      [0.048, 0.428],
      [0.013, 0.431],
    ],
    0x874033,
    oldEnamel,
    29,
  )
  for (let y of [0.02, 0.064, 0.332, 0.38])
    wheelRing(e, 0, b + y, 0, y > 0.35 ? 0.081 : 0.093, 0.0043, 0xc5ae6e, metal, 33, 6)
  cap(e, 0, b + 0.421, 0, 0, b + 0.448, 0, 0.045, 0.038, 0xba9362, cork, 18)
  bentRack(
    e,
    [
      [0.069, b + 0.327, 0],
      [0.141, b + 0.321, 0],
      [0.143, b + 0.17, 0],
      [0.082, b + 0.143, 0],
    ],
    0.012,
    0x321f13,
    rubberMat,
    15,
    8,
  )
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 6; j++) {
      let t = (tau * j) / 6
      ell(
        e(-0.019 + 0.014 * k + 0.016 * sin(t), b + 0.147 + 0.043 * k + 0.016 * cos(t), 0.088),
        0.0096,
        0.0099,
        0.0063,
        k == 1 ? 0xd08c6d : 0xe8c597,
        oldEnamel,
      )
    }
  for (let j = 0; j < 2; j++) {
    let x = -0.143 - 0.112 * j
    cap(back, x, b, 0.093, x, b + 0.134, 0.093, 0.046, 0.046, j ? 0x465d45 : 0x973726, oldEnamel, 14)
    cap(back, x, b + 0.132, 0.093, x, b + 0.148, 0.093, 0.048, 0.048, 0x9f793d, metal, 14)
    wheelRing(back, x, b + 0.034, 0.093, 0.045, 0.0018, 0xc5a867, metal)
  }
  let k = Fwd(right, 0.931, 0.034)
  bx(k, 0, F + 1.34, 0, 0.127, 0.174, 0.037, 0xe1d6b9, milkPaint, true)
  bx(k, 0, F + 1.38, 0.021, 0.072, 0.044, 0.017, 0xb6ab99, milkPaint, true)
  for (let u of [-1, 1]) bx(k, 0.012 * u, F + 1.309, 0.019, 0.006, 0.015, 0.006, 0x2b241e, rubberMat)
  bar(k, 0, F + 0.153, 0, 0, F + 1.34, 0, 0.011, 0x7f715f, cork)
  bentRack(
    k,
    [
      [0, F + 0.153, 0.014],
      [0, F + 0.004, 0.049],
      [-0.042, F + 0.009, 0.287],
      [-0.546, F + 0.003, 0.484],
      [-0.527, F + 0.191, 0.436],
    ],
    0.0057,
    0x251c19,
    rubberMat,
    21,
    6,
  )
  // A washed and folded tea cloth hangs over the arm of the smaller chair.
  let arm = Fwd(f, -1.493, -6.563, 0.368)
  let pt = (u, v) =>
    arm(
      0.362 + 0.074 * sin(v * PI) + 0.014 * cos(u * 32),
      F + 0.621 - 0.204 * Math.pow(v, 1.32) + 0.008 * sin(21 * u),
      0.201 - 0.283 * u + 0.016 * sin(11 * v),
    )
  surface(23, 16, pt, newLinen, 0xa3b2a9)
  for (let j of [0.03, 0.051, 0.087, 0.937, 0.97])
    scratchLine(19, (t) => pt(j, t).add(V(0.003, 0.001, 0)), 0.0022, 0x465851, curtain, 5)
  // Two paper decorations flank the entrance. They are affixed to this door only.
  let strips = [
    ['月满人团圆', 0.476],
    ['家和万事兴', 2.03],
  ]
  for (let [label, x] of strips)
    face(rear, x, F + 1.292, 0.096, 0.136, 1.013, textSign(label, '#8b2b1d', '#d2a56e', 'Swatow Kai', 'ink', true))
}

function finishRoom() {
  let old = [phase, section, geometrySeed.seed],
    N = obstacles.length,
    M = solidAreas.length,
    seed0 = geometrySeed.seed
  geometrySeed.seed = 587171
  bankID(403, 'inside-flat')
  const f = homeFrame,
    F = floorHome,
    C = 0xbfaf89,
    H = 0x684127
  let rear = Fwd(f, 0, -8.647),
    right = Fwd(f, 2.592, -4.359, -PI / 2),
    left = Fwd(f, -2.592, -4.359, PI / 2)
  let chalk = getMaterial('flat-chalk')
  for (let [wall, width] of [
    [rear, 5.214],
    [right, 8.091],
    [left, 8.091],
  ]) {
    // A lower band of oil paint with a slightly proud wooden moulding.
    bx(wall, 0, F + 0.568, 0, width, 1.124, 0.023, 0x95b3a9, chalk)
    bx(wall, 0, F + 2.254, 0, width, 2.236, 0.012, 0xeee3cd, chalk)
    bx(wall, 0, F + 0.073, 0.023, width, 0.147, 0.041, 0x5d614a, teaGranite)
    for (let y of [1.132, 1.164]) bx(wall, 0, F + y, 0.032, width, 0.021, 0.034, 0x785a39, wood)
    bx(wall, 0, F + 3.286, 0.039, width, 0.079, 0.085, C, oldLime)
  }
  let door = Fwd(rear, 1.247, 0.074)
  bx(door, 0, F + 1.155, 0, 1.167, 2.306, 0.11, 0x633c24, wood)
  for (let s of [-1, 1]) {
    bx(door, 0.539 * s, F + 1.155, 0.043, 0.096, 2.34, 0.085, 0x764626, wood)
    for (let y of [0.419, 1.047, 1.736]) {
      bx(door, s * 0.222, F + y, 0.067, 0.392, 0.507, 0.045, 0x96532b, wood)
      bx(door, s * 0.222, F + y, 0.097, 0.325, 0.433, 0.015, 0x83512d, wood)
    }
  }
  for (let y of [0.092, 0.736, 1.375, 2.092, 2.318])
    bx(door, 0, F + y, 0.084, 1.076, 0.061, 0.046, 0x68442c, wood)
  for (let j of [0, 1, 2, 3, 4])
    bx(door, 0, F + 2.122 + j * 0.032, 0.062, 0.912, 0.018, 0.068, 0x402d23, wood)
  bx(door, -0.376, F + 1, 0.119, 0.066, 0.17, 0.022, 0xa88b60, metal, true)
  ball(door, -0.376, F + 1.016, 0.159, 0.036, 0xc39752, metal)
  bx(door, -0.791, F + 1.446, 0.006, 0.103, 0.157, 0.028, 0xe6d9b2, milkPaint, true)
  for (let s of [-1, 1])
    bx(door, -0.791, F + 1.446 + s * 0.032, 0.026, 0.053, 0.044, 0.017, 0xb8a581, milkPaint, true)
  septemberTwelve(right, 1.893, F + 1.625, 0.062)
  // A hanging landscape and glazed hardwood frame.
  bx(left, -0.409, F + 1.899, 0.068, 1.592, 0.871, 0.057, 0x523423, wood)
  bx(left, -0.409, F + 1.899, 0.104, 1.534, 0.817, 0.027, 0xebdab2, cork)
  face(left, -0.409, F + 1.899, 0.124, 1.41, 0.708, mountainTiles())
  for (let j = 0; j < 2; j++)
    bar(left, -0.41, F + 2.505, 0, -0.41 + 0.58 * (2 * j - 1), F + 2.317, 0.068, 0.0033, H, cork, 6)
  fans(right, -1.479, F + 2.438, 0.077, 0.259, 1)
  bar(right, -1.526, F + 2.548, 0.031, -1.526, F + 3.255, 0.031, 0.009, 0x56473c, rubberMat)
  bar(right, -1.526, F + 3.252, 0.032, -4.03, F + 3.252, 0.032, 0.008, 0x56473c, rubberMat)
  tubeSet(Fwd(right, 0.157, 0.382, 0.019))
  rattan(Fwd(left, -0.429, 0.548, -0.007), 1.917)
  rattan(Fwd(f, -1.493, -6.563, 0.368), 0.84)
  rattan(Fwd(f, -1.635, -2.862, 2.517), 0.843)
  let table = Fwd(f, -0.871, -4.731, PI / 2 - 0.042)
  const top = F + 0.539
  pressed(table, 0, top - 0.033, 0, 1.316, 0.066, 0.625, 0.027, H, wood, 4)
  for (let a of [-1, 1])
    for (let b of [-1, 1]) {
      cap(table, 0.575 * a, F, 0.265 * b, 0.537 * a, top - 0.061, 0.23 * b, 0.022, 0.025, H, wood, 9)
    }
  bx(table, 0, F + 0.147, 0, 1.186, 0.043, 0.497, 0x835232, wood)
  servingTea(table, -0.217, top + 0.003, 0.002, 0.497)
  let pages = Fwd(table, 0.332, 0.089, 0.228)
  for (let j = 0; j < 5; j++) {
    let u = Fwd(pages, -j * 0.004, 0.013 * j, -j * 0.042)
    bx(u, 0, top + 0.004 + 0.0061 * j, 0, 0.188, 0.006, 0.212, j === 4 ? 0xaa4031 : 0xcab78d, cork)
    bx(u, 0, top + 0.0074 + 0.0061 * j, 0, 0.164, 0.001, 0.187, j === 4 ? 0xdaa764 : 0xe4d6b3, cork)
  }
  let back = Fwd(rear, -0.834, 0.281)
  oldCabinet(back, 2.042, 0.891, 0.441)
  let elev = F + 0.892
  for (let i = 0; i < 6; i++) {
    let x = 0.109 * i - 0.778
    bx(
      back,
      x,
      elev + 0.213,
      0,
      0.094,
      0.421 + r() * 0.02,
      0.217,
      [0x584637, 0x675b44, 0x713225, 0x33514d, 0x734338, 0x344348][i],
      cork,
    )
    for (let y of [0.057, 0.33, 0.353]) bx(back, x, elev + y, 0.11, 0.087, 0.006, 0.004, 0xd3b67b, metal)
  }
  tinpot(back, 0.414, elev, 0.021, 0.861)
  for (let i = 0; i < 4; i++) bowl(back, 0.741, elev + 0.017 * i, 0.081, 0.078, 0xffffe0, false, false)
  let piece = Fwd(rear, -0.794, 0.109)
  bx(piece, 0, F + 1.851, 0, 1.368, 0.498, 0.036, H, wood)
  face(
    piece,
    0,
    F + 1.851,
    0.021,
    1.314,
    0.448,
    textSign('花好月圆', '#652315', '#fbdca4', 'Swatow Brush', 'gold'),
  )
  // Offset chairs leave a path down the side and a seat empty at the table.
  stool(f, -0.665, -1.27, 0.94, F)
  stool(f, 1.584, -0.876, 0.057, F)
  let chair = Fwd(f, -0.093, -1.864, 0.19)
  stool(chair, 0, 0, 0.03, F)
  pottedFern(f, 2.041, F + 0.004, -6.942, 1, 1.364)
  bulb(f, -0.374, 7.327, -5.102, 1.24, 0xffe6ba, 4.973, 6.931, 0.663)
  source(f(-1.046, 6.654, -6.824), 0xffbd7e, 1.816, 4.412, 'shop', V(0.321, -0.741, 0.219))
  everydayObjects(f, right, left, rear, back)
  source(f(1.374, 6.886, -3.986), 0xffe7bf, 1.493, 4.846, 'shop', V(0.419, -0.781, 0.341))
  source(f(-1.477, 6.121, -3.315), 0xe5e7d6, 0.689, 3.846, 'shop', V(-0.419, -0.781, -0.341))
  // Ground-level exclusions must not be emitted for furniture on the next floor.
  obstacles.length = N
  solidAreas.length = M
  geometrySeed.seed = seed0
  bankID(old[0], old[1])
}

export function furnishFlat() {
  finishRoom()
}
