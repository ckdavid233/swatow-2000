import {
  Fwd,
  frame,
  PI,
  bankID,
  bar,
  bx,
  cap,
  cos,
  sin,
  face,
  surface,
  range,
  pick,
  metal,
  stone,
} from '../core/geometry.js'
import { board, bulb, roadRail, tarp, textSign, curtain } from '../core/signs.js'
import { oldWindow } from '../architecture/relief.js'
import { rolling } from '../shops/interiors.js'
import { agedWall, pier } from '../../materials/arcade.js'
import { windowCooler } from '../props/appliances.js'
import { bike } from '../vehicles/bicycles.js'
import { splineTube } from '../core/lettering.js'
import { scald, terrazzo } from '../../materials/cookshop.js'
import { groundMat, tileOld, floorMesh } from '../architecture/paving.js'
import { oldLime } from '../architecture/window-frame.js'
import { pottedFern } from '../architecture/window-dressing.js'

// Two short connected walks, each with a working shop at the centre of its own block.
// The far elevations close the view; they have no door or action targets on the map.
const brass = 0x98704f
const finish = [0xcfc1ac, 0xd4b889, 0xb19b7e, 0xcbbea9, 0xc4b5a3, 0xe5d5b7, 0xbeb8a9]
const nameplates = [
  ['五金交电', '#5e3123', '#e9ce99'],
  ['窗帘布艺', '#26525a', '#eedbaa'],
  ['钟表修理', '#e4d4a4', '#6b2c1d'],
  ['日杂商行', '#425039', '#efdbac'],
  ['茶　叶', '#652d1a', '#ebcc72'],
  ['无线电修理', '#ccb986', '#224040'],
  ['文化用品', '#8d3522', '#e7d4a9'],
  ['缝纫机零件', '#dfce9d', '#633729'],
  ['绸　布', '#694033', '#d4ae69'],
  ['糖烟酒', '#633625', '#ebc372'],
  ['劳保用品', '#295048', '#e8dac1'],
  ['单车修理', '#bdb199', '#59231a'],
]
function runCable(f, x1, y1, z1, x2, y2, z2, depth = 0.239, radius = 0.013) {
  const line = Array.from({ length: 13 }, (_, i) => {
    const k = i / 12
    return f(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - depth * 4 * k * (1 - k), z1 + (z2 - z1) * k)
  })
  splineTube(line, radius, 0x28231e, roadRail, 23, 5)
}
function upperStoreys(f, w, z, n, hero = false) {
  let k = n % 4,
    num = n % 5 === 2 || hero ? 1 : 2
  let wall = finish[n % 7],
    trim = finish[(n + 5) % 7]
  const bottom = 4.07
  const h = 3.523 + (n % 3) * 0.129
  bankID(103, 'face')
  bx(f, 0, bottom + h * num * 0.5, z - 3.312, w, h * num, 6.624, wall, agedWall)
  for (let j = 0; j < num; j++) {
    let y = bottom + j * h
    bx(f, 0, y + 0.107, z + 0.042, w + 0.026, 0.208, 0.258, trim, oldLime)
    for (let s of [-1, 1]) bx(f, s * (w * 0.5 - 0.139), y + h * 0.5, z + 0.058, 0.271, h, 0.168, trim, pier)
    if (hero || n % 4 === 2) bx(f, 0, y + 0.346, z + 0.097, w - 0.179, 0.061, 0.153, 0x978672, stone)
    oldWindow(Fwd(f, 0, z - 3.001), w, h, y, k, n + 217, j, false)
    if (j === 0 && (hero || n % 3 === 0)) {
      windowCooler(f, (n % 2 ? 1 : -1) * w * 0.286, y + 0.759, z + 0.109, n % 3, true)
      for (let i = 0; i < 2; i++)
        runCable(
          f,
          w * 0.474,
          y + 0.17 + 0.071 * i,
          z + 0.214,
          w * -0.449,
          y + 0.492 + 0.043 * i,
          z + 0.201,
          0.274 - 0.08 * i,
          0.011,
        )
    }
  }
  let roof = bottom + num * h
  for (let [i, t] of [
    [0, 0.276],
    [0.17, 0.193],
    [0.287, 0.336],
    [0.381, 0.391],
  ])
    bx(f, 0, roof + i, z - 0.03, w + 0.071, 0.137, t * 2, trim, oldLime)
  bx(f, 0, roof + 0.718, z - 0.067, w, 0.601, 0.218, wall, agedWall)
  bx(f, 0, roof + 1.038, z - 0.068, w + 0.167, 0.121, 0.342, trim, stone)
  if (n % 3 !== 1) {
    let x = w * 0.442
    bar(f, x, 0.205, z + 0.196, x, roof + 0.381, z + 0.196, 0.053, 0x746858, roadRail, 9)
    for (let i = 0; i < 7; i++)
      bar(f, x, 0.362 + 1.198 * i, z + 0.194, x, 0.452 + 1.198 * i, z + 0.194, 0.066, 0x897662, metal, 8)
  }
}
function neighbouring(f, x, w, arc, n) {
  let q = Fwd(f, x, 0),
    k = n % 4
  const z = arc - 0.318
  bankID(102, 'piers')
  bx(q, 0, 2.002, -3.183, w, 4.08, 5.946, finish[n % 7], agedWall)
  bx(q, 0, 3.826, z * 0.5, w, 0.532, z + 1.124, finish[(n + 1) % 7], pier)
  for (let s of [-1, 1]) {
    bx(q, s * (w * 0.5 - 0.113), 1.934, 0.01, 0.219, 3.736, 0.606, finish[(n + 1) % 7], pier)
    if (s !== 1 || arc < 1.72) continue
    let u = s * w * 0.5
    bx(q, u, 1.957, z, 0.357, 3.647, 0.412, finish[n % 7], pier)
    bx(q, u, 0.345, z, 0.474, 0.464, 0.501, 0x8b8172, stone)
    bx(q, u, 3.496, z, 0.546, 0.243, 0.561, 0xc8b899, pier)
  }
  upperStoreys(q, w, z, n)
  bankID(203, 'int')
  rolling(q, w - 0.393, n % 6, -0.097, 0.185, 2.73, Math.abs(x) > 14 ? 81 : 11)
  if (n % 4 !== 3)
    board(q, 0, 3.17, 0.03, w - 0.432, 0.678, ...nameplates[n % nameplates.length], 'Swatow Kai', 'board')
  if (n % 3 === 0 || n % 7 === 4)
    tarp(
      q,
      w - 0.153,
      arc + 0.217,
      3.632,
      3.113,
      0.114,
      k % 2 ? 0x355858 : 0x8b4233,
      k % 2 ? 0x75725d : 0xc2a973,
      11,
      0.179,
    )
  if (Math.abs(x) < 11) {
    for (let j = 0; j < 2; j++)
      face(
        q,
        (j ? 1 : -1) * (w / 2 - 0.331),
        1.58 + j * 0.678,
        0.091,
        0.193,
        0.348,
        textSign(j ? '修　理\n单　车' : '招　租\n面　议', '#ccaf79', '#613225', 'Swatow Song', 'card'),
      )
    if (n % 2 === 0) bulb(q, 0.257, 2.867, 0.781, 0.622, 0xffae56, 2.56, 4.923, 0.663, true)
    if (n % 4 === 1) pottedFern(q, w * 0.372, 0.182, 0.568, n, 1.492)
  }
}
function shopEnvelope(f, b, ax) {
  let w = b.width,
    d = b.depth,
    g = b.ground
  let side = w * 0.5
  let z = ax ? 0.309 : b.arcade - 0.241
  bankID(102, 'piers')
  bx(f, 0, g * 0.455, -d * 0.5, w, g * 1.041, d + 0.269, 0xb8a997, stone)
  floorMesh(f, 0, -d * 0.5, w, d + 0.11, g, ax ? tileOld : scald, ax ? 0xb8785b : 0xb6aea1, 1.71)
  bx(f, 0, 3.94, (-d + z) * 0.5, w + 0.048, 0.314, d + z + 0.366, 0xdfd5be, agedWall)
  bx(f, 0, 3.638, z, w + 0.13, 0.437, 0.372, 0xc8b699, pier)
  for (let s of [-1, 1]) {
    let x = s * (side - 0.1)
    bx(f, x, 2.068, -d / 2, 0.193, 3.841, d + 0.2, 0xe1d4be, agedWall)
    bx(f, x - 0.114 * s, 1.175, -d / 2, 0.068, 2.009, d + 0.076, ax ? 0xf6e6c9 : 0xe9e6d8, scald)
    bx(f, x - 0.139 * s, 2.152, -d / 2, 0.044, 0.046, d + 0.067, ax ? 0x4f735c : 0x617575, scald)
    bx(f, x - 0.119 * s, 0.264, -d / 2, 0.079, 0.172, d + 0.078, 0x766451, terrazzo)
    bx(f, x, 1.941, 0.006, 0.359, 3.711, 0.531, ax ? 0xe4c99b : 0xcab596, ax ? scald : pier)
    bx(f, x, 0.279, 0.027, 0.402, 0.28, 0.542, 0xa59a81, terrazzo)
    if (!ax) {
      let u = s * (side - 0.038)
      cap(f, u, 0.215, z, u, 3.549, z, 0.219, 0.185, 0xd1ba97, pier, 24)
      for (let [y, h, r] of [
        [0.236, 0.103, 0.319],
        [0.317, 0.122, 0.312],
        [0.437, 0.174, 0.282],
        [0.55, 0.048, 0.236],
        [3.207, 0.068, 0.225],
        [3.29, 0.064, 0.234],
        [3.383, 0.132, 0.294],
      ]) {
        cap(f, u, y, z, u, y + h, z, r, r * 0.982, y < 1 ? 0x938776 : 0xc7b394, y < 1 ? stone : pier, 24)
      }
    }
  }
  for (let z0 of [-2.706, -5.841, -8.223]) bx(f, 0, 3.647, z0, w - 0.331, 0.361, 0.205, 0xcfc3a9, agedWall)
  bx(f, 0, 1.981, -d, w, 3.94, 0.189, 0xd9ccb9, agedWall)
  bx(f, 0, 1.397, -d + 0.113, w - 0.212, 2.401, 0.073, 0xe9dfc9, scald)
  // Let the pavement reach the arcade, with a genuine threshold and an exposed curb edge.
  bx(f, 0, g - 0.016, 0.119, w - 0.231, 0.057, 0.236, ax ? 0x986450 : 0x998b7b, terrazzo)
  if (ax) {
    let post = 0
    bx(f, post, 1.931, -0.04, 0.537, 3.735, 0.726, 0xe7cf9f, scald)
    bx(f, post, 0.299, -0.04, 0.58, 0.226, 0.777, 0x9b8266, terrazzo)
    bx(f, post, 3.471, -0.017, 0.739, 0.246, 0.782, 0xd7c098, scald)
  }
  if (ax) for (let s of [-1, 1]) upperStoreys(Fwd(f, s * w * 0.25, 0), w * 0.5, z, s < 0 ? 12 : 13, true)
  else upperStoreys(f, w, z, 23, true)
}
function sidewalk(f, arc, g) {
  let length = 47.7
  bankID(101, 'road')
  bx(f, 0, 0.069, arc * 0.5, length, 0.168, arc + 0.068, 0x9d9282, stone)
  floorMesh(f, 0, arc * 0.5, length, arc, g - 0.001, tileOld, 0xbcb7aa, 2.27)
  for (let j = -26; j <= 26; j++) {
    let x = j * 0.9
    bx(f, x, 0.084, arc - 0.02, 0.893, 0.191, 0.202, pick([0x877867, 0x998d7c, 0x9d9587, 0x918675]), stone)
    if (j % 7 === 2) {
      bx(f, x, 0.025, arc + 0.211, 0.492, 0.023, 0.243, 0x514635, roadRail)
      for (let i = -5; i <= 5; i++)
        bx(f, x + i * 0.042, 0.039, arc + 0.211, 0.024, 0.006, 0.17, 0x201d17, iron)
    }
  }
  // Uneven mastic, scattered seed pods and one repaired length of gutter.
  for (let j = 0; j < 71; j++) {
    const v = arc + range(0.124, 0.648),
      x = range(-14, 14)
    const q = Fwd(f, x, v, range(-PI, PI))
    surface(
      4,
      2,
      (u, w) =>
        q(
          (u - 0.5) * 0.09,
          0.026 + 0.0084 * (w - 0.5) ** 2 + 0.0062 * sin(u * 3.5),
          0.043 * sin(u * PI) * (w - 0.5),
        ),
      curtain,
      pick([0x6d4625, 0x57432b, 0x846335, 0x574726, 0x907442]),
    )
  }
}
function streetscape(f, b, ax) {
  const g = b.ground,
    arc = b.arcade,
    L = b.streetWidth
  {
    bankID(101, 'road')
    surface(
      129,
      61,
      (u, v) => {
        let x = (u - 0.5) * 76,
          z = (v - 0.41) * 42
        return f(x, 0.011 + 0.0051 * sin(z * 1.86 + x * 0.084) + 0.0032 * cos(x * 1.887 + z * 0.456), z)
      },
      groundMat,
      0xd9cebb,
      true,
      (u, v, p) => [p.x / 4.06, -p.z / 4.06],
    )
  }
  sidewalk(f, arc, g)
  let opposite = Fwd(f, 0, L, PI)
  sidewalk(opposite, 1.421, 0.166)
  for (let s of [-1, 1]) {
    let start = b.width * 0.5
    for (let j = 0; j < 4; j++) {
      let w = 4.1 + 0.1 * ((j + 2 + (s + 1) * 3) % 7)
      neighbouring(f, s * (start + w * 0.5), w, arc, (ax ? 5 : 11) + j + (s + 1) * 2)
      start += w
    }
  }
  for (let j = -4; j <= 4; j++) neighbouring(opposite, j * 4.609, 4.609, 1.423, (ax ? 19 : 14) + j)
  for (let s of [-1, 1]) {
    let stop = Fwd(f, s * 23.9, 5.334, -PI * 0.5 * s)
    for (let j = -1; j <= 1; j++) neighbouring(stop, j * 5.722, 5.722, 1.56, 28 + j)
  }
  bankID(204, 'strung')
  for (let i = 0; i < 3; i++) {
    runCable(
      f,
      -21,
      5.471 + i * 0.238,
      b.arcade + 0.192,
      21,
      5.693 + i * 0.173,
      b.arcade + 0.331,
      1.609 - i * 0.114,
      0.014,
    )
    for (let s of [-1, 1])
      runCable(f, s * 7.16, 5.02 + i * 0.16, arc, s * 11.966, 6.469 + i * 0.074, L - 1.3, 0.725, 0.011)
  }
  for (let [x, z, angle, style, col] of [
    [-5.16, arc + 0.796, -0.143, 1, 0x253333],
    [5.48, arc - 0.73, 0.13, 2, 0x28584c],
    [2.2, L - 1.87, PI + 0.114, 0, 0x272c2d],
    [-9.912, L - 1.984, 0.037, 1, 0x88422a],
  ]) {
    let p = f(x, 0, z)
    bike(p.x, p.z, f.a + angle, col, z < arc ? g : 0.019, false, style, -0.092, Math.abs(x) < 7)
  }
  for (let x of [-7.953, 8.612]) {
    let z = L - 1.758
    bar(f, x, 0.01, z, x, 6.108, z, 0.068, 0x504e43, roadRail, 11)
    cap(f, x, 0, z, x, 0.719, z, 0.129, 0.084, 0x454237, roadRail, 10)
    runCable(f, x, 5.711, z, x, 5.624, z - 1.341, -0.37, 0.043)
    bulb(f, x, 5.413, z - 1.364, 1.147, 0xffbe72, 6.232, 8.2, 0.263, true)
  }
}
const iron = roadRail
export function street(b, ax) {
  const f = frame(b.x, b.z, b.angle)
  streetscape(f, b, ax)
  shopEnvelope(f, b, ax)
  return f
}
