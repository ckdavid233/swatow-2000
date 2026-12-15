import { districtDistance, kitchenSite } from '../../shared/geography.js'
import {
  Fwd,
  PI,
  abs,
  bankID,
  bar,
  bx,
  cap,
  ell,
  facades,
  face,
  grain,
  metal,
  phase,
  section,
  sin,
  solid,
  source,
  stone,
} from '../core/geometry.js'
import { bulb, curtain, dimLight, glassBlue, lit, roadRail, sheet, tarp, whiteTile } from '../core/signs.js'
import { pier, wood } from '../../materials/arcade.js'
import { tin } from '../props/tins.js'
import { kitchenHouse } from './restaurants.js'
import { shutter, trace } from '../architecture/window-frame.js'

// Local axes in the ports below: +Z toward the pavement, +X right, Y in metres from road.
function customBay(f) {
  const p = f(0, 0, 3)
  return (
    !!kitchenSite(p.x, p.z) ||
    (abs(p.z + 21) < 0.08 && abs(p.x + 31.166) < 3.06) ||
    (abs(p.x + 39.542) < 0.15 && abs(p.z + 21) < 0.12)
  )
}
function rolling(f, w, c, z, front = 0.206, h = 3.289, old = 0) {
  let tint = [0x45615e, 0x647579, 0x745545, 0x756c4f, 0x707570, 0x68735f][c % 6]
  bx(f, 0, front + h / 2, z, w, h, 0.074, tint, sheet)
  for (let j of [-1, 1]) {
    bx(f, j * (w / 2 - 0.026), front + h * 0.5, z + 0.036, 0.082, h, 0.076, 0x28332e, roadRail)
    bx(f, j * (w / 2 - 0.118), front + h * 0.5, z + 0.078, 0.039, h, 0.079, 0x756950, metal)
  }
  if (old < 57)
    for (let j = 0; j < 30; j++) {
      let y = front + 0.112 + h * 0.03148 * j
      bx(f, 0, y, z + 0.047, w - 0.23, 0.022, 0.032, 0x322f28, metal)
      bx(f, 0, y + 0.014, z + 0.054, w - 0.238, 0.016, 0.044, 0x928977, sheet)
    }
  bx(f, 0, front + 0.041, z + 0.074, w - 0.08, 0.083, 0.052, 0x7d6949, roadRail)
  for (let j of [-1, 1]) {
    let x = 0.35 * w * j
    bar(f, x - 0.086, 0.594, z + 0.043, x - 0.086, 0.594, z + 0.12, 0.014)
    bar(f, x + 0.086, 0.594, z + 0.043, x + 0.086, 0.594, z + 0.12, 0.014)
    bar(f, x - 0.086, 0.594, z + 0.12, x + 0.086, 0.594, z + 0.12, 0.012, 0xbcb39a)
  }
}
function closedFront(f, w, k, id, big) {
  let dist = districtDistance(f(0, 0, 3).x, f(0, 0, 3).z),
    W = w - 0.32,
    front = -1.214
  if (dist > 55.9) {
    face(f, 0, 1.77, -1.327, w, 3.26, facades[2], 0xd2cdc3, k / 4 + 0.007, (k + 1) / 4 - 0.007)
    return
  }
  if (!big && id % 4 !== 0) {
    rolling(f, W, k + id, front, 0.218, 3.19, dist)
    return
  }
  let c = [0x445044, 0x8b4d39, 0x654231, 0x3b594e][(k + id) % 4]
  bx(f, 0, 1.84, front - 0.066, W, 3.284, 0.103, 0x171512, solid)
  let count = big ? 6 : 4,
    dx = (W - 0.124) / count
  for (let w0 = 0; w0 < count; w0++) {
    let u = (w0 + 0.5 - count / 2) * dx
    bx(f, u, 1.77, front, dx - 0.023, 3.121, 0.092, c, shutter)
    for (let x1 of [-1, 1])
      bx(f, u + x1 * (dx * 0.5 - 0.056), 1.763, front + 0.055, 0.077, 3.1, 0.072, c, wood)
    for (let y1 of [0.352, 1.137, 2.696, 3.268])
      bx(f, u, y1, front + 0.067, dx - 0.051, 0.12, 0.091, c, shutter)
    bx(f, u, 1.921, front + 0.054, dx - 0.21, 1.414, 0.014, 0xb0a792, glassBlue)
    for (let y1 of [1.609, 2.279]) bx(f, u, y1, front + 0.073, dx - 0.14, 0.04, 0.039, c, wood)
    bx(f, u, 2.02, front + 0.081, 0.039, 1.534, 0.057, c, wood)
    bx(f, u, 2.984, front + 0.079, dx - 0.16, 0.364, 0.024, 0xb19467, dimLight)
    for (let a = 0; a < 5; a++)
      bx(f, u + (a - 2) * dx * 0.149, 2.986, front + 0.104, 0.036, 0.442, 0.063, c, shutter)
    if (abs(u) < dx * 0.81) {
      bar(
        f,
        u - Math.sign(u) * 0.24,
        1.106,
        front + 0.129,
        u - Math.sign(u) * 0.24,
        1.402,
        front + 0.129,
        0.026,
        0x9b7846,
        metal,
      )
    }
  }
  bx(f, 0, 3.468, -1.093, W + 0.084, 0.214, 0.397, c, wood)
  if (big || id % 3 === 0) source(f(0, 2.946, -1.02), 0xffc179, 1.5, 4.45, 'window')
}
function finishBay(f, w, id, d, big) {
  let p = f(0, 0, 3),
    dist = districtDistance(p.x, p.z),
    s = w / 2
  if (dist > 56.3) return
  let prev = [phase, section]
  bankID(105, 'arcade-dress')
  // tiled plinth, junction boxes, rack-mounted conduit
  for (let j of [-1, 1]) {
    bx(f, s * j, 0.506, 2.852, big ? 0.583 : 0.475, 0.649, 0.034, 0x99948b, pier)
    bx(f, s * j, 3.353, 2.562, big ? 0.712 : 0.614, 0.077, 0.65, 0xaba28e, stone)
  }
  let side = Fwd(f, -s + 0.341, 2.641)
  if (id % 3 === 0) {
    bx(side, 0, 2.526, 0.116, 0.25, 0.357, 0.123, 0x716958, roadRail)
    bx(side, 0, 2.565, 0.181, 0.172, 0.107, 0.03, 0x342d24, solid)
    for (let j = 0; j < 4; j++)
      bx(side, -0.068 + j * 0.044, 2.36, 0.197, 0.035, 0.062, 0.02, 0xd4c9b4, whiteTile)
    for (let i of [0, 0.071]) bar(side, i, 2.66, 0.148, i, 3.613, 0.148, 0.012, 0x2d3028)
  }
  for (let k of [0, 1, 2]) {
    let y = 3.285 - k * 0.079
    for (let i = 0; i < 3; i++)
      bar(
        f,
        w * (i / 3 - 0.5),
        y - 0.047 * sin((PI * i) / 3),
        3.188 + k * 0.056,
        w * ((i + 1) / 3 - 0.5),
        y - 0.047 * sin((PI * (i + 1)) / 3),
        3.188 + k * 0.056,
        0.013 + k * 0.003,
        0x3c372a,
        solid,
        5,
      )
  }
  for (let i = 0; i < 4; i++) {
    let u = -s + 0.344 + w * 0.034 * i
    bx(f, u, 3.285, 3.233, 0.051, 0.421, 0.039, 0x544533, metal)
  }
  if (d < 0 && id % 5 === 0 && !big && id % 3 !== 1)
    tarp(f, w - 0.42, 1.33, 3.476, 2.875, 3.235, 0xac755a, 0xd6c088, 12)
  if (id % 3 !== 2 || big || d >= 0) {
    let height = big ? 3.28 : 3.214
    bulb(
      f,
      0.056 * sin(23 * id),
      height,
      1.386,
      0.9,
      id % 4 === 1 ? 0xffd28b : 0xffad56,
      d >= 0 ? 5.7 : 3.09,
      6.881,
      0.425,
    )
  }
  if (d >= 0 || id % 2 === 0) {
    for (let x of [-w * 0.306, w * 0.306]) {
      bar(f, x, 4.574, 3.308, x, 4.781, 4.176, 0.021, 0x403027)
      cap(f, x, 4.648, 4.163, x, 4.807, 4.163, 0.152, 0.059, 0x474134, metal, 14)
      ell(f(x, 4.624, 4.151), 0.065, 0.062, 0.065, 0xffc689, lit)
      source(
        f(x, 4.549, 4.121),
        0xffc784,
        1.328,
        3.86,
        'awning',
        f(0, -0.6, -1)
          .sub(f(0, 0, 0))
          .normalize(),
      )
    }
  }
  if (d >= 0 && id % 3 === 0 && !big && !customBay(f) && id !== 27)
    tarp(f, w - 0.32, 1.783, 3.402, 2.74, 3.21, 0x235453, 0xd3be88, 14, 0.162)
  // rain chain and a low stone footrest
  if (id % 2 === 0) {
    let x = w * 0.5 - 0.291
    for (let [v, y, end] of [
      [3.108, 3.497, 0.39],
      [3.127, 0.405, 0.244],
    ])
      bar(f, x, y, v, x, end, v + 0.055, 0.044, 0x806e55, roadRail, 9)
    for (let y of [0.421, 1.671, 2.96]) bx(f, x, y, 3.198, 0.102, 0.047, 0.126, 0x454138, roadRail)
  }
  bankID(...prev)
}
function insideShop(f, w, t, depth, id) {
  let x0 = w * 0.5 - 0.49
  for (let dir of [-1, 1]) {
    bx(f, x0 * dir, 1.805, -1.395, 0.083, 3.078, 1.425, 0x53432c, wood)
    if (t > 2) continue
    for (let i = 0; i < 5; i++) {
      let y = 0.322 + i * 0.507
      bx(f, (x0 - 0.117) * dir, y, -1.4, 0.318, 0.048, 1.114, 0x916736, wood)
      for (let j = 0; j < 5; j++)
        tin(
          f,
          (x0 - 0.094) * dir,
          y + 0.025,
          -1.798 + 0.198 * j,
          0.282 + 0.09 * trace(i * j, id),
          0.074,
          [0x633e21, 0xbb702b, 0x72773a, 0x882e19, 0x427073][(id + i * 3 + j) % 5],
          true,
        )
    }
  }
  if (t <= 2 || t === 3) {
    let planks = t === 3 ? 4 : 3,
      span = (w - 1.214) / 6
    for (let j = 0; j < planks; j++) {
      let y = 1.47 + j * 0.391
      bx(f, 0, y, -depth + 0.282, w - 0.865, 0.054, 0.348, 0x61422c, wood)
      for (let k = -3; k <= 3; k++) {
        let x = k * span
        if (t === 3) {
          let tone = [0x373a30, 0xa4825b, 0xdfb87a, 0x942919, 0xb9b4a6][(k + 9 + j) % 5]
          bx(f, x, y + 0.115, -depth + 0.24, span * 0.78, 0.173, 0.246, tone, sheet)
          bx(f, x, y + 0.19, -depth + 0.242, span * 0.822, 0.041, 0.259, 0x483326, wood)
          bx(f, x - 0.044, y + 0.119, -depth + 0.366, 0.123, 0.059, 0.012, 0xe7d8af, grain)
        } else if (t === 2) {
          let hue = [0x438485, 0x9f5842, 0x635646, 0xe6ad57, 0x237987][(k + 8 + j) % 5]
          bar(f, x, y + 0.132, -depth + 0.181, x, y + 0.132, -depth + 0.475, 0.109, hue, curtain, 12)
        } else {
          tin(
            f,
            x,
            y + 0.045,
            -depth + 0.337,
            0.266,
            0.118,
            [0xb1672a, 0x32655c, 0x913222][(12 + j + k) % 3],
            true,
          )
        }
      }
    }
  }
}
function specialty(f, w, t, id, big) {
  if (!customBay(f)) return false
  let q = f(0, 0, 3)
  if (typeof kitchenHouse == 'function') kitchenHouse(f, w, kitchenSite(q.x, q.z) === 'xinguan')
  else closedFront(f, w, 0, id, false)
  return true
}

export { closedFront, customBay, finishBay, insideShop, rolling, specialty }
