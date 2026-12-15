import { bearings } from '../../shared/geography.js'
import {
  Fwd,
  PI,
  bankID,
  bar,
  block,
  bx,
  cos,
  exclude,
  facades,
  face,
  facings,
  frame,
  geometrySeed,
  grain,
  green,
  markText,
  metal,
  rod,
  sin,
  solid,
  stone,
  surface,
} from '../core/geometry.js'
import { arcade, shop } from '../architecture/arcades.js'
import { board, bulb, roadRail, tarp, textSign } from '../core/signs.js'
import { rolling } from '../shops/interiors.js'
import { sag } from './furniture.js'
import { oldLime, shutter } from '../architecture/window-frame.js'
import { stained } from '../architecture/window-dressing.js'

// 新关街. Street strip across the old Shengping Market, linked by a chapter cut.
// Positions are in the same world frame as 小公园, even though the in-between blocks are not navigable.
const alleyYaw = bearings.xinguan.angle
const xing = frame(bearings.xinguan.x, bearings.xinguan.z, alleyYaw)
function alleyWalls() {
  let old = geometrySeed.seed
  geometrySeed.seed = 918378
  const w = 5.58,
    origin = Fwd(xing, 0, -3)
  bankID(101, 'walk')
  for (let i = -4; i <= 2; i++) {
    let segment = Fwd(origin, w * i, 0)
    if (i === 0) {
      // A two-storey shop with a vented gable over its timber doors.
      arcade(segment, w, 190, false)
      const f = segment
      bankID(103, 'shophouses')
      bx(f, 0, 6.31, -2.168, w, 3.639, 10.28, 0xd9c39c, oldLime)
      for (let i = -2; i <= 2; i++)
        if (i !== 0) {
          let x = i * 0.944
          bx(f, x, 6.265, 3.039, 0.836, 1.96, 0.084, 0x684032, shutter)
          for (let s of [-1, 1]) {
            bx(f, x + 0.448 * s, 6.28, 3.086, 0.079, 2.196, 0.154, 0xc8b18c, oldLime)
            bx(f, x + 0.184 * s, 6.248, 3.103, 0.304, 1.736, 0.047, 0x334644, stained)
          }
          for (let j = 0; j < 4; j++)
            bx(f, x, 5.43 + j * 0.513, 3.137, 0.764, 0.047, 0.039, 0x6e4030, shutter)
          for (let j = 0; j < 9; j++) {
            let xx = (j - 4) * 0.088
            bx(
              f,
              x + xx,
              7.408 + cos((j - 4) * 0.282) * 0.028,
              3.089,
              0.058,
              0.079 + 0.172 * cos((j - 4) * 0.332),
              0.141,
              0x783828,
              grain,
            )
          }
          bx(f, x, 5.203, 3.133, 0.977, 0.116, 0.347, 0xd3c49e, stone)
        }
      for (let s of [-1, 1]) {
        bx(f, s * 2.661, 6.327, 3.028, 0.207, 3.632, 0.301, 0xb69a76, oldLime)
        for (let y of [4.975, 7.749]) bx(f, 2.658 * s, y, 3.113, 0.249, 0.139, 0.327, 0xd3b490, grain)
      }
      let seat = Fwd(f, 0, 3.154)
      face(seat, 0, 6.368, 0.027, 0.813, 0.882, textSign('粽', '#7b2921', '#efd489', 'Swatow Kai', 'plain'))
      for (let y of [4.86, 7.849, 8.036]) bx(f, 0, y, 3.189, w + 0.043, 0.119, 0.373, 0xaa7d61, oldLime)
      bankID(104, 'roofline')
      for (let j = 0; j < 38; j++) {
        let x = (j - 18.5) * 0.147
        rod(f(x, 5.179, 3.117), f(x, 4.852, 3.756), 0.084, j % 3 ? 0x51574c : 0x58544a, green, 1.018, 9)
      }
      bx(f, 0, 4.776, 3.415, w, 0.057, 0.671, 0x604735, shutter)
      bankID(402, 'kitchen')
      for (let s of [-1, 1])
        for (let j = 0; j < 6; j++)
          bx(f, s * (w * 0.5 - 0.281 - j * 0.124), 1.733, -0.088, 0.041, 2.838, 0.118, 0x793126, shutter)
      for (let s of [-1, 1])
        for (let h of [1.134, 2.252, 3.06])
          bx(f, s * (w * 0.5 - 0.556), h, -0.054, 0.774, 0.051, 0.138, 0x793126, shutter)
      board(
        f,
        -1.935,
        2.731,
        0.069,
        0.691,
        0.416,
        '新关街\n一　号',
        '#23433e',
        '#d8dbb3',
        'Swatow Song',
        'plain',
      )
    } else {
      shop(segment, w, i % 3 ? 2 : 3, 190 + i, i < 0 ? 3 : 1)
    }
  }
  // Opposite wall. The 1930s market building had not yet acquired its 2017 theatre restoration.
  const market = Fwd(xing, -9.12, 10.213, PI + 0.065)
  bankID(102, 'market')
  let width = 30.246
  bx(market, 0, 6.934, -7.263, width, 13.892, 13.895, 0xc4b89e, oldLime)
  exclude(market, width, 14.47, 0, -7.108)
  for (let j = 0; j < 7; j++) {
    let f = Fwd(market, (j - 3) * (width / 7), 0)
    let w = width / 7
    let p = f(0, 0, 0.164)
    facings.push([p.toArray(), f.a, w, 212 + j, false])
    bx(f, 0, 0.063, 0.168, w, 0.128, 0.974, 0xbcb49c, stone)
    bankID(102, 'market')
    for (let s of [-1, 1]) {
      let x = s * (w * 0.5 - 0.146)
      bx(f, x, 6.338, -0.041, 0.274, 12.641, 0.669, 0xbfb7a1, oldLime)
      for (let h of [0.432, 3.74, 4.177, 7.683, 8.031, 11.712, 12.123]) {
        bx(f, x, h, 0.079, 0.404, 0.16, 0.668, 0xcdbda3, oldLime)
      }
    }
    rolling(f, w - 0.634, j % 4, -0.241, 0.156, 3.127, 31)
    for (let m of [0, 1, 2]) {
      bankID(103, 'market')
      let y = 4.153 + m * 3.766
      bx(f, 0, y, 0.063, w + 0.04, 0.208, 0.776, 0xaca48c, oldLime)
      bx(f, 0, y + 0.141, 0.055, w + 0.061, 0.093, 0.792, 0xc4b797, oldLime)
      if (m == 2) break
      let H = 2.231,
        ww = w - 0.957,
        h = y + 1.733
      bx(f, 0, h, -0.149, ww, H, 0.342, 0x45473f, stained)
      for (let s of [-1, 1]) {
        let x = s * ww * 0.496
        bx(f, x, h, 0.036, 0.11, H + 0.111, 0.252, 0xc8bda7, oldLime)
        bx(f, 0, h + s * H * 0.5, 0.032, ww + 0.21, 0.167, 0.326, 0xb1a48a, oldLime)
      }
      for (let p = 0; p <= 11; p++)
        bx(f, (p / 11 - 0.5) * ww, h, 0.071, 0.042, H, 0.074, p % 3 ? 0x50412e : 0x574533, shutter)
      for (let n = 0; n < 3; n++) bx(f, 0, h + 0.693 * n - 0.704, 0.067, ww, 0.039, 0.062, 0x584632, shutter)
      for (let j0 = 0; j0 < 15; j0++) {
        let p = (t) => f(ww * 0.499 * cos((PI * t) / 15), h + 1.152 + 0.323 * sin((PI * t) / 15), 0.081)
        rod(p(j0), p(j0 + 1), 0.069, 0xc5ba9d, oldLime, 1, 7)
      }
      if ((j + m) % 5 === 1) {
        bx(f, -0.871, h - 0.461, 0.314, 0.796, 0.467, 0.517, 0x9e9581, metal)
        for (let a = 0; a < 11; a++)
          bx(f, -0.997 + 0.048 * a, h - 0.476, 0.576, 0.026, 0.317, 0.037, 0x383c36, solid)
      }
    }
    bankID(105, 'market')
    if (j !== 0 && j !== 6) {
      tarp(f, w - 0.161, 1.211, 3.739, 3.21, 0.04, 0x577267, 0x918456, 12, 0.158)
      if (j % 2 === 1) bulb(f, 0.116, 3.19, 0.356, 0.643, 0xffc286, 2.683, 5.741, 0.341)
    }
    if (j === 2)
      board(f, 0, 3.513, 0.092, w - 0.772, 0.538, '升平市场', '#626651', '#ebd7a3', 'Swatow Kai', 'shop')
  }
  // Alley names on an old curved sign frame. No fixed view plates.
  bankID(105, 'streetname')
  let archway = Fwd(xing, 11.655, 4.97, PI / 2)
  for (let side of [-1, 1]) {
    let q = archway(side * 4.258, 0, 0)
    bar(archway, side * 4.258, 0.113, 0, side * 4.258, 4.701, 0, 0.073, 0x54433a, roadRail)
    block(q.x, q.z, 0.104)
  }
  let point = (u, dy, z) => archway((u - 0.5) * 8.552, 4.525 + 0.882 * sin(PI * u) + dy, z)
  for (let s of [-1, 1]) {
    surface(32, 1, (u, v) => point(u, 0.848 * v - 0.434, s * 0.04), grain, 0xe7d8bb)
    for (let j = 0; j < 29; j++) {
      let u = j / 29
      rod(point(u, s * 0.434, 0), point(u + 1 / 29, s * 0.434, 0), 0.051, 0x744538, metal, 1, 7)
    }
  }
  for (let [i, ch] of [...'老妈宫粽球'].entries()) {
    let a = (i + 1) / 6,
      p = point(a, -0.037, 0.046)
    markText(ch, p, 0.832, 0.612, archway.a, '#92291a', 'Swatow Kai')
  }
  face(
    Fwd(archway, 0, 0, PI),
    0,
    5.405,
    0.057,
    2.264,
    0.433,
    textSign('新 关 街', '#d3c598', '#78291c', 'Swatow Kai', 'plain'),
  )
  // Some quieter massing near the two ends, so the lane continues beyond the playable segment.
  bankID(107, 'market')
  for (let s of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      let a = Fwd(xing, s * (j % 2 === 0 ? 42.2 : 41.6), j * 6.12, s > 0 ? -PI / 2 : PI / 2)
      let h = 10.484 + 1.057 * (j % 4)
      bx(a, 0, h * 0.5, -2.41, 6.313, h, 4.741, 0xc9bb97, grain)
      face(a, 0, h * 0.5, 0.016, 6.218, h, facades[1], 0xc6b08f, 0.036, 0.317, 0.114, 0.96)
    }
  for (let s of [-1, 1])
    for (let k = 0; k < 8; k++) {
      let a = Fwd(xing, (k - 3) * 7.981, s * (s > 0 ? 39 : 31), s > 0 ? PI : 0)
      let h = 12.688 + 1.726 * cos(61 * k)
      bx(a, 0, h * 0.5, -2.41, 8.065, h, 4.774, 0xc9bb97, grain)
      face(a, 0, h * 0.5, 0.036, 8.041, h, facades[0], 0xc0ab8b, 0.25, 0.518, 0.056, 0.973)
    }
  // Narrow overhead service lines between the facades.
  bankID(203, 'wire')
  for (let k = -2; k <= 2; k++) {
    let off = k * 0.088
    sag(
      xing(-19, 6.516 + off, 0.597 + off),
      xing(12.726, 7.16 + off, 0.711 + off),
      0.799 + 0.164 * cos(k),
      0.016,
    )
    sag(xing(12.726, 7.158 + off, 0.713 + off), xing(3.06, 7.27 + off, 10.04), 0.619 + 0.092 * sin(k), 0.017)
    sag(
      xing(-6.73, 5.97 + off, 0.52 + off),
      xing(-6.847, 5.841 + off, 10.1),
      0.484 + 0.128 * sin(k * 47),
      0.011,
    )
  }
  geometrySeed.seed = old
}

export function buildXinguan() {
  alleyWalls()
}

export { xing }
