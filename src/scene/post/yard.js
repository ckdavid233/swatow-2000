import {
  Fwd,
  PI,
  bankID,
  bar,
  block,
  bx,
  cap,
  contact,
  exclude,
  face,
  grain,
  metal,
  min,
  pick,
  sin,
  source,
} from '../core/geometry.js'
import { bicycleChrome, bikeLacquer, circularStrip, giltMetal, windowDark } from '../core/lettering.js'
import { wheelRing } from '../props/utensils.js'
import { board, dimLight, roadRail, rubberMat, tarp, textSign } from '../core/signs.js'
import { agedWall, wood } from '../../materials/arcade.js'
import { postalPaper } from './counter.js'
import { treeSpot } from '../streets/furniture.js'
import { banyan } from '../architecture/canopy.js'
import { sculptedStone } from '../architecture/steps.js'
import { microVan } from '../vehicles/microvan.js'
import { bike } from '../vehicles/bicycles.js'
import { flared, office, poAsh, poBrown, poGranite, postWoodWindow } from './masonry.js'
import { porcelain } from '../../materials/tableware.js'
import { pressed } from '../core/rounded.js'
import { scratchLine } from '../core/metalwork.js'

// A delivery lay-by, cylindrical collection box, two bicycles and the outer
// street of the post office. Distant blocks follow the general street axes;
// they are not presented as a survey of each individual facade.
function postalBox(f, u, v, a) {
  let b = Fwd(f, u, v, a),
    z = 0.111,
    C = 0x227052,
    band = 0xc4a550
  flared(
    b,
    0,
    z,
    0,
    [
      [0, 0.283],
      [0.037, 0.291],
      [0.062, 0.278],
      [0.093, 0.264],
      [0.103, 0.237],
      [0.234, 0.232],
      [0.245, 0.247],
      [0.273, 0.254],
      [0.283, 0.228],
      [1.047, 0.234],
      [1.082, 0.249],
      [1.094, 0.243],
      [1.291, 0.246],
      [1.324, 0.258],
      [1.351, 0.271],
      [1.382, 0.282],
      [1.404, 0.253],
      [1.421, 0.187],
      [1.46, 0.11],
      [1.47, 0],
    ],
    C,
    bikeLacquer,
    54,
  )
  for (let [h, R, t] of [
    [0.098, 0.242, 0.011],
    [0.28, 0.242, 0.012],
    [1.084, 0.243, 0.015],
    [1.299, 0.251, 0.014],
    [1.377, 0.275, 0.008],
  ])
    wheelRing(b, 0, z + h, 0, R, t, band, bicycleChrome, 43, 7)
  for (let s of [-1, 1]) {
    let g = Fwd(b, 0, 0, s === 1 ? 0 : PI)
    pressed(g, 0, 1.307, 0.236, 0.327, 0.143, 0.071, 0.017, 0x18533f, bikeLacquer, 2)
    bx(g, 0, 1.304, 0.273, 0.275, 0.064, 0.012, 0x161914, roadRail)
    bx(g, 0, 1.342, 0.298, 0.286, 0.008, 0.038, 0x93774a, metal)
    bar(g, -0.127, 1.285, 0.277, 0.127, 1.285, 0.277, 0.008, band, bicycleChrome, 8)
    bx(g, 0, 1.07, 0.23, 0.212, 0.132, 0.019, 0x644e38, metal)
    face(
      g,
      0,
      1.066,
      0.242,
      0.206,
      0.124,
      textSign('取信时间\n每日两次', '#e3d0ab', '#2d4b36', 'Swatow Song', 'card'),
    )
    face(
      g,
      0,
      0.927,
      0.235,
      0.172,
      0.04,
      textSign('中 国 邮 政', '#265944', '#e6c276', 'Swatow Hei', 'plain'),
    )
    let k = Fwd(g, 0.037, 0.014)
    for (let j = -1; j <= 1; j++) bx(k, 0, 0.727 + 0.028 * j, 0.228, 0.149, 0.012, 0.016, 0xdcc174, giltMetal)
    for (let t of [-1, 1])
      bar(
        k,
        -0.109,
        0.723 + 0.026 * t,
        0.214,
        -0.019,
        0.627 + 0.093 * t,
        0.234,
        0.008,
        0xe1c778,
        giltMetal,
        7,
      )
    for (let t of [-1, 1]) bar(g, t * 0.109, 0.496, 0.214, t * 0.109, 0.849, 0.214, 0.007, 0x0f473a, metal, 6)
    cap(g, 0.078, 0.524, 0.217, 0.078, 0.524, 0.243, 0.019, 0.024, 0xb29261, bicycleChrome, 11)
    for (let j = 0; j < 3; j++)
      circularStrip(
        g,
        0.078,
        0.526,
        0.243,
        0.012 + j * 0.0014,
        0.014 + j * 0.0016,
        0.0012,
        0x462d1b,
        roadRail,
        10,
        4,
      )
  }
  exclude(b, 0.497, 0.514)
  contact(b(0, z + 0.006, 0), 1.049, 0.954, b.a, 0.804)
}
function backBlock(g, W, H, d, m = 0, n = 5, floors = 3) {
  const color = [0xd6cfc0, 0xb89771, 0xbbb1a0, 0xd6c298][m]
  bx(g, 0, H * 0.5, -d * 0.5 - 0.124, W, H, d, color, m == 1 ? agedWall : poGranite)
  for (let j = 0; j <= n; j++) {
    let x = W * (j / n - 0.5)
    bx(g, x, H * 0.5, 0.02, m === 2 ? 0.503 : 0.322, H + 0.186, 0.376, 0xbdb3a0, agedWall)
  }
  for (let i = 0; i < floors; i++) {
    let h = H / floors,
      y = h * (i + 0.5),
      w = W / n
    bx(g, 0, i * h + 0.26, 0.053, W + 0.18, 0.183, 0.587, color, agedWall)
    for (let j = 0; j < n; j++) {
      let X = (j + 0.5 - n * 0.5) * w,
        sz = min(w * 0.623, 3.01),
        h1 = h * (i ? 0.534 : 0.713)
      let dark = pick([0x475358, 0x463a2c, 0x343f38, 0x2c3333])
      bx(g, X, y, -0.051, sz, h1, 0.182, dark, (i + j) % 7 === 0 ? dimLight : windowDark)
      for (let s of [-1, 1]) {
        bx(g, X + 0.5 * sz * s, y, 0.043, 0.109, h1 + 0.344, 0.182, poAsh, grain)
        bx(g, X, y + s * h1 * 0.5, 0.044, sz + 0.423, 0.129, 0.21, poAsh, grain)
      }
      for (let k = -1; k <= 1; k++) bx(g, X + sz * 0.245 * k, y, 0.061, 0.051, h1, 0.081, dark, wood)
      bx(g, X, y + h1 * 0.137, 0.062, sz, 0.068, 0.076, poBrown, wood)
      if (m === 1 || m === 3) {
        let U = Fwd(g, X, y * 0.001)
        bx(U, 0, y - h1 * 0.5, 0.421, sz + 0.636, 0.156, 1.14, poAsh, agedWall)
        if (i) {
          bx(U, 0, y - h1 * 0.5 + 0.753, 0.881, sz + 0.504, 0.069, 0.113, 0x5f6553, metal)
          for (let k = -4; k <= 4; k++)
            bx(U, ((sz + 0.376) * k) / 8, y - h1 * 0.5 + 0.409, 0.879, 0.042, 0.734, 0.047, 0x4a453b, metal)
        }
      }
    }
  }
  for (let [s, w, h, b] of [
    [0.173, 0.252, 0.353, 0.081],
    [0.381, 0.476, 0.106, 0.057],
    [0.449, 0.298, 0.076, 0.213],
  ])
    bx(g, 0, H + s, b, W + w, h, w + 0.468, poAsh, agedWall)
}
function backRoofs() {
  const f = office
  bankID(107, 'outer-facades')
  // The discontinuities leave street openings towards Juping, Waima and Yongping.
  for (let row of [
    [-22.91, -13.724, 0.003, 15.223, 13.231, 26, 3, 5, 3],
    [-5.413, -44.799, -0.054, 24.011, 14, 6, 1, 6, 4],
    [-36.228, 8.68, PI * 0.5, 18.698, 14.728, 12, 2, 5, 4],
    [-36.09, 31.715, 1.581, 22.893, 18.6, 16, 3, 6, 5],
    [-51.33, -17.546, 1.57, 25.132, 13.038, 7, 1, 6, 3],
    [40.813, 1.413, -1.426, 27.973, 16.197, 13, 2, 6, 4],
    [45.433, -24.337, -1.357, 20.314, 17.4, 8, 3, 5, 4],
    [28.915, 28.114, -2.024, 20.872, 14.663, 8, 1, 5, 4],
    [21.344, 54.708, PI, 15.926, 10.891, 12, 1, 4, 3],
    [-23.011, 57.733, PI, 12.057, 12.1, 9, 0, 3, 3],
    [-45.181, 55.5, PI, 19.776, 13.499, 10, 3, 5, 4],
    [2.966, -63.559, 0.002, 27.659, 24.216, 9.47, 0, 7, 6],
  ]) {
    let [x, z, a, ...etc] = row
    backBlock(Fwd(f, x, z, a), ...etc)
  }
  // Low forecourt annex for selling envelopes and stamps.
  let g = Fwd(f, -17.613, 2.712, 1.151)
  bx(g, 0, 1.684, -2.372, 6.914, 3.281, 4.822, 0xc9b596, agedWall)
  bx(g, 0, 3.37, -1.736, 7.063, 0.227, 6.078, poAsh, agedWall)
  for (let x of [-2.144, 0.121, 2.117]) postWoodWindow(g, x, 1.721, 0.117, 1.734, 1.794, 1)
  for (let j = 0; j < 11; j++)
    bx(g, -1.892 + j * 0.354, 1.357, 0.244, 0.093, 0.101, 0.032, j % 3 ? 0xb8a377 : 0xab6642, postalPaper)
  board(
    g,
    0,
    2.923,
    0.472,
    5.971,
    0.526,
    '邮 票　　信 封　　明 信 片',
    '#355345',
    '#efe4be',
    'Swatow Hei',
    'plain',
  )
  tarp(g, 6.237, 1.367, 2.641, 2.331, 0.365, 0x365444, 0x597463, 19, 0.203)
  exclude(g, 7.03, 4.923, 0, -2.476)
  source(g(0.172, 2.21, 0.814), 0xffd08a, 2.947, 4.08, 'shop')
  bankID(301, 'trees')
  for (let [u, v, h] of [
    [-11.916, 6.319, 9.536],
    [-22.246, 21.141, 11.462],
    [19.681, -2.617, 9.491],
    [20.767, -11.242, 10.1],
    [14.676, 15.799, 7.032],
    [-11.533, 35.681, 9.616],
    [-27.122, -4.119, 12.321],
    [-34.35, 28.642, 9.322],
    [38.788, 17.14, 11.431],
  ]) {
    let P = f(u, 0, v)
    if (u === -11.916) treeSpot(P.x, P.z, h, 1.057)
    else banyan(P.x, P.z, h)
  }
  bankID(202, 'post-wires')
  // The drop cable goes along the side instead of crossing the pediment.
  for (let i of [-1, 1]) {
    let u = i < 0 ? -16.421 : 17.117
    for (let k = 0; k < 3; k++) {
      let v = 10.321 - 19.17 * k + 3 * i
      cap(f, u, 0.017, v, u, 9.633, v, 0.144, 0.087, 0xad9c80, sculptedStone, 12)
      for (let h of [8.329, 9.079]) {
        bx(f, u, h, v, 2.26, 0.129, 0.138, 0x57432d, wood)
        for (let j of [-1, 0, 1]) {
          let x = u + j * 0.899
          cap(f, x, h, v, x, h + 0.249, v, 0.043, 0.067, 0x594634, metal, 8)
          cap(f, x, h + 0.141, v, x, h + 0.244, v, 0.101, 0.073, 0x6a5334, porcelain, 9)
          if (k < 2)
            scratchLine(
              30,
              (t) => f(x + 0.006 * t, h + 0.263 - 0.52 * sin(t * PI), v - 19.17 * t),
              0.0091,
              0x241f16,
              rubberMat,
              5,
            )
        }
      }
      let P = f(u, 0, v)
      block(P.x, P.z, 0.23)
    }
  }
  bankID(404, 'collection-box')
  postalBox(f, 6.011, 4.489, -0.408)
  // Rack and pair of roadsters, at the actual height of the square.
  let A = Fwd(f, -7.94, 2.467, 0.114)
  for (let s of [-1, 1]) {
    let p = A(0, 0, s * 0.514)
    bike(p.x, p.z, A.a + 0.334 * s, s < 0 ? 0x2c654b : 0x234339, 0.114, false, s < 0 ? 0 : 2, 0.126 * s, true)
  }
  for (let x of [-9.534, -6.29]) {
    bar(f, x, 0.127, 2.387, x, 0.814, 2.387, 0.026, 0x706c5f, metal)
    cap(f, x, 0.112, 2.387, x, 0.147, 2.387, 0.069, 0.063, 0x595046, metal, 10)
  }
  bar(f, -9.534, 0.814, 2.387, -6.29, 0.814, 2.387, 0.026, 0x938469, metal)
  for (let [u, v, a] of [
    [-4.112, 10.748, -0.116],
    [-8.716, 12.769, 0.019],
  ]) {
    let g = Fwd(f, u, v, a)
    let Seat = 0x8e6442
    for (let s of [-1, 1]) {
      bx(g, s * 0.671, 0.321, 0, 0.207, 0.446, 0.393, 0xb6ada0, sculptedStone)
      for (let i of [-1, 1]) bx(g, s * 0.671, 0.172, i * 0.167, 0.293, 0.094, 0.177, 0x948679, sculptedStone)
    }
    for (let i = -2; i <= 2; i++) bx(g, 0.004, 0.558, i * 0.087, 1.848, 0.084, 0.078, Seat, wood)
    exclude(g, 1.858, 0.473)
    contact(g(0, 0.12, 0), 2.251, 1.194, g.a, 0.541)
  }
  microVan(Fwd(f, 9.94, 8.763, -1.271), true)
}

export function buildPostYard() {
  backRoofs()
}
