import { asUnit } from '../core/units.js'
import { printPlate } from '../core/printing.js'
import { moonPastry, crumbs } from '../food/moon-pastry.js'
import { fishLantern, newLinen } from '../props/goldfish.js'
import {
  Fwd,
  PI,
  V,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  frame,
  geometrySeed,
  getMaterial,
  grain,
  max,
  mechanize,
  phase,
  pick,
  pow,
  range,
  section,
  sin,
  source,
  sqrt,
  steam,
  surface,
  tau,
} from '../core/geometry.js'
import { bulb, claybowl, cork, curtain, roadRail } from '../core/signs.js'
import { pearlMix, splineTube, windowDark } from '../core/lettering.js'
import { bowl, lathe, wheelRing } from '../props/utensils.js'
import { agedWall, wood } from '../../materials/arcade.js'
import { kernel, ricePlate } from '../food/zongzi.js'
import { veg } from '../food/fruit-cart.js'
import { fileOnTable, homeCard, mailDate, postalPaper } from '../post/counter.js'
import { veranda } from '../architecture/verandahs.js'
import { teaGranite } from '../shops/piaoxiang.js'
import { ceramicSpoon } from '../props/tableware.js'
import { floorMesh, tileOld } from '../architecture/paving.js'
import { oldLime } from '../architecture/window-frame.js'
import { pottedFern } from '../architecture/window-dressing.js'
import { beanpaste } from '../../materials/food.js'
import { clothing, oldEnamel, porcelain } from '../../materials/tableware.js'
import { pressed } from '../core/rounded.js'
import { bentRack, scratchLine } from '../core/metalwork.js'

// A particular upper-floor home for the ending of the film. The private
// interior is fictional. Its opening and the distant pavilion really face one another.
const citronSkin = getMaterial('citrus-peel'),
  taroSkin = getMaterial('taro-skin'),
  steamTea = getMaterial('tea-wash')
const homeFrame = frame(23.5, -2.25, -1.750649826587375)
const tabletop = 5.442
const teaBoard = getMaterial('old-tea-board')

function moonFruit(b, x, y, z, R, king = false) {
  const g = Fwd(b, x, z, range(-1, 1)),
    H = king ? R * 2.253 : 1.717 * R,
    s = king ? 1 : 0.2
  const p = (t, u, d = 0) => {
    let a = t * tau,
      v = PI * u,
      T = cos(v),
      k = sin(v),
      D =
        R *
          k *
          (1 -
            s * 0.241 * T +
            0.011 * cos(a * 8) +
            0.019 * cos(5 * a + T) +
            0.0045 * cos(17 * a + 2.36 * T) +
            0.0031 * sin(32 * a + 11 * v)) +
        d
    return g(
      D * cos(a),
      y + (0.5 + 0.494 * T) * H + 0.03 * R * k * cos(6 * a) - 0.076 * R * pow(T, 12),
      D * sin(a),
    )
  }
  surface(
    king ? 93 : 34,
    king ? 61 : 29,
    p,
    citronSkin,
    king ? 0xadad4e : pick([0xda721c, 0xe47a21, 0xe7941b]),
  )
  let h = y + H - 0.069 * R
  bar(g, 0, h - 0.009, 0, -0.004, h + 0.017, 0.005, 0.006, 0x63501f, wood, 6)
  for (let k = 0; k < 5; k++) {
    let a = 1.257 * k
    kernel(g(0.009 * cos(a), h - 0.0027, 0.009 * sin(a)), 0.01, 0.002, 0.0049, 0x636025, veg, g.a - a, 0.17)
  }
  if (king) {
    for (let t of [-1, 1])
      surface(
        12,
        5,
        (u, v) =>
          g(
            t * 0.078 * u - 0.017 * v * sin(u * PI),
            h + 0.006 + 0.021 * sin(PI * u) - 0.021 * u + 0.011 * sin(v * PI),
            -0.071 * u * t + 0.043 * (v - 0.5) * sin(PI * u),
          ),
        veg,
        0x4a6e2e,
      )
  }
}
function littleTaro(b, x, y, z, a, size = 1) {
  let g = Fwd(b, x, z, a)
  const p = (t, v, e = 0) => {
    let A = t * tau,
      k = sin(PI * v),
      R =
        0.033 *
          pow(max(0, k), 0.68) *
          (1 + 0.252 * cos(v * PI) + 0.027 * sin(8 * A + v * 8) + 0.039 * sin(v * 77 + A)) +
        e
    return g(size * (v - 0.5) * 0.11, y + size * (R * cos(A) + 0.0096 * v), R * sin(A) * size)
  }
  surface(31, 31, (u, v) => p(u, v), taroSkin, 0x886443)
  for (let j = 0; j < 14; j++) {
    let v = 0.086 + 0.064 * j
    scratchLine(
      18,
      (u) => p(u, v + 0.018 * cos(u * tau * 2 + v * 7), 0.00088),
      0.00074 * size,
      j % 4 ? 0xb39064 : 0x654329,
      cork,
      4,
      true,
    )
  }
  for (let j = 0; j < 23; j++) {
    let u = j * 0.618,
      v = range(0.114, 0.92)
    scratchLine(
      6,
      (t) => p(u + 0.026 * t, v - 0.072 * t, 0.006 * t + 0.0014 * sin(t * 9)),
      0.00033 * size,
      0xbe915c,
      cork,
      3,
    )
  }
}
function pagesOfCake(g, x, y, z, a) {
  let b = Fwd(g, x, z, a)
  // Many thin sheets fan out from a small red paper sleeve.
  for (let k = 0; k < 37; k++) {
    let t = k / 36,
      h = y + 0.0004 + 0.00212 * k
    let q = (u, v) =>
      b(
        0.157 * (u - 0.5) - 0.019 * t * t,
        h - 0.014 * pow(u, 3) * t + 0.0021 * sin(PI * u) * v,
        0.093 * (v - 0.5) + 0.012 * t * u,
      )
    surface(9, 6, q, beanpaste, k % 7 ? 0xfff0ce : 0xead4af)
    for (let s of [0, 1]) {
      surface(8, 1, (u, v) => q(u, s).add(V(0, v * 0.0018, 0)), beanpaste, k % 3 ? 0xd8c6a1 : 0xf2dfb7)
      surface(6, 1, (u, v) => q(s, u).add(V(0, v * 0.0018, 0)), beanpaste, 0xf5deb5)
    }
  }
  bx(b, -0.027, y + 0.041, 0, 0.102, 0.082, 0.101, 0x9e2617, clothing)
  const label = printPlate(640, 640, (c, w, h, rect, line, circle, text) => {
    rect(0, 0, w, h, '#c1371d')
    for (let j of [41, 58]) {
      c.strokeStyle = '#eebe61'
      c.lineWidth = 5
      c.strokeRect(j, j, w - 2 * j, h - 2 * j)
    }
    for (let i = 0; i < 18; i++) {
      let a = (tau * i) / 18
      circle(320 + 214 * cos(a), 320 + 214 * sin(a), 47, '#ffd589', 4)
    }
    circle(320, 320, 196, '#f6d794')
    text('书册糕', 320, 318, 114, '#a42a15', 'Swatow Brush')
    text('潮 州 风 味', 318, 426, 41, '#b32c1a', 'Swatow Song')
  })
  fileOnTable(b, -0.027, y + 0.0827, 0, 0.101, 0.1, label, 11)
}

function reunionFlat(f, w, y, floors, k, id, c) {
  let old = [phase, section, geometrySeed.seed]
  geometrySeed.seed = 907703
  // Both the sill and the sash have depth. The regular shell starts only
  // above this floor. The camera never has to pass through a wall.
  const g = Fwd(f, 0, 3),
    P = 0x493322,
    B = 0xb5a084
  bankID(103, 'upper-home')
  if (floors > 1) veranda(f, w, y + 3.67, floors - 1, k, id, c)
  bx(g, 0, y + 0.041, -4.694, w, 0.178, 10.221, 0xb7a890, grain)
  bx(g, 0, y + 3.613, -4.676, w, 0.193, 10.268, 0xc7b693, grain)
  bx(g, 0, y + 1.86, -8.823, w, 3.67, 0.284, 0xd7caac, agedWall)
  for (let s of [-1, 1]) {
    bx(g, s * (w * 0.5 - 0.068), y + 1.836, -4.877, 0.223, 3.649, 9.916, 0xeadcaf, oldLime)
    bx(g, s * (w * 0.5 - 0.243), y + 1.927, -0.091, 0.466, 3.374, 0.354, 0xdecbb0, oldLime)
    bx(g, s * (w * 0.5 - 0.247), y + 1.406, 0.124, 0.449, 2.743, 0.176, 0xcfbc9c, oldLime)
    bx(g, s * (w * 0.5 - 0.247), y + 0.693, 0.104, 0.267, 0.661, 0.274, 0xd3c09b, teaGranite)
    for (let j of [0.317, 0.994, 2.73, 3.08])
      bx(g, s * (w * 0.5 - 0.25), y + j, 0.174, 0.621, 0.079, 0.221, B, oldLime)
    let b = Fwd(g, s * 2.204, -0.266, s * 0.409)
    for (let i = 0; i < 2; i++) {
      let e = Fwd(b, -s * (0.19 + 0.349 * i), -0.316 * i, -s * 0.619 * i)
      bx(e, 0, y + 1.829, 0, 0.49, 2.673, 0.128, 0x355049, wood)
      for (let j = 0; j < 29; j++)
        bx(e, 0, y + 0.696 + 0.082 * j, 0.012, 0.376, 0.051, 0.184, j % 9 ? 0x476759 : 0x375848, wood)
      for (let t of [0.614, 1.675, 3.061]) bx(e, 0, y + t, 0.083, 0.472, 0.07, 0.082, P, wood)
      for (let t of [-1, 1]) bx(e, 0.213 * t, y + 1.84, 0.063, 0.041, 2.561, 0.113, 0x3a5845, wood)
    }
  }
  for (let j = 0; j <= 12; j++) {
    let X = -2.23 + j * (4.46 / 12)
    bx(g, X, 7.707, -0.078, 0.046, 0.481, 0.137, 0x6f442b, wood)
    if (j < 12) {
      bx(g, X + 0.187, 7.712, -0.117, 0.331, 0.463, 0.032, j % 2 ? 0x5d7d6f : 0xae7a41, windowDark)
      for (let i of [-1, 1])
        bar(g, X + 0.181, 7.854, -0.024, X + 0.181 + i * 0.143, 7.679, -0.024, 0.013, 0xc59756, wood, 6)
    }
  }
  for (let y of [7.461, 7.922, 8.027]) bx(g, 0, y, -0.071, 4.664, 0.082, 0.193, P, wood)
  for (let j = 0; j <= 14; j++) {
    let X = (j - 7) * 0.317
    lathe(
      g,
      X,
      4.716,
      0.196,
      [
        [0.073, 0],
        [0.073, 0.066],
        [0.049, 0.11],
        [0.038, 0.139],
        [0.069, 0.266],
        [0.057, 0.298],
        [0.036, 0.494],
        [0.052, 0.529],
        [0.051, 0.593],
        [0.084, 0.634],
      ],
      0xcebeaa,
      oldLime,
      10,
    )
  }
  bx(g, 0, 4.694, 0.191, 4.768, 0.155, 0.297, 0xab937a, grain)
  bx(g, 0, 5.361, 0.192, 4.896, 0.119, 0.302, 0xe6d5b4, oldLime)
  bx(g, 0, 5.409, 0.192, 4.917, 0.046, 0.327, 0xa99783, teaGranite)
  for (let j = -5; j <= 5; j++) bx(g, j * 0.464, 7.974, -4.61, 0.078, 0.234, 9.117, 0x785333, wood)
  geometrySeed.seed = old[2]
  bankID(old[0], old[1])
}
function tablePlace(b, x, y, z, a, close = false) {
  let g = Fwd(b, x, z, a)
  const R = 0.083
  contact(g(0, y, 0), 0.246, 0.26, g.a, 0.346)
  contact(g(0.003, y, 0.001), 0.105, 0.098, g.a, 0.816)
  contact(g(0.118, y, 0.028), 0.058, 0.302, g.a - 0.057, 0.416)
  let H = bowl(g, 0, y, 0, R, 0xeee6c9, false, false)
  wheelRing(g, 0, H - 0.016, 0, 0.0687, 0.00151, 0x3b5d76, oldEnamel, 36, 5)
  for (let i = 0; i < 6; i++) {
    let e = Fwd(g, 0, 0, (tau * i) / 6)
    for (let j = 0; j < 3; j++)
      kernel(
        e(0.012 * (j - 1), H - 0.027 + j * 0.004, 0.059 + 0.0031 * j),
        0.006,
        0.0036,
        0.0012,
        0x36577c,
        oldEnamel,
        e.a,
        j * 0.351 - 0.487,
      )
  }
  // The unoccupied place: a blue rim and a pair laid over a tiny ceramic rest.
  let t = Fwd(g, 0.118, 0.023, -0.057)
  pressed(t, 0, y + 0.012, -0.051, 0.061, 0.024, 0.021, 0.006, 0xa6bfb6, porcelain, 3)
  for (let s of [-1, 1]) {
    let c = s * 0.008
    cap(t, c, y + 0.005, 0.129, c, y + 0.038, -0.136, 0.0045, 0.00251, 0x562618, wood, 11)
    for (let j = 0; j < 3; j++)
      cap(
        t,
        c,
        y + 0.0061 + j * 0.001,
        0.114 - j * 0.007,
        c,
        y + 0.0072 + j * 0.001,
        0.11 - j * 0.007,
        0.0047,
        0.0047,
        0xca9355,
        oldEnamel,
        11,
      )
  }
  if (!close) ceramicSpoon(g, -0.126, y, 0.004, -0.233)
}
function servingTea(g, x, y, z, a) {
  let b = Fwd(g, x, z, a),
    dark = 0x612e19,
    clay = 0x923f21
  const H = y + 0.024
  lathe(
    b,
    0,
    y,
    0,
    [
      [0, 0.002],
      [0.138, 0.002],
      [0.166, 0.024],
      [0.166, 0.033],
      [0.155, 0.036],
      [0.134, 0.023],
      [0, 0.023],
    ],
    0xc4c8ac,
    porcelain,
    47,
  )
  wheelRing(b, 0, H + 0.011, 0, 0.158, 0.0018, 0x465651, oldEnamel, 46, 4)
  for (let i = 0; i < 3; i++) {
    let a = 0.739 + i * 2.093,
      x = 0.106 * cos(a),
      z = 0.102 * sin(a)
    lathe(
      b,
      x,
      H,
      z,
      [
        [0, 0],
        [0.014, 0],
        [0.014, 0.004],
        [0.019, 0.006],
        [0.027, 0.017],
        [0.031, 0.031],
        [0.029, 0.033],
        [0.026, 0.03],
        [0.023, 0.014],
        [0.011, 0.007],
        [0, 0.007],
      ],
      0xf3e9d3,
      porcelain,
      24,
    )
    cap(b, x, H + 0.019, z, x, H + 0.025, z, 0.024, 0.026, 0xc1741b, steamTea, 21)
  }
  let Y = H + 0.038
  lathe(
    b,
    0,
    H,
    0,
    [
      [0, 0.002],
      [0.037, 0.002],
      [0.042, 0.008],
      [0.062, 0.021],
      [0.065, 0.036],
      [0.061, 0.049],
      [0.042, 0.064],
      [0.039, 0.071],
      [0.042, 0.075],
      [0, 0.075],
    ],
    dark,
    oldEnamel,
    37,
  )
  lathe(
    b,
    0,
    H + 0.072,
    0,
    [
      [0, 0],
      [0.046, 0],
      [0.042, 0.007],
      [0.026, 0.012],
      [0.011, 0.013],
      [0.007, 0.017],
      [0.011, 0.022],
      [0.005, 0.027],
      [0, 0.027],
    ],
    clay,
    oldEnamel,
    28,
  )
  bentRack(
    b,
    [
      [-0.049, Y - 0.017, -0.012],
      [-0.082, Y - 0.003, -0.012],
      [-0.094, Y + 0.037, -0.012],
      [-0.038, Y + 0.024, -0.012],
    ],
    0.009,
    clay,
    oldEnamel,
    25,
    9,
  )
  surface(
    17,
    12,
    (u, v) => {
      let A = v * tau,
        R = 0.015 * (1 - 0.46 * u)
      return b(
        0.044 + 0.062 * u - R * cos(A) * u,
        Y - 0.008 + 0.055 * u + 0.0037 * sin(7 * u) + R * cos(A) * (1 - 0.676 * u),
        R * sin(A),
      )
    },
    claybowl,
    clay,
  )
  ell(b(0.106, Y + 0.047, 0), 0.0077, 0.004, 0.0072, dark, claybowl)
  steam.push([b(0.086, Y + 0.052, 0).toArray(), 0.043, 0.37, 0.812])
}
function furnishReunion() {
  const f = homeFrame,
    Y = tabletop,
    F = 4.652
  let old = [phase, section, geometrySeed.seed]
  geometrySeed.seed = 21317
  let b = Fwd(f, 0.414, -1.067, PI - 0.242)
  bankID(403, 'family-table')
  for (let j of [-1, 1])
    for (let k of [-1, 1]) {
      let x = 0.537 * j,
        z = 0.375 * k
      cap(b, x, F, z, x * 0.91, Y - 0.061, z * 0.933, 0.031, 0.041, 0x684029, wood, 11)
      bx(b, x * 0.92, Y - 0.122, 0, 0.053, 0.102, 0.811, 0x6f4024, wood)
    }
  pressed(b, 0, Y - 0.034, 0, 1.653, 0.068, 1.263, 0.031, 0x81432c, wood, 4)
  for (let j = -3; j <= 3; j++) bx(b, 0, Y - 0.003, j * 0.177, 1.609, 0.007, 0.176, 0x78462a, teaBoard)
  for (let k of [-1, 1]) {
    bar(b, -0.818, Y - 0.052, 0.622 * k, 0.818, Y - 0.052, 0.622 * k, 0.0084, 0x552c1b, wood, 7)
    bar(b, 0.818 * k, Y - 0.051, -0.619, 0.818 * k, Y - 0.051, 0.619, 0.0084, 0x482316, wood, 7)
  }
  asUnit('table-chopsticks-near', () => {
    tablePlace(b, 0.067, Y + 0.001, 0.394, -0.083, true)
  })
  asUnit('table-chopsticks-left', () => {
    tablePlace(b, -0.591, Y + 0.001, -0.021, -1.485)
  })
  asUnit('table-chopsticks-right', () => {
    tablePlace(b, 0.563, Y + 0.001, -0.056, 1.384)
  })
  asUnit('table-chopsticks-far', () => {
    tablePlace(b, 0.019, Y + 0.001, -0.444, PI + 0.052)
  })
  for (let [u, v, k] of [
    [-0.302, -0.277, 0.432],
    [-0.187, 0.071, 0.34],
    [0.172, 0.041, 0.356],
    [0.366, -0.336, 0.368],
    [-0.313, 0.332, 0.192],
  ])
    contact(b(u, Y + 0.001, v), k, k, b.a, 0.519)
  asUnit('table-pomelo', () => {
    let h = ricePlate(b, -0.302, Y + 0.001, -0.277, 0.193)
    moonFruit(b, -0.319, h - 0.003, -0.309, 0.103, true)
    for (let j = 0; j < 4; j++) {
      let a = 1.633 + j * 1.257
      moonFruit(b, -0.316 + 0.141 * sin(a), h + 0.011, -0.301 + 0.139 * cos(a), 0.0386)
    }
  })
  asUnit('table-taro', () => {
    let A = Fwd(b, -0.187, 0.071, 0.043)
    let plateTop = ricePlate(A, 0, Y + 0.001, 0, 0.145)
    for (let k = 0; k < 6; k++) {
      let a = (tau * k) / 6,
        d = 0.081
      littleTaro(A, sin(a) * d, plateTop + 0.036, cos(a) * d, a + 0.33, k % 2 ? 0.831 : 0.984)
    }
    littleTaro(A, 0.012, plateTop + 0.073, -0.022, -0.611, 1.024)
    littleTaro(A, -0.027, plateTop + 0.086, 0.034, -0.616, 0.959)
  })
  asUnit('table-mooncake', () => {
    let e = Fwd(b, 0.172, 0.041, 0.227)
    const h = ricePlate(e, 0, Y + 0.001, 0, 0.159, true)
    moonPastry(e, -0.058, h, -0.032, 0.055, -0.151)
    moonPastry(e, 0.058, h, -0.039, 0.057, 0.269)
    moonPastry(e, -0.012, h, 0.089, 0.061, -0.228, true)
    crumbs(e, h)
  })
  asUnit('table-teacake', () => {
    pagesOfCake(b, -0.313, Y + 0.003, 0.332, 0.119)
  })
  asUnit('table-tea', () => {
    servingTea(b, 0.366, Y + 0.001, -0.336, -0.316)
  })
  // The same message has arrived at the table. Its print and stamp move with the paper.
  let card = Fwd(b, 0.412, 0.392, 0.101)
  let settle = mechanize(card(0.135, Y + 0.002, 0), card(0, 0, 1).sub(card(0, 0, 0)), 0.0077, 7)
  bx(card, 0, Y + 0.0027, 0, 0.271, 0.00155, 0.17, 0xd2c29b, postalPaper)
  fileOnTable(card, 0, Y + 0.0039, 0, 0.27, 0.169, homeCard(), 34, 0.0011)
  fileOnTable(card, 0.075, Y + 0.0057, -0.0439, 0.054, 0.054, mailDate(), 9, 0)
  settle()
  // Greenish floor tiles, iron casement rails, gauze curtains and potted plants.
  floorMesh(f, 0, -4.439, 5.326, 8.847, 4.657, tileOld, 0xb3a98e, 1.544)
  bankID(405, 'paper-lights')
  pottedFern(f, 2.052, 4.673, -0.589, 1, 1.926)
  pottedFern(f, -2.05, 4.673, -0.627, 2, 1.324)
  for (let s of [-1, 1]) {
    let X = 1.536 * s
    let p = (u, v) =>
      f(
        X + s * ((u - 0.5) * (0.516 + 0.37 * v) - 0.216 * v * v),
        7.567 - 2.795 * v + 0.041 * v * cos(9 * u),
        -0.448 + 0.068 * sin(u * 36 + v * 2) + 0.147 * sin(4.41 * v),
      )
    surface(47, 22, p, newLinen, 0xe9d7b2)
    for (let u of [0.016, 0.984]) scratchLine(22, (t) => p(u, t), 0.0054, 0xe5c3a3, curtain, 5)
    bentRack(
      f,
      [
        [s * 1.944, 6.145, -0.32],
        [s * 1.516, 6.046, -0.616],
        [s * 1.147, 6.247, -0.443],
      ],
      0.013,
      0x8f6142,
      cork,
      11,
      6,
    )
  }
  let k = Fwd(f, 1.456, -0.131, -0.156)
  asUnit('fish-near', () => fishLantern(k, -0.519, 6.325, -0.209, 1.015, 0.302, 7.657))
  asUnit('fish-far', () => fishLantern(f, -0.698, 6.569, -0.303, 0.714, -0.51, 7.657))
  bulb(f, 0.329, 6.861, -1.71, 1.333, 0xffcb91, 2.81, 4.173, 1.179)
  source(f(-0.329, 6.004, -0.591), 0xffba79, 0.862, 2.668, 'shop', V(0.063, -1, -0.582))
  source(f(0.814, 5.921, -1.915), 0xffdbb7, 0.859, 2.646, 'shop', V(-0.28, -0.75, 0.446))
  geometrySeed.seed = old[2]
  bankID(old[0], old[1])
}

export { furnishReunion, homeFrame, newLinen, reunionFlat, servingTea }
