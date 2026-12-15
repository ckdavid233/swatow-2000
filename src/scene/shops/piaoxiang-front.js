import {
  Fwd,
  PI,
  bx,
  cos,
  rod,
  sin,
  tau,
  V,
  abs,
  bankID,
  bar,
  contact,
  ell,
  exclude,
  facings,
  geometrySeed,
  green,
  metal,
  phase,
  pick,
  pow,
  rooflines,
  section,
  stone,
  surface,
} from '../core/geometry.js'
import { wood, agedWall } from '../../materials/arcade.js'
import { circularStrip } from '../core/lettering.js'
import { greenBrick, teaGranite, canteenSign } from './piaoxiang.js'
import { asUnit } from '../core/units.js'
import { bentRack, scratchLine } from '../core/metalwork.js'
import { floorMesh, tileOld } from '../architecture/paving.js'
import { board, bulb, roadRail, tarp } from '../core/signs.js'
import { oldLime } from '../architecture/window-frame.js'
import { kitchenHouse } from './restaurants.js'

function snowWindow(g, w, h, x, y, v) {
  let f = Fwd(g, x, v)
  for (let a of [-1, 1]) {
    bx(f, (w + 0.046) * a * 0.5, y, 0, 0.079, h + 0.09, 0.159, 0xab9476, teaGranite)
    bx(f, 0, y + a * (h + 0.059) * 0.5, 0.017, w + 0.122, 0.072, 0.169, 0xb9a388, teaGranite)
    bx(f, (w - 0.012) * a * 0.5, y, 0.069, 0.022, h, 0.032, 0x584231, wood)
    bx(f, 0, y + a * (h - 0.011) * 0.5, 0.062, w, 0.023, 0.052, 0x604731, wood)
  }
  let X = w / 7,
    Y = h / 10
  for (let k = 0; k < 7; k++)
    for (let j = 0; j < 10; j++) {
      let u = X * (k - 3),
        a = y + Y * (j - 4.5),
        tone = [0x6c7c59, 0x596f51, 0x7c835f, 0x667755][(k * 7 + j * 3) % 4]
      const p = (g, x0, y0, r) => g(u + r * X * x0, a + r * Y * y0, 0.046)
      const poly = (t, r) => p(f, sin(t * tau), cos(t * tau), r)
      // Double diamond outline and the little circular open eye at the crossings.
      let V = (t, r) => p(f, sin(PI * 0.25 + t * PI * 0.5), cos(PI * 0.25 + t * PI * 0.5), r)
      for (let j = 0; j < 4; j++) {
        let u = V(j, 0.679),
          k = poly(0.25 * j, 0.296)
        rod(k, V(j, 0.669), 0.0099, tone, greenBrick, 1, 5)
        rod(k, V(j - 1, 0.669), 0.0099, tone, greenBrick, 1, 5)
        rod(k, poly(j * 0.25, 0.134), 0.0098, tone, greenBrick, 1, 5)
      }
      circularStrip(f, u, a, 0.049, X * 0.149, Y * 0.151, 0.0113, tone, greenBrick, 8, 4)
    }
}
function homePiaoxiang(f, w) {
  let save = geometrySeed.seed,
    old = [phase, section]
  facings.push([f(0, 0, 3).toArray(), f.a, w, 41, false])
  const q = w * 0.5,
    wall = 0xd1b795,
    post = 0xac8c72
  bankID(101, 'walk')
  bx(f, 0, 0.065, 1.221, w, 0.161, 3.663, 0x857966, stone)
  floorMesh(f, 0, 1.39, w, 0.011 + 3.296, 0.157, tileOld, 0xcfbfa2, 1.421)
  for (let j of [0, 1]) {
    let b = j ? 0.113 : 0.038
    bx(f, 0, b, j ? 3.147 : 3.396, w - 0.232, 0.086, 0.253, j ? 0xc4b29b : 0x9f9587, stone)
  }
  bankID(102, 'clan-house')
  for (let s of [-1, 1]) {
    bx(f, s * (q - 0.117), 2.413, -1.536, 0.235, 4.678, 10.367, wall, agedWall)
    exclude(f, 0.264, 10.378, s * (q - 0.117), -1.537)
    // Granite jambs and the lower grey brick courses.
    let u = s * 1.837,
      z = 2.892
    bx(f, u, 0.562, z, 1.758, 0.813, 0.223, 0x6c5947, teaGranite)
    exclude(f, 1.725, 0.279, u, z)
    for (let j = 0; j < 9; j++) {
      for (let k = 0; k < 6; k++) {
        let p = k * 0.264 - (0.628 + 0.134 * (j % 2)),
          l = 0.259
        if (p < -0.701) {
          p += 0.061
          l = 0.136
        }
        if (p > 0.638) {
          p -= 0.043
          l = 0.16
        }
        bx(
          f,
          u + p,
          0.213 + 0.0837 * j,
          z + 0.131,
          l,
          0.081,
          0.063,
          [0xb2aa96, 0x928e84, 0xa9a493, 0x8d897d, 0xa5a194][(j * 3 + k * 7 + ((j * k) % 3)) % 5],
          teaGranite,
        )
      }
    }
    for (let [x, l] of [
      [q - 0.175, 0.283],
      [0.981, 0.235],
    ]) {
      bx(f, s * x, 1.697, z, l, 3.117, 0.322, x > 2 ? wall : post, teaGranite)
      bx(f, s * x, 0.233, z, l + 0.042, 0.151, 0.365, 0x927e68, stone, true)
    }
    // Openwork rather than a translucent photograph of a window.
    snowWindow(f, 1.276, 1.832, u, 1.913, z + 0.034)
    for (let j of [1.062, 1.343, 2.696]) bx(f, s * 1.165, j, 2.759, 0.282, 0.041, 0.074, 0x64513a, wood)
    bx(f, s * 0.869, 1.561, 2.788, 0.109, 2.803, 0.196, 0x642e23, wood)
    let g = Fwd(f, s * 0.882, 2.622, s * 0.217)
    for (let j of [0, 0.126, 0.247, 0.369])
      bx(g, s * j, 1.667, -0.387, 0.109, 2.913, 0.633, 0x52291e, wood, true)
    for (let h of [0.396, 1.57, 2.851]) bx(g, s * 0.161, h, -0.182, 0.484, 0.074, 0.059, 0x4e2e1e, wood)
    contact(g(s * 0.102, 0.164, -0.367), 0.843, 1.306, g.a, 0.529)
    // Approximate calligraphy from the old street elevation.
    board(
      f,
      1.024 * s,
      1.969,
      3.126,
      0.211,
      2.219,
      s < 0 ? '飘四海侨胞弘扬潮菜佳肴' : '香五洲潮人传承独特美食',
      '#302820',
      '#d4af67',
      'Swatow Kai',
      'gold',
    )
    bx(f, s * 1.816, 3.03, 2.907, 1.731, 0.404, 0.293, wall, teaGranite)
  }
  bx(f, 0, 3.094, 2.934, 2.006, 0.302, 0.335, post, teaGranite)
  for (let y of [3.222, 4.254]) bx(f, 0, y, 2.931, w, 0.184, 0.444, 0xdac8a9, teaGranite)
  bx(f, 0, 3.814, 2.723, w, 0.971, 0.419, 0xd0c09c, agedWall)
  for (let j = 0; j < 3; j++)
    bx(f, 0, 4.323 + 0.073 * j, 2.921, w - 0.016, 0.086, 0.513 + 0.142 * j, 0xdac7a8, agedWall)
  bankID(103, 'clan-house')
  // Timber rafters and worn grey pantiles on two pitches. Each tile has its own
  // return at the eave, with a shallow broken green glazed edge.
  const span = 5.149,
    center = -1.744
  for (let t of [-1, 1]) {
    let point = (u, v, d = 0) => {
      let X = (u - 0.5) * (w - 0.116),
        arc = 0.307 * pow(abs(2 * u - 1), 6)
      return f(X, 5.91 - 1.343 * v + 0.051 * sin(v * PI) + arc * v * v + d, center + t * span * v)
    }
    surface(64, 9, (u, v) => point(u, v, -0.043), green, 0x554f40)
    for (let j = 0; j < 36; j++) {
      let u = (j + 0.5) / 36,
        a = point(u, 1),
        clr = pick([0x425b53, 0x4e6755, 0x3f554f, 0x54625b])
      for (let k = 0; k < 10; k++) {
        let p = point(u, k * 0.1),
          q = point(u, k * 0.1 + 0.104)
        rod(p, q, 0.069, clr, green, 1.057, 8)
      }
      if (t > 0) {
        let b = point(u, 1.012)
        rod(a, b, 0.074, clr, green, 1.136, 16)
        ell(b, 0.059, 0.059, 0.028, 0x38615d, green, f.a)
        let Q = f.local(b.x, b.z)
        circularStrip(f, Q[0], b.y, Q[1] + 0.02, 0.047, 0.047, 0.004, 0x5c846f, green, 12, 4)
      }
    }
    for (let j = 0; j <= 12; j++)
      rod(point((j + 0.5) / 13, 1, -0.117), point((j + 0.5) / 13, 0, -0.104), 0.048, 0x754d31, wood, 1, 7)
    for (let s of [0, 1])
      for (let k = 0; k < 9; k++)
        rod(point(s, k / 9, 0.116), point(s, (k + 1) / 9, 0.116), 0.122, 0xd1c2a4, agedWall, 1, 8)
  }
  bar(f, -q, 6.014, center, q, 6.014, center, 0.131, 0xd0b998, agedWall, 10)
  for (let s of [-1, 1]) {
    let g = Fwd(f, s * (q - 0.153), -0.81)
    bx(g, 0, 4.386, -0.642, 0.213, 0.632, 10.168, 0xe2d3b5, oldLime)
    for (let v of [1, -1])
      surface(
        11,
        2,
        (u, k) => f((q - 0.082) * s, 4.621 + (1 - u) * 1.303 * k, center + span * v * u),
        oldLime,
        wall,
      )
    bentRack(
      f,
      [
        [s * (q - 0.596), 4.415, 3.059],
        [s * (q - 0.344), 4.661, 3.135],
        [s * (q - 0.175), 4.869, 3.19],
        [s * (q - 0.058), 5.114, 3.193],
      ],
      0.048,
      0xc0b29b,
      oldLime,
      15,
      7,
    )
  }
  bankID(105, 'kitchen')
  asUnit('shop-sign', () =>
    canteenSign(f, 0, 3.751, 3.073, w - 0.319, 0.899, '飘香小食店', 0x708477, 0xf2c676),
  )
  asUnit('shop-shade', () => tarp(f, w - 0.312, 0.997, 3.336, 2.934, 3.121, 0x2c5853, 0x365c53, 17, 0.157))
  board(f, 0, 3.047, 3.111, 1.316, 0.19, '国平路　三十九号', '#34271d', '#e4cc82', 'Swatow Kai', 'plain')
  board(
    f,
    1.724,
    1.562,
    3.099,
    0.938,
    0.591,
    '传统粿品\n堂吃　外带',
    '#ab633d',
    '#f8dc98',
    'Swatow Hei',
    'card',
  )
  for (let s of [-1, 1]) {
    bar(f, s * 2.463, 2.944, 4.066, s * 2.463, 2.131, 3.061, 0.015, 0x47433a, metal, 6)
    bar(f, s * 2.246, 3.057, 3.988, s * 2.246, 3.289, 3.194, 0.011, 0x87806c, metal, 5)
    bentRack(
      f,
      [
        [s * 2.441, 4.14, 3.28],
        [s * 2.561, 4.34, 3.299],
        [s * 2.619, 4.438, 3.146],
      ],
      0.012,
      0x594a33,
      roadRail,
    )
  }
  rooflines.push([f(-q + 0.153, 3.037, 4.106).toArray(), f(q - 0.153, 3.037, 4.106).toArray(), 0.196])
  // The vestibule brings the outer narrow door to a circular inner wood screen.
  for (let s of [-1, 1]) {
    bx(f, s * 1.922, 1.941, 0.909, 1.359, 3.473, 0.095, 0x745238, wood)
    for (let j = 0; j < 9; j++)
      bx(f, s * (1.322 + 0.1448 * j), 1.922, 0.974, 0.021, 3.29, 0.031, 0x4e382b, wood)
    for (let h of [0.386, 1.048, 2.64, 3.047, 3.471])
      bx(f, s * 1.922, h, 1.032, 1.33, 0.067, 0.122, 0x5b2b1b, wood)
    exclude(f, 1.384, 0.217, 1.936 * s, 0.971)
    for (let height of [2.279, 2.794])
      bar(f, 1.219 * s, height, 1.031, 2.427 * s, height, 1.032, 0.021, 0x8e5731, wood, 7)
  }
  for (let j = 0; j < 4; j++) {
    let R = 1.217 + j * 0.046
    let edge = (t) =>
      f(R * sin(2.22 * (2 * t - 1)), 1.876 + 1.425 * cos(2.22 * (2 * t - 1)), 1.014 + j * 0.021)
    scratchLine(62, edge, j === 0 ? 0.069 : 0.038, j % 2 ? 0x71361d : 0x4d231a, wood, 7)
    for (let s of [0, 1]) {
      let a = edge(s)
      rod(a, V(a.x, 0.161, a.z), 0.061, 0x653121, wood, 1, 7)
    }
  }
  for (let i = 0; i < 6; i++) {
    const z = 2.626 - 0.642 * i
    bx(f, 0, 3.623, z, w - 0.179, 0.161, 0.136, 0x5d341d, wood)
    for (let a of [-1, 1]) bar(f, a * (q - 0.321), 3.652, z, 0, 4.299, z, 0.075, 0x784723, wood, 8)
  }
  bulb(f, -0.181, 3.073, 1.924, 1.181, 0xffd897, 5.064, 5.403, 0.267)
  kitchenHouse(f, w, false)
  geometrySeed.seed = save
  bankID(...old)
}
export { homePiaoxiang }
