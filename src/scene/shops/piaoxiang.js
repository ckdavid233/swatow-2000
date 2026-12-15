import { asUnit } from '../core/units.js'
import {
  Fwd,
  PI,
  V,
  abs,
  bankID,
  bar,
  bx,
  cap,
  clamp,
  contact,
  cos,
  ell,
  exclude,
  exp,
  facings,
  geometrySeed,
  getMaterial,
  green,
  metal,
  min,
  phase,
  pick,
  pow,
  r,
  rod,
  rooflines,
  section,
  sin,
  source,
  sqrt,
  stone,
  surface,
  tau,
} from '../core/geometry.js'
import { agedWall, bulbMat, wood } from '../../materials/arcade.js'
import { bicycleChrome, bronzeWords, circularStrip } from '../core/lettering.js'
import { bentRack } from '../vehicles/bicycles.js'
import { arcs, floorMesh, tileOld } from '../architecture/arcades.js'
import { board, bulb, cork, roadRail, rubberMat, tarp } from '../core/signs.js'
import { oldLime } from '../architecture/relief.js'
import { scratchLine } from '../vehicles/microvan.js'
import { kitchenHouse } from './restaurants.js'
import { amberRice, kernel, liquid, oiledWok, oldGauze, soot } from '../food/zongzi.js'
import { enamel, holder, lathe, oldEnamel, sauce, tinpot, wheelRing } from '../props/utensils.js'
import { crock, panFried } from '../props/tableware.js'
import { pressed } from './barber.js'
import { glazePot } from '../architecture/verandahs.js'

// The former Xu clan hall at 39 Guoping Road interrupts a run of tall
// arcades. Low tile gable, granite corner posts and open glazed vent blocks.
const ventOlive = 0x647457,
  greenBrick = getMaterial('vent-ceramic')
const teaGranite = getMaterial('mottled-stone'),
  teaPorcelain = getMaterial('stained-tile')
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
function canteenSign(f, x, y, z, w, h, name, bg, gold, style = 'kai', md = teaGranite) {
  let g = Fwd(f, x, z)
  bx(g, 0, y, -0.064, w + 0.076, h + 0.082, 0.142, bg, md)
  for (let s of [-1, 1]) {
    bx(g, s * (w * 0.5 + 0.002), y, 0.029, 0.044, h + 0.073, 0.097, 0x938063, metal, true)
    bx(g, 0, y + s * (h * 0.5 + 0.004), 0.029, w + 0.071, 0.052, 0.095, 0xaa9978, metal, true)
    for (let j of [-1, 1])
      cap(
        g,
        s * (w * 0.5 - 0.034),
        y + j * (h * 0.5 - 0.052),
        0.027,
        s * (w * 0.5 - 0.034),
        y + j * (h * 0.5 - 0.052),
        0.051,
        0.011,
        0.009,
        0x6d5036,
        metal,
        7,
      )
  }
  bronzeWords(g, name, 0, y + 0.004, 0.021, w * 0.814, h * 0.658, style, gold, 0.066)
  for (let s of [-1, 1]) {
    let xx = w * 0.317 * s
    bentRack(
      g,
      [
        [xx, y + h * 0.511, -0.018],
        [xx, y + h * 0.699, 0.157],
        [xx, y + h * 0.73, 0.547],
        [xx, y + h * 0.659, 0.722],
      ],
      0.012,
      0x655743,
      metal,
      13,
      7,
    )
    cap(g, xx, y + h * 0.677, 0.723, xx, y + h * 0.604, 0.689, 0.041, 0.096, 0x5a5a50, metal, 17)
    ell(g(xx, y + h * 0.612, 0.667), 0.081, 0.026, 0.069, 0xffdfb4, pearlSafe())
    source(g(xx, y + h * 0.476, 0.684), 0xffe0a9, 1.835, 4.03, 'awning', g(0, -0.683, -0.871).sub(g(0, 0, 0)))
  }
}
function pearlSafe() {
  return bulbMat
}
function homePiaoxiang(f, w) {
  let save = geometrySeed.seed,
    old = [phase, section]
  facings.push([f(0, 0, 3).toArray(), f.a, w, 41, false])
  arcs.push([f, w, 5])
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

function ruchedTowel(g, x, y, z, A, clr) {
  let f = Fwd(g, x, z, A)
  const p = (u, v, d = 0) => {
    let a = 0.022 * sin(12 * u) + 0.007 * sin(39 * u),
      b = 0.00191 * cos(14 * v + 4 * u)
    let t = clamp((v - 0.382) * 1.62),
      w = 1 - exp(-26 * t)
    return f(
      (u - 0.5) * 0.243 + 0.019 * t * sin(4 * v) + 0.009 * v,
      y + 0.006 + a * 0.23 + b - 0.245 * t * w + d,
      0.165 * min(v / 0.382, 1) + 0.024 * w + a * (0.116 + 0.963 * t) + 0.004 * sin(13 * v),
    )
  }
  surface(29, 26, p, oldGauze, clr)
  for (let t of [0.038, 0.069, 0.916])
    surface(28, 2, (u, v) => p(u, t + 0.017 * v, 0.0011), oldGauze, 0x8e3929)
}
function skimmer(g, x, y, z, A) {
  let f = Fwd(g, x, z, A)
  const p = (u, w) => f(u, y + (0.059 * u * u) / 0.01 + (0.063 * w * w) / 0.01, w)
  for (let s = -4; s <= 4; s++) {
    let u = s * 0.02,
      r = sqrt(0.093 ** 2 - u * u)
    for (let j = 0; j < 2; j++)
      scratchLine(
        14,
        (t) => (j ? p(u, (t * 2 - 1) * r) : p((t * 2 - 1) * r, u)),
        0.00105,
        0xa39f8b,
        bicycleChrome,
        4,
      )
  }
  wheelRing(f, 0, y + 0.053, 0, 0.095, 0.0037, 0xacac9e, bicycleChrome, 32, 6)
  bar(f, 0.087, y + 0.046, 0, 0.276, y + 0.155, 0, 0.0059, 0x959c93, bicycleChrome, 8)
  cap(f, 0.262, y + 0.145, 0, 0.459, y + 0.272, 0, 0.012, 0.015, 0x7c482d, wood, 9)
}
function oldCooktop(b, w, isRice) {
  let C = isRice ? 0x956a44 : 0x55675a
  // Fixed metal skirt, warped joints, brass tap and sliding cabinet runners.
  for (let j = 0; j < 3; j++) {
    let x = ((j - 1) * (w - 0.024)) / 3
    let k = Fwd(b, x, 0.418)
    for (let s of [-1, 1]) {
      let dx = s * (w / 6 - 0.047)
      for (let y of [0.253, 0.936]) cap(k, dx, y, -0.022, dx, y, 0.005, 0.007, 0.008, 0x604d36, metal, 7)
    }
    for (let i = 0; i < 3; i++) {
      let y = 0.32 + 0.042 * i
      bx(k, 0, y, -0.003, 0.306, 0.016, 0.013, 0x342619, roadRail)
      bx(k, 0, y + 0.011, 0.003, 0.327, 0.008, 0.016, 0x706950, metal)
    }
    if (j === 0 || !isRice) {
      cap(k, 0, 0.727, -0.007, 0, 0.727, 0.018, 0.053, 0.05, 0xa3937a, metal, 24)
      cap(k, 0, 0.727, 0.015, 0, 0.727, 0.058, 0.043, 0.038, 0x272724, rubberMat, 16)
      bar(k, -0.029, 0.708, 0.06, 0.024, 0.746, 0.06, 0.012, 0x423425, oldEnamel, 7)
    }
  }
  bx(b, 0, 0.196, 0.257, w - 0.051, 0.065, 0.262, 0x4e4236, metal)
  bx(b, 0, 1.014, 0.417, w + 0.011, 0.025, 0.029, 0x503e2e, roadRail)
  for (let y of [1.049, 1.107]) bar(b, -w * 0.5, y, 0.416, w * 0.5, y, 0.416, 0.0087, 0x92744f, metal)
  for (let s of [-1, 1]) {
    let g = Fwd(b, s * (w * 0.5 - 0.058), -0.361)
    bar(g, 0, 0.171, 0, 0, 0.479, 0, 0.036, 0x5e5140, metal, 8)
    for (let j = 0; j < 4; j++) ell(g(0, 0.93 - 0.068 * j, 0.777), 0.009, 0.016, 0.007, 0x775a35, metal)
  }
  if (isRice) {
    // A wipe cloth drapes over the rolled edge; a couple of cords and escaped grains.
    ruchedTowel(b, 0.41, 1.118, 0.264, 0.017, 0xe3cdac)
    for (let j of [-1, 1]) {
      scratchLine(
        21,
        (u) => b(0.127 + 0.296 * u, 1.12 + 0.00093 * cos(27 * u), 0.282 + 0.023 * sin(u * 5.37 + j * 0.51)),
        0.0019,
        0xb68048,
        cork,
        5,
      )
    }
    for (let j = 0; j < 21; j++)
      kernel(
        b(0.241 + 0.274 * r(), 1.1197, 0.088 + 0.291 * r()),
        0.0041,
        0.0018,
        0.0019,
        pick([0xc29565, 0xa88347, 0xe6b880]),
        amberRice,
        12.42 * j,
      )
    cap(b, 0.422, 1.117, 0.079, 0.422, 1.168, 0.079, 0.052, 0.064, 0x6d674d, metal, 19)
    cap(b, 0.422, 1.169, 0.079, 0.422, 1.174, 0.079, 0.058, 0.061, 0x7e3815, liquid, 19)
    bar(b, 0.42, 1.154, 0.076, 0.33, 1.211, 0.011, 0.009, 0x994a1c, wood)
    // An old long-spout aluminium kettle and oxide-rimmed enamel bowl to the left.
    let j = Fwd(b, -1.069, 0.237, 0.27)
    bar(j, -0.002, 0.962, 0, -0.002, 0.962, 0.23, 0.018, 0x85816e, bicycleChrome, 9)
    bar(j, 0, 0.962, 0.222, 0, 0.906, 0.228, 0.017, 0x7d7f6e, bicycleChrome)
    cap(j, 0, 0.937, 0.226, 0, 0.889, 0.226, 0.021, 0.019, 0xa69b82, bicycleChrome, 9)
  } else {
    let g = Fwd(b, -w / 3, 0)
    for (let j = 0; j < 2; j++) wheelRing(g, 0, 1.147 + j * 0.021, 0, 0.25, 0.017, 0x312b24, soot, 36, 6)
    for (let j = 0; j < 11; j++) {
      let a = (j * tau) / 11
      bar(
        g,
        0.228 * cos(a),
        1.157,
        0.228 * sin(a),
        0.258 * cos(a),
        1.171,
        0.258 * sin(a),
        0.019,
        0x38332a,
        soot,
        7,
      )
    }
    // Two iron handles and a single near-side steel spatula with an oil-darkened grip.
    for (let s of [-1, 1]) {
      bentRack(
        g,
        [
          [0.275 * s, 1.31, -0.088],
          [0.35 * s, 1.351, -0.063],
          [0.377 * s, 1.375, 0],
          [0.35 * s, 1.35, 0.058],
          [0.275 * s, 1.31, 0.088],
        ],
        0.0114,
        0x3b3327,
        oiledWok,
        16,
        7,
      )
      for (let u of [-1, 1]) ell(g(0.26 * s, 1.288, 0.078 * u), 0.013, 0.013, 0.011, 0x6f6850, metal)
    }
    lathe(
      g,
      0,
      1.181,
      0,
      [
        [0, 0.015],
        [0.141, 0.019],
        [0.184, 0.037],
        [0.209, 0.052],
        [0.212, 0.057],
        [0.172, 0.051],
        [0, 0.047],
      ],
      0x583315,
      getMaterial('hot-oil'),
      74,
    )
    panFried(g, 0, 1.227, 0, 0.186, true)
    let S = Fwd(g, -0.073, -0.079, 0.34)
    surface(
      8,
      5,
      (u, v) =>
        S(-0.155 * u, 1.245 + 0.057 * u + 0.009 * (2 * v - 1) ** 2, 0.123 * (v - 0.5) * (1 - 0.64 * u)),
      metal,
      0x968f74,
    )
    bar(S, -0.134, 1.297, 0.0, -0.323, 1.456, 0.011, 0.0097, 0x898879, bicycleChrome, 9)
    cap(S, -0.298, 1.437, 0.007, -0.442, 1.579, 0.023, 0.0164, 0.0194, 0x3c2b1e, wood, 11)
    ruchedTowel(b, 0.983, 1.118, 0.243, 0.265, 0xd6cfc4)
  }
}
function oldGalley(f, b, isRice) {
  let prev = [phase, section]
  bankID(402, 'scullery')
  let edge = isRice ? -2.474 : 2.427
  let wall = Fwd(f, edge, -1.691, isRice ? PI / 2 : -PI / 2)
  let metalC = 0xa2a396
  // Utensils hung from hooks behind the counter. Strainers are open wire mesh.
  for (let s of [-1, 1])
    bar(wall, 0.506 * s, 2.278, -0.044, 0.506 * s, 2.276, 0.134, 0.011, 0x7c6542, metal, 8)
  bar(wall, -0.583, 2.276, 0.112, 0.588, 2.276, 0.112, 0.0126, 0xb5ac93, bicycleChrome)
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.219,
      g = Fwd(wall, x, 0.113, 0.129 * sin(i))
    let h = 1.797 + 0.067 * sin(i * 7)
    bentRack(
      g,
      [
        [0, 2.242, 0],
        [0, 2.285, -0.024],
        [0, 2.296, -0.002],
        [0, 2.267, 0.021],
        [0, 2.236, 0.049],
      ],
      0.0042,
      0x8c886d,
      metal,
      8,
      6,
    )
    bar(g, 0, 2.241, 0.043, 0, 2.059, 0.038, 0.0148, i % 2 ? 0x624325 : 0x483326, wood)
    bar(g, 0, 2.089, 0.043, 0, h + 0.022, 0.059, 0.007, metalC, bicycleChrome)
    if (i !== 2) {
      let px = (u, v) => g(sin(tau * u) * 0.076 * v, h + 0.085 * cos(tau * u) * v, 0.054 + 0.041 * v * v)
      if (i === 0)
        for (let k = 0; k < 7; k++)
          scratchLine(21, (t) => px(t, 0.15 + k * 0.129), 0.00193, metalC, bicycleChrome, 5, true)
      else surface(19, 6, px, i % 2 ? metal : oldEnamel, i % 2 ? metalC : 0xeddfc3)
      circularStrip(g, 0, h, 0.096, 0.077, 0.086, 0.00351, metalC, bicycleChrome, 24, 5)
    } else pressed(g, 0, h, 0.061, 0.128, 0.133, 0.012, 0.005, 0x979588, metal, 2)
  }
  let shelf = Fwd(wall, 0, 0.204)
  bx(shelf, 0, 1.327, 0, 1.403, 0.045, 0.381, isRice ? 0x8d6236 : 0x8d8c7c, isRice ? wood : metal)
  for (let j of [-1, 1]) {
    bar(shelf, 0.545 * j, 1.006, -0.175, 0.545 * j, 1.311, 0.126, 0.013, 0x463e33, roadRail, 6)
    bx(shelf, 0.545 * j, 1.125, -0.187, 0.049, 0.369, 0.035, 0x554334, metal)
  }
  for (let j = 0; j < 3; j++)
    crock(
      shelf,
      -0.523 + j * 0.232,
      1.354,
      0.049,
      [0.105, 0.098, 0.086][j],
      [0xeee0c7, 0xe2e1cf, 0xbcd0c8][j],
      5 - j,
      j % 2,
    )
  for (let j = 0; j < 4; j++) sauce(shelf, 0.159 + j * 0.134, 1.352, -0.019 + 0.048 * sin(j), j % 2)
  // Discoloured backsplash stops below the old painted plaster.
  for (let j = 0; j < 5; j++)
    bx(
      wall,
      0,
      1.477 + 0.221 * j,
      0.013,
      1.389,
      0.217,
      0.029,
      [0xcec7b3, 0xcabea8, 0xd7cbb0, 0xcec7b0, 0xc0b79c][j],
      teaPorcelain,
    )
  if (isRice) {
    // Worn wooden stair returning to an upstairs storeroom on the left.
    let q = Fwd(f, -1.923, -5.882)
    for (let j = 0; j < 11; j++) {
      let Y = 1.126 + j * 0.224,
        z = 1.487 - j * 0.211
      bx(q, 0, Y, z, 0.998, 0.069, 0.264, 0x9e6435, wood, true)
      bx(q, 0, Y - 0.126, z - 0.099, 0.968, 0.198, 0.053, 0x815126, wood)
    }
    for (let s of [-1, 1]) {
      bar(q, 0.472 * s, 1.022, 1.681, 0.472 * s, 3.527, -0.69, 0.061, 0x95592c, wood, 8)
      bar(q, 0.464 * s, 1.811, 1.601, 0.464 * s, 4.303, -0.721, 0.041, 0xaf7840, wood, 10)
      for (let j = 0; j < 8; j++)
        cap(
          q,
          s * 0.473,
          1.116 + 0.228 * j,
          1.5 - 0.213 * j,
          s * 0.465,
          1.93 + 0.222 * j,
          1.5 - 0.213 * j,
          0.031,
          0.023,
          0x9d622e,
          wood,
          8,
        )
    }
    bx(q, 0, 0.563, 1.514, 0.994, 0.781, 0.11, 0x764121, wood)
    for (let i = 0; i < 4; i++) {
      let x = -0.361 + i * 0.235
      bx(q, x, 0.53, 1.583, 0.158, 0.446, 0.025, 0x8b4a23, wood)
    }
    // Small enamel pail at the pantry instead of a duplicated dining setting.
    enamel(f, -1.636, 0.165, -3.891, 0.157, 0.233, 0xf3deae)
    scratchLine(
      24,
      (t) => f(-1.64 + 0.147 * cos(PI * t), 0.379 + 0.18 * sin(PI * t), -3.89),
      0.0047,
      0x90734e,
      metal,
      6,
    )
    exclude(q, 1.013, 2.465, 0, 0.451)
    cartSupply(f, 1.776, -5.912)
  }
  bankID(...prev)
}
function cartSupply(f, x, z) {
  let g = Fwd(f, x, z, -0.026)
  for (let s of [-1, 1])
    for (let j of [-1, 1])
      bar(g, 0.422 * s, 0.186, 0.232 * j, 0.422 * s, 1.577, 0.232 * j, 0.021, 0x736f55, metal, 7)
  for (let k = 0; k < 4; k++) {
    let H = 0.33 + 0.412 * k
    bx(g, 0, H, 0, 0.941, 0.029, 0.562, 0x7d5133, wood)
    if (k === 0) {
      for (let s of [-1, 1]) enamel(g, 0.203 * s, H + 0.018, 0.015, 0.149, 0.244, s > 0 ? 0xc8cdb3 : 0x778f76)
    } else if (k === 1)
      for (let j = 0; j < 4; j++)
        crock(g, -0.337 + 0.216 * j, H + 0.017, 0.059, 0.095, 0xede0bd, 2 + j, j % 2)
    else if (k === 2) {
      tinpot(g, 0.19, H + 0.018, -0.045, 0.851)
      holder(g, -0.07, H + 0.016, 0.053, 21)
      for (let j of [0, 1]) sauce(g, -0.272 - 0.088 * j, H + 0.018, 0.06 - j * 0.126, j)
    } else {
      for (let j = 0; j < 3; j++) {
        let u = 0.29 * (j - 1)
        let k = Fwd(g, u, 0.016, 0.311 * j)
        lathe(
          k,
          0,
          H + 0.021,
          0,
          [
            [0, 0.0],
            [0.096, 0.002],
            [0.118, 0.137],
            [0.091, 0.215],
            [0.069, 0.228],
            [0.066, 0.252],
            [0.081, 0.274],
            [0.061, 0.29],
            [0, 0.29],
          ],
          0x683c1f,
          glazePot,
          18,
        )
        cap(k, 0, H + 0.298, 0, 0, H + 0.331, 0, 0.049, 0.045, 0x7a502c, glazePot, 11)
      }
    }
  }
  exclude(g, 1.016, 0.636)
}

export { canteenSign, greenBrick, homePiaoxiang, oldCooktop, oldGalley, teaGranite }
