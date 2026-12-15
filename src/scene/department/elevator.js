import {
  Fwd,
  bankID,
  bar,
  bx,
  cap,
  cos,
  ell,
  face,
  mechanize,
  PI,
  sin,
  source,
  V,
  metal,
  stone,
  solid,
} from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { textSign, whiteTile, roadRail, sheet, rubberMat } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import {
  aggregate,
  hansom,
  apricot,
  agedDial,
  satin,
  bakelite,
  callBead,
} from '../../materials/department.js'
import { STORE, LIFT } from '../../shared/department.js'
import { hall } from './layout.js'
import { oldLime } from '../architecture/window-frame.js'

// 1989 replacement car inside the older ornamental reveal. Two serving floors.
// The doors, arch and car are separate meshes; matching shader actions 20–23
// translate along the true local axes, including the cabin trim and buttons.
const gauge = 0x835c32,
  offwhite = 0xd6c8a1,
  slate = 0x48635d,
  iron = 0x403f38
const f = Fwd(hall, LIFT.x, LIFT.front)
const H = STORE.level1,
  A = LIFT.door,
  B = LIFT.half
const width = 2 * B,
  depth = LIFT.front - LIFT.back
const up = V(0, 1, 0),
  dx = V(cos(f.a), 0, -sin(f.a))
function elevatorScroll(g, x, y, z, w, h, sign, pattern) {
  const curl = pattern
    ? [
        [-0.04, 0.03],
        [-0.48, 0.17],
        [-0.8, 0.39],
        [-0.69, 0.523],
        [-0.44, 0.479],
        [-0.42, 0.364],
        [-0.55, 0.337],
        [-0.601, 0.37],
      ]
    : [
        [0, 0.02],
        [-0.12, 0.194],
        [-0.668, 0.15],
        [-0.877, 0.322],
        [-0.701, 0.575],
        [-0.39, 0.498],
        [-0.406, 0.318],
        [-0.533, 0.367],
      ]
  const pts = curl.map(([u, v]) => g(x + u * w * sign, y + v * h, z))
  splineTube(pts, 0.014, 0xb69156, hansom, 18, 6)
}
function indicator(g, y) {
  bx(g, 0, y, 0.181, 0.892, 0.34, 0.189, 0x4d3529, wood, true)
  bx(g, 0, y, 0.279, 0.778, 0.274, 0.039, 0xc1aa6b, hansom, true)
  bx(g, 0, y, 0.308, 0.704, 0.22, 0.031, 0x201e17, solid, true)
  for (let j = 0; j < 2; j++) {
    const x = (j - 0.5) * 0.296,
      m = j ? 0x0000ff : 0xff0000
    for (let [u, v, w, h] of j
      ? [
          [0, 0.068, 0.079, 0.014],
          [0.04, 0.036, 0.014, 0.074],
          [0, 0, 0.088, 0.013],
          [-0.04, -0.036, 0.014, 0.069],
          [0, -0.071, 0.089, 0.014],
        ]
      : [
          [0.015, 0, 0.014, 0.152],
          [0, 0.055, 0.024, 0.015],
        ])
      bx(g, x + u, y + v, 0.33, w, h, 0.014, m, agedDial)
    for (let s of [-1, 1])
      ell(g(s * 0.356, y + 0.096 * (2 * j - 1), 0.311), 0.008, 0.008, 0.008, gauge, hansom)
  }
}
function callBox(g, x, y, z, which) {
  const plate = Fwd(g, x, z)
  bx(plate, 0, y, 0, 0.173, 0.418, 0.046, 0x504b3b, roadRail, true)
  bx(plate, 0, y, 0.033, 0.149, 0.394, 0.033, 0xbdac81, hansom, true)
  const k = which ? -1 : 1
  for (let s of [-1, 1]) {
    for (let a of [-1, 1]) ell(plate(0.056 * s, y + 0.177 * a, 0.052), 0.007, 0.007, 0.005, 0x46362a, metal)
    bar(plate, 0.04 * s, y + 0.092 - 0.025 * k, 0.061, 0, y + 0.092 + 0.026 * k, 0.061, 0.007, iron, metal, 6)
  }
  for (let [r, z0, z1, c, mat] of [
    [0.052, 0.045, 0.074, 0x302924, rubberMat],
    [0.045, 0.066, 0.084, 0xd4bb85, hansom],
    [0.033, 0.084, 0.093, 0xe3a561, callBead],
  ])
    cap(plate, 0, y - 0.042, z0, 0, y - 0.042, z1, r, r, c, mat, 20)
}
function landing(base, index) {
  const g = f
  // Stepped jambs, glazed pilasters and different relief on the two floors.
  for (let s of [-1, 1]) {
    bx(g, s * 1.312, base + 1.964, -0.018, 1.332, 3.929, 0.167, 0xbeb392, aggregate)
    bx(g, s * 1.733, base + 1.53, 0.084, 0.413, 3.096, 0.271, 0xc3ad85, oldLime)
    bx(g, s * 1.733, base + 0.279, 0.191, 0.542, 0.542, 0.312, slate, aggregate)
    for (let k = -2; k <= 2; k++) {
      cap(
        g,
        s * 1.733 + 0.061 * k,
        base + 0.531,
        0.218,
        s * 1.733 + 0.061 * k,
        base + 2.857,
        0.218,
        0.024,
        0.023,
        0xdbc7a2,
        oldLime,
        10,
      )
    }
    for (let [h, w, d, c] of [
      [0.521, 0.552, 0.118, gauge],
      [0.609, 0.461, 0.074, offwhite],
      [2.829, 0.435, 0.093, offwhite],
      [2.92, 0.505, 0.103, slate],
      [3.021, 0.604, 0.114, offwhite],
    ])
      bx(g, s * 1.733, base + h, 0.231, w, d, 0.231, c, h === 0.521 ? hansom : aggregate)
    let x = s * 1.106
    bx(g, x, base + 1.48, 0.095, 0.699, 2.906, 0.096, index ? 0x794438 : 0x30514a, whiteTile)
    for (let n = -2; n <= 2; n++)
      bx(g, x + n * 0.129, base + 1.47, 0.158, 0.013, 2.855, 0.021, 0xa68347, hansom)
    for (let y = 0; y < 7; y++) {
      const Y = base + 0.241 + y * 0.404
      bx(g, x, Y, 0.169, 0.659, 0.015, 0.021, gauge, hansom)
      for (let h of [-1, 1]) elevatorScroll(g, x, Y + 0.013, 0.182, 0.289, 0.59, h, index)
      ell(g(x, Y + 0.192, 0.181), 0.035, 0.034, 0.017, 0xc89448, hansom, g.a)
    }
    for (let d of [0.659, 0.721, 1.469]) {
      bx(g, s * d, base + 1.347, 0.091, 0.058, 2.719, 0.248, 0x7a5934, hansom)
      bx(g, s * (d + 0.016), base + 1.347, 0.216, 0.013, 2.714, 0.019, 0xd1ab69, hansom)
    }
  }
  bx(g, 0, base + 3.116, -0.028, 1.475, 1.858, 0.141, 0x9f9170, aggregate)
  bx(g, 0, base + 2.298, 0.117, 1.432, 0.191, 0.198, 0x967341, hansom)
  bx(g, 0, base + 2.697, 0.137, 1.476, 0.597, 0.146, index ? 0x6f4739 : 0x30524e, whiteTile)
  for (let k = -6; k <= 6; k++) bx(g, k * 0.11, base + 2.667, 0.226, 0.018, 0.481, 0.042, 0x966f45, hansom)
  for (let [a, w, h, c] of [
    [3.104, 4.29, 0.116, offwhite],
    [3.217, 4.056, 0.113, 0x986c41],
    [3.318, 4.321, 0.129, offwhite],
    [3.415, 4.439, 0.076, 0x845b39],
  ])
    bx(g, 0, base + a, 0.171, w, h, 0.393, c, aggregate)
  for (let s of [-1, 1])
    for (let j = 0; j < 6; j++)
      elevatorScroll(g, s * (0.151 + j * 0.22), base + 2.906, 0.227, 0.181, 0.273, s, index)
  indicator(g, base + 2.654)
  callBox(g, 1.103, base + 1.218, 0.231, index)
  for (let s of [-1, 1]) {
    const moving = mechanize(g(0, base, 0), dx, s * (A + 0.038), 20 + index)
    const c = s * A * 0.5
    bx(g, c, base + 1.112, 0.005, A - 0.004, 2.219, 0.059, 0x878983, satin)
    bx(g, c, base + 1.13, 0.038, A - 0.029, 2.147, 0.011, 0xa9a9a0, satin)
    bx(g, s * 0.011, base + 1.106, 0.034, 0.014, 2.193, 0.017, 0x423e31, roadRail)
    for (let a of [0.066, 2.114]) bx(g, c, base + a, 0.052, A - 0.074, 0.027, 0.013, 0x7e7868, hansom)
    moving()
  }
  bx(g, 0, base + 0.013, 0.043, 1.394, 0.029, 0.284, 0xa69675, metal)
  for (let d of [0.027, 0.065, 0.107, 0.143])
    bx(g, 0, base + 0.031, d, 1.369, 0.006, 0.011, 0x493e30, roadRail)
  let words = textSign(
    index ? '贰楼　针织玩具' : '壹楼　日用百货',
    '#412d20',
    '#e6be81',
    'Swatow Song',
    'small',
  )
  bx(g, 0, base + 3.718, 0.154, 1.786, 0.344, 0.067, 0xa47b40, hansom)
  face(g, 0, base + 3.718, 0.192, 1.746, 0.296, words)
  source(g(0, base + 2.877, 0.983), 0xffdbac, 4.39, 5.073, 'tube')
}
function cabin() {
  const g = f
  const moving = mechanize(g(0, H, 0), up, LIFT.travel, 22)
  bx(g, 0, H - 0.029, -depth / 2 - 0.05, width + 0.024, 0.091, depth - 0.071, 0x7b756b, aggregate)
  for (let s of [-1, 1]) {
    bx(g, s * B, H + 1.295, -depth / 2 - 0.065, 0.077, 2.635, depth - 0.162, 0x91816b, metal)
    for (let k = 0; k < 4; k++) {
      let z = -(k + 0.5) * 0.528 - 0.154
      bx(g, s * (B - 0.057), H + 1.29, z, 0.031, 2.382, 0.517, 0xb59573, wood)
      bx(g, s * (B - 0.074), H + 1.291, z, 0.013, 2.293, 0.461, 0x6c4a34, wood)
    }
    bx(g, s * (B - 0.094), H + 0.124, -1.25, 0.04, 0.21, 2.127, 0x4e493f, roadRail)
    bar(g, s * 0.865, H + 0.923, -0.412, s * 0.865, H + 0.923, -2.077, 0.028, 0xdbcead, hansom, 16)
    for (let z of [-0.504, -1.963])
      bar(g, s * 0.856, H + 0.923, z, s * B, H + 0.923, z, 0.023, 0xb79967, hansom)
    bx(g, s * (A + 0.201), H + 1.266, -0.193, 0.416, 2.532, 0.069, 0x978e7c, satin)
  }
  bx(g, 0, H + 1.265, -depth, 0.061 + width, 2.524, 0.066, 0x805d41, wood)
  for (let n = -2; n <= 2; n++) {
    bx(g, n * 0.385, H + 1.262, 0.041 - depth, 0.368, 2.342, 0.052, 0x805d42, wood)
    bx(g, n * 0.385, H + 1.254, 0.077 - depth, 0.288, 2.221, 0.028, 0x967050, wood)
  }
  bar(g, -0.861, H + 0.929, 0.165 - depth, 0.861, H + 0.929, 0.165 - depth, 0.027, 0xc09e66, hansom, 16)
  bx(g, 0, H + 2.422, -1.144, width, 0.179, depth, offwhite, sheet)
  bx(g, 0, H + 2.318, -1.164, 1.641, 0.091, 1.611, 0x8c825b, hansom)
  for (let k = -1; k <= 1; k++) bx(g, k * 0.509, H + 2.251, -1.164, 0.481, 0.048, 1.524, 0xffebcd, apricot)
  // Cabin call strip is mounted on the right-hand return, visible when facing the exit.
  const panel = Fwd(g, 0.818, -0.241, PI)
  bx(panel, 0, H + 1.312, 0, 0.211, 0.713, 0.037, 0x80715d, hansom)
  for (let k = 0; k < 5; k++) {
    const y = H + 1.066 + k * 0.122,
      number = k < 3 ? ['开 门', '关 门', '警 铃'][k] : String(k - 2)
    const mark = textSign(number, '#c5ae77', '#282520', 'Swatow Song', 'plain')
    const lit = k >= 3 ? agedDial : bakelite
    face(panel, -0.046, y, 0.021, 0.081, 0.05, mark)
    cap(panel, 0.043, y, 0.019, 0.043, y, 0.027, 0.039, 0.037, 0x4d3d2c, hansom, 24)
    cap(panel, 0.043, y, 0.027, 0.043, y, 0.035, 0.033, 0.031, 0x1e2927, rubberMat, 21)
    cap(
      panel,
      0.043,
      y,
      0.035,
      0.043,
      y,
      0.041,
      0.021,
      0.019,
      k === 3 ? 0xff0000 : k === 4 ? 0x0000ff : 0xc2b888,
      lit,
      20,
    )
  }
  bx(g, 0, H + 2.218, -0.186, 1.716, 0.102, 0.097, 0xb4aa8d, satin)
  const trim = Fwd(g, 0, -0.235, PI)
  bx(trim, 0, H + 2.204, 0.02, 0.411, 0.112, 0.044, 0x3e342c, bakelite, true)
  face(
    trim,
    0,
    H + 2.204,
    0.044,
    0.377,
    0.092,
    textSign('限乘  8 人', '#332922', '#f6e3ae', 'Swatow Song', 'small'),
  )
  const notice = Fwd(g, -0.811, -0.249, PI)
  bx(notice, 0, H + 1.504, 0, 0.254, 0.323, 0.029, 0x855b39, hansom)
  face(
    notice,
    0,
    H + 1.504,
    0.017,
    0.233,
    0.299,
    textSign('乘梯须知\n先下后上\n请勿倚门\n爱护公物', '#d4ccaf', '#472c22', 'Swatow Song', 'card'),
  )
  moving()
  for (let s of [-1, 1]) {
    const close = mechanize(g(0, H, 0), dx, s * (A + 0.048), 23)
    bx(g, (s * A) / 2, H + 1.114, -0.135, A - 0.005, 2.273, 0.043, 0xaaa695, satin)
    bx(g, s * 0.009, H + 1.114, -0.164, 0.011, 2.207, 0.029, 0x493727, rubberMat)
    close()
  }
}
export function buildElevator() {
  bankID(106, 'department')
  for (let s of [-1, 1]) {
    bx(f, 1.836 * s, 4.222, -1.771, 0.327, 8.436, 3.411, 0xbeb49c, oldLime)
    bx(f, 1.248 * s, 4.238, -1.738, 0.106, 8.456, 2.615, 0x393532, roadRail)
  }
  bx(f, 0, 4.266, -2.64, 2.584, 8.391, 0.163, 0x332e2a, stone)
  landing(STORE.level1, 0)
  landing(STORE.level2, 1)
  cabin()
  for (let h of [STORE.level1, STORE.level2]) source(f(0, h + 2.028, -1.243), 0xffe0b5, 2.314, 3.645, 'tube')
}
