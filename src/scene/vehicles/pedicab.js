import {
  Fwd,
  PI,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  exclude,
  face,
  frame,
  getMaterial,
  mechanize,
  metal,
  mix,
  phase,
  rod,
  section,
  sin,
  sm,
  surface,
  tau,
} from '../core/geometry.js'
import { bicycleChrome, bikeLacquer } from '../core/lettering.js'
import { roadWheel, wornSaddle } from './bicycles.js'
import { cork, roadRail, rubberMat, textSign } from '../core/signs.js'
import { lathe } from '../props/utensils.js'
import { oldPlate } from './drivetrain.js'
import { vinylOld } from '../shops/barber.js'
import { wood } from '../../materials/arcade.js'
import { oldEnamel } from '../../materials/tableware.js'
import { pressed } from '../core/rounded.js'
import { bentRack, scratchLine } from '../core/metalwork.js'

// Shantou pedal taxi. Original tubular construction from two street views.
// The pedal axle and rear jackshaft are connected at the tooth pitch circles.
// One of the oilcloth hoods is folded, showing the red lining and hinges.
const taxiHood = getMaterial('waxcloth'),
  rickBlue = 0x487995
function trikeDrive(F, B, C, passenger = 1) {
  const wire = 0xb9b5a4,
    dark = 0x272925,
    brass = 0xb4954d,
    steel = 0x776f5c
  const fw = 0.944,
    rw = -0.941,
    rr = 0.337,
    fwY = 0.349
  const bracket = 0.267,
    cy = 0.315,
    X = 0.072
  const tube = (f, a, b, d, c = C, m = bikeLacquer, n = 10) => rod(f(...a), f(...b), d, c, m, 1, n)
  roadWheel(B, fw, fwY, 0, 0.348, 0.0256, 36, true, C, 1, true)
  // Twin top tubes, forward gussets and saddle clamp.
  let joint = [0.144, 0.806, 0],
    head = [0.769, 0.832, 0],
    low = [0.818, 0.705, 0]
  tube(F, [bracket, cy, 0], joint, 0.0189)
  tube(F, [bracket, cy, 0], low, 0.0226)
  tube(B, [0.823, 0.684, 0], [0.752, 0.885, 0], 0.0247)
  tube(F, joint, head, 0.0164)
  tube(F, [0.162, 0.729, 0], [0.795, 0.76, 0], 0.0142)
  tube(F, [0.325, 0.811, 0], [0.366, 0.744, 0], 0.0091)
  tube(F, [0.688, 0.829, 0], [0.707, 0.749, 0], 0.0091)
  tube(F, [0.149, 0.787, 0], [0.125, 0.91, 0], 0.0141, wire, bicycleChrome)
  tube(F, [0.151, 0.789, 0], [0.148, 0.837, 0], 0.0232, dark, metal)
  tube(F, [0.199, 0.794, 0], [0.239, 0.804, 0], 0.0173, brass, bicycleChrome)
  for (let j of [-1, 1]) {
    bentRack(
      B,
      [
        [fw, fwY, 0.058 * j],
        [0.893, 0.439, 0.059 * j],
        [0.844, 0.613, 0.042 * j],
        [0.815, 0.699, 0.019 * j],
      ],
      0.0137,
      C,
      bikeLacquer,
      15,
      10,
    )
    bar(B, 0.838, 0.707, 0.057 * j, 0.801, 0.735, 0.021 * j, 0.0168, wire, bicycleChrome, 8)
    bar(B, 0.91, 0.387, 0.072 * j, 0.923, 0.395, 0.027 * j, 0.0072, steel, metal)
    // Front brake caliper with radial pull rod and rubber blocks.
    bentRack(
      B,
      [
        [0.838, 0.727, 0.023 * j],
        [0.856, 0.691, 0.061 * j],
        [0.85, 0.64, 0.065 * j],
        [0.849, 0.631, 0.026 * j],
      ],
      0.0085,
      steel,
      bicycleChrome,
      11,
      7,
    )
    bar(B, 0.817, 0.621, 0.019 * j, 0.877, 0.64, 0.019 * j, 0.0096, 0x332e27, rubberMat, 8)
    bar(B, 0.842, 0.64, 0.058 * j, 0.842, 0.64, 0.033 * j, 0.009, 0x9b937f, bicycleChrome, 6)
    tube(F, [bracket, cy, 0.033 * j], [-0.017, 0.356, 0.086 * j], 0.0186)
    tube(F, [-0.017, 0.356, 0.087 * j], [rw - 0.111, 0.391, 0.394 * j], 0.0191)
    tube(F, joint, [-0.257, 0.388, 0.129 * j], 0.0125)
  }
  let saddle = Fwd(F, 0.345, 0)
  wornSaddle(saddle, true, 0x483022)
  // Crank spider with open chainwheel, link rollers, twin side plates, pedals.
  bar(F, bracket, cy, -0.128, bracket, cy, 0.128, 0.027, 0x777366, bicycleChrome, 16)
  bar(F, rw, rr, -0.575, rw, rr, 0.575, 0.0215, 0x433e34, roadRail, 15)
  for (let s of [-1, 1]) {
    cap(F, rw, rr, 0.339 * s, rw, rr, 0.449 * s, 0.043, 0.043, 0x493e2c, metal, 12)
    cap(F, rw, rr, 0.362 * s, rw, rr, 0.392 * s, 0.056, 0.056, 0x594938, metal, 12)
    for (let i of [-1, 1]) bx(F, rw + i * 0.089, rr + 0.021, 0.376 * s, 0.046, 0.031, 0.039, C, metal)
  }
  for (let [x, y, R, n, teeth] of [
    [bracket, cy, 0.102, 5, 46],
    [rw, rr, 0.061, 4, 27],
  ]) {
    for (let j of [-1, 1])
      scratchLine(
        42,
        (t) => F(x + cos(tau * t) * R, y + sin(tau * t) * R, X + j * 0.0046),
        0.0069,
        steel,
        metal,
        5,
        true,
      )
    for (let j = 0; j < n; j++) {
      let a = (tau * j) / n
      bar(F, x, y, X, x + R * cos(a + 0.09), y + R * sin(a + 0.09), X, 0.0086, steel, metal, 6)
    }
    for (let j = 0; j < teeth; j++) {
      let a = (tau * j) / teeth,
        p = F(x + R * cos(a), y + R * sin(a), X),
        q = F(x + (R + 0.009) * cos(a), y + (R + 0.009) * sin(a), X)
      rod(p, q, 0.0031, 0x8b8171, metal, 0.76, 5)
    }
  }
  for (let s of [-1, 1]) {
    let at = (k, z = 0) =>
      F(mix(rw, bracket, k), mix(rr + 0.065 * s, cy + 0.105 * s, k) - 0.011 * (1 - s) * sin(k * PI), X + z)
    scratchLine(27, (u) => at(u), 0.0057, 0x302a25, metal)
    for (let j = 0; j < 76; j++) {
      let t = (j + 0.5) / 76
      rod(at(t, -0.0063), at(t, 0.0063), 0.0039, 0x71624a, metal, 1, 5)
      if (j % 2 === 0) rod(at(t, -0.0061), at(t + 1 / 76, -0.0061), 0.0034, 0x8d7e60, metal, 1, 4)
    }
    let a = 0.644 + PI * (s > 0 ? 1 : 0),
      x = bracket + 0.177 * cos(a),
      y = cy + 0.177 * sin(a),
      z = 0.122 * s
    cap(F, bracket, cy, z, x, y, z, 0.014, 0.0097, 0xb2aa95, bicycleChrome, 9)
    bar(F, x, y, z, x, y, z + 0.117 * s, 0.01, wire, bicycleChrome, 8)
    for (let j of [-1, 1]) {
      bx(F, x + 0.033 * j, y, z + 0.064 * s, 0.025, 0.027, 0.103, 0x3d3831, rubberMat, true)
      bx(F, x, y, z + s * (0.061 + 0.053 * j), 0.094, 0.029, 0.009, 0x8f8269, metal)
      for (let k = 0; k < 8; k++)
        bx(
          F,
          x + 0.033 * j,
          y + 0.013,
          z + (0.017 + 0.013 * k) * s,
          0.022,
          0.0039,
          0.005,
          0x5e5643,
          rubberMat,
        )
    }
    bx(F, x, y, z + 0.123 * s, 0.068, 0.016, 0.006, 0xce7829, oldEnamel)
  }
  // Lever, drum and thin truss-operated foot brake.
  cap(F, rw, rr, -0.165, rw, rr, -0.119, 0.092, 0.092, 0x77715b, metal, 16)
  bar(F, rw, rr + 0.044, -0.124, rw + 0.011, 0.223, -0.12, 0.0085, steel, metal, 6)
  bar(F, rw, 0.226, -0.118, 0.117, 0.256, -0.117, 0.0047, wire, bicycleChrome, 6)
  bar(F, 0.122, 0.251, -0.114, 0.31, 0.421, -0.088, 0.01, dark, metal, 6)
  // Steering and the brass thumb bell. All the barwork turns about the fork.
  let alloy = 0xb6b09f
  bentRack(
    B,
    [
      [0.754, 0.881, 0],
      [0.721, 0.995, 0],
      [0.72, 1.042, 0],
      [0.766, 1.081, 0],
    ],
    0.0147,
    alloy,
    bicycleChrome,
    17,
    9,
  )
  for (let s of [-1, 1]) {
    bentRack(
      B,
      [
        [0.767, 1.078, 0],
        [0.777, 1.088, 0.114 * s],
        [0.741, 1.122, 0.211 * s],
        [0.685, 1.148, 0.274 * s],
        [0.557, 1.141, 0.292 * s],
      ],
      0.0132,
      wire,
      bicycleChrome,
      21,
      10,
    )
    bar(B, 0.693, 1.146, 0.269 * s, 0.554, 1.14, 0.292 * s, 0.0196, 0x39302b, rubberMat, 9)
    bar(B, 0.691, 1.147, 0.268 * s, 0.678, 1.145, 0.272 * s, 0.0216, 0xb8ab88, bicycleChrome, 10)
    for (let j = 0; j < 11; j++)
      bar(
        B,
        0.664 - 0.0096 * j,
        1.145 - 0.0004 * j,
        s * (0.274 + 0.00163 * j),
        0.66 - 0.0096 * j,
        1.145 - 0.0004 * j,
        s * (0.274 + 0.00163 * j),
        0.0203,
        0x4b4337,
        rubberMat,
        9,
      )
    bentRack(
      B,
      [
        [0.71, 1.127, 0.253 * s],
        [0.674, 1.084, 0.258 * s],
        [0.596, 1.101, 0.274 * s],
        [0.563, 1.111, 0.285 * s],
      ],
      0.0063,
      0x948c76,
      bicycleChrome,
      13,
      7,
    )
    bentRack(
      B,
      [
        [0.703, 1.097, 0.232 * s],
        [0.781, 1.009, 0.216 * s],
        [0.949, 0.916, 0.137 * s],
        [0.884, 0.767, 0.079 * s],
        [0.834, 0.676, 0.043 * s],
      ],
      0.0044,
      0x3b3833,
      rubberMat,
      17,
      5,
    )
  }
  bar(B, 0.759, 0.872, 0, 0.75, 0.9, 0, 0.0281, 0xb9a672, bicycleChrome, 10)
  ell(B(0.806, 0.796, 0.005), 0.008, 0.031, 0.016, 0xd3bd7e, oldPlate, B.a)
  ell(B(0.814, 0.796, 0.005), 0.007, 0.023, 0.012, 0x8d382a, bikeLacquer, B.a)
  let bell = B(0.721, 1.199, 0.217)
  cap(B, 0.728, 1.129, 0.214, 0.722, 1.184, 0.217, 0.013, 0.029, 0x725b3c, metal, 10)
  lathe(
    B,
    0.721,
    1.181,
    0.217,
    [
      [0.014, 0],
      [0.038, 0.006],
      [0.039, 0.009],
      [0.037, 0.019],
      [0.031, 0.027],
      [0.022, 0.034],
      [0.011, 0.037],
      [0, 0.037],
    ],
    0xb89961,
    bicycleChrome,
    20,
  )
  cap(B, 0.721, 1.217, 0.217, 0.721, 1.224, 0.217, 0.0065, 0.0052, dark, metal, 8)
  bar(B, 0.703, 1.182, 0.224, 0.657, 1.185, 0.254, 0.0056, dark, metal, 6)
  ell(B(0.654, 1.185, 0.257), 0.012, 0.006, 0.014, 0x252220, rubberMat, B.a)
  return bell
}
function rearEmblem(F) {
  // A five-petal kapok stencil, red ruled bands and a small green registration.
  // The rear panel has a shallow, raked upper section.
  let p = (u, v, d = 0) => F(-1.209 - 0.109 * sm((v - 0.548) / 0.633) - d, v, u)
  const print = (x, y) => p(x, y, 0.0036)
  surface(15, 19, (u, v) => p((u - 0.5) * (0.852 + 0.122 * v), 0.449 + v * 0.758), bikeLacquer, 0xe2dfcc)
  for (let i of [-1, 1]) {
    scratchLine(23, (u) => p(i * (0.426 + 0.061 * u), 0.449 + 0.758 * u, 0.006), 0.0067, 0x9b8160, metal)
    for (let j = 0; j < 5; j++)
      ell(p(0.405 * i, 0.476 + 0.16 * j, 0.005), 0.0074, 0.0069, 0.0072, 0x998e74, bicycleChrome)
  }
  for (let [y, w, h, col] of [
    [1.116, 0.951, 0.039, 0x973926],
    [1.083, 0.936, 0.008, 0xb48c53],
    [0.587, 0.423, 0.033, 0xa7331c],
  ]) {
    surface(12, 4, (u, v) => print((u - 0.5) * w, y + h * (v - 0.5)), bikeLacquer, col)
    if (y < 1)
      for (let s of [-1, 1])
        surface(
          16,
          3,
          (u, v) => print(s * (w * 0.5 + 0.034 * cos(u * tau) * v), y + 0.033 * sin(u * tau) * v),
          oldEnamel,
          0xa0321f,
        )
  }
  for (let j = 0; j < 5; j++) {
    let a = (tau * j) / 5
    let center = 0.851
    let point = (u, v) => {
      let t = tau * u,
        b = 0.065 * sin(t) * v,
        l = 0.097 + 0.066 * cos(t) * v
      return print(b * cos(a) + l * sin(a), center + l * cos(a) - b * sin(a))
    }
    surface(27, 6, point, bikeLacquer, 0xae3926)
    for (let k of [-1, 0, 1]) {
      let q = a + k * 0.137
      rod(
        p(0.03 * sin(q), center + 0.03 * cos(q), 0.008),
        p(0.078 * sin(q), center + 0.078 * cos(q), 0.008),
        0.00259,
        0xe7d7ac,
        oldEnamel,
        1,
        5,
      )
      ell(p(0.082 * sin(q), center + 0.082 * cos(q), 0.01), 0.0059, 0.0057, 0.0062, 0xf1da9d, oldEnamel)
    }
  }
  surface(
    24,
    4,
    (u, v) => print(0.022 * v * sin(tau * u), 0.851 + 0.022 * v * cos(tau * u)),
    oldEnamel,
    0x95301f,
  )
  let g = Fwd(F, -1.219, 0, -PI / 2)
  pressed(g, 0, 0.322, 0, 0.342, 0.19, 0.018, 0.0069, 0x285c4a, bikeLacquer, 2)
  face(g, 0, 0.324, 0.011, 0.326, 0.158, textSign('汕 ２８６５', '#296649', '#dedbb2', 'Swatow Hei', 'plain'))
  for (let s of [-1, 1]) {
    bar(g, 0.126 * s, 0.468, -0.075, 0.126 * s, 0.376, -0.003, 0.0094, 0x594e40, metal, 6)
    cap(g, 0.136 * s, 0.394, 0.009, 0.136 * s, 0.394, 0.017, 0.0066, 0.0057, 0xb9ad83, bicycleChrome, 6)
  }
}

function pedicab(x, z, a, spread = false) {
  const saved = [phase, section]
  bankID(501, 'pedicab')
  const f = frame(x, z, a),
    front = Fwd(Fwd(f, 0.77, 0, spread ? 0.095 : -0.139), -0.77, 0)
  const C = spread ? 0x396775 : 0x5180a3,
    cream = 0xe8e4d1,
    red = 0x8d3731,
    metalC = 0x998c70
  const bell = trikeDrive(f, front, C)
  for (let s of [-1, 1]) {
    let j = 0.537 * s
    roadWheel(f, -0.941, 0.337, j, 0.332, 0.0269, 40, true, C, 1, false)
    for (let a of [0.119, 0.326, 0.518, 0.731, 0.916]) {
      let X = -0.941 + 0.36 * cos(a * PI),
        Y = 0.336 + 0.36 * sin(a * PI)
      bar(f, -0.941, 0.337, 0.473 * s, X, Y, 0.502 * s, 0.0037, 0x827d6c, bicycleChrome, 6)
    }
    // Leaf springs and chassis rail, curved horizontal running board.
    for (let k = 0; k < 3; k++)
      scratchLine(
        14,
        (t) =>
          f(
            -0.886 + (t - 0.5) * (0.704 - 0.096 * k),
            0.307 - k * 0.009 + 0.097 * (2 * t - 1) ** 2,
            0.353 * s,
          ),
        0.009,
        0x574a3e,
        roadRail,
      )
    bx(f, -0.63, 0.405, 0.411 * s, 1.157, 0.053, 0.041, C, bikeLacquer, true)
    bentRack(
      f,
      [
        [-1.2, 0.415, 0.431 * s],
        [-1.129, 0.414, 0.457 * s],
        [-0.706, 0.413, 0.457 * s],
        [-0.284, 0.412, 0.457 * s],
        [-0.125, 0.423, 0.419 * s],
        [-0.065, 0.442, 0.347 * s],
        [-0.046, 0.441, 0.266 * s],
        [-0.037, 0.441, 0.007 * s],
      ],
      0.016,
      C,
      bikeLacquer,
      27,
      9,
    )
    for (let X of [-0.68, -0.54, -0.411, -0.273, -0.144])
      ell(f(X, 0.436, 0.417 * s), 0.0051, 0.004, 0.0054, 0xb1a287, bicycleChrome)
    contact(f(-0.942, 0.006, j), 0.691, 0.223, a, 0.606)
  }
  contact(front(0.944, 0.003, 0), 0.659, 0.151, front.a, 0.789)
  contact(f(-0.691, 0.007, 0), 2.245, 1.372, a, 0.49)
  for (let j = 0; j < 9; j++) {
    let X = -1.139 + 0.123 * j
    bx(f, X, 0.419, 0, 0.12, 0.029, 0.887 - (j === 8 ? 0.216 : 0), j > 4 ? 0x63543c : 0x784f36, wood)
  }
  for (let j = -9; j <= 9; j++) bx(f, -0.447, 0.439, j * 0.043, 0.61, 0.006, 0.022, 0x393c38, rubberMat)
  for (let z of [-0.396, 0.396]) bx(f, -0.97, 0.536, z, 0.457, 0.19, 0.038, cream, bikeLacquer)
  bx(f, -0.751, 0.539, 0, 0.034, 0.196, 0.817, cream, bikeLacquer)
  bx(f, -1.161, 0.527, 0, 0.046, 0.201, 0.816, 0x72614e, wood)
  for (let j of [-1, 1]) {
    let g = Fwd(f, -0.967, 0.191 * j, 0.041 * j)
    pressed(g, 0, 0.572, 0, 0.264, 0.035, 0.249, 0.014, j < 0 ? 0x84432e : 0x80623d, wood, 2)
    for (let r of [-1, 1])
      for (let t of [-1, 1])
        cap(g, 0.108 * r, 0.433, 0.088 * t, 0.089 * r, 0.559, 0.076 * t, 0.014, 0.017, 0x8f5739, wood, 7)
    for (let t of [-1, 1]) bar(g, -0.096, 0.498, 0.087 * t, 0.092, 0.498, 0.086 * t, 0.009, 0x75502f, wood, 6)
  }
  let release = !spread ? mechanize(f(-1.117, 0.629, 0), f(0, 0, 1).sub(f(0, 0, 0)), 1.231, 6) : () => {}
  pressed(f, -0.919, 0.634, 0, 0.407, 0.035, 0.845, 0.014, 0x693b29, wood, 2)
  pressed(f, -0.907, 0.682, 0, 0.443, 0.091, 0.874, 0.041, 0x7a302c, vinylOld, 4)
  for (let i = 0; i < 9; i++)
    pressed(f, -0.927, 0.714, (i - 4) * 0.092, 0.369, 0.041, 0.092, 0.018, red, vinylOld, 2)
  for (let r of [-1, 1])
    scratchLine(
      24,
      (u) => f(-1.092 + 0.369 * u, 0.713 + 0.013 * sin(PI * u), r * 0.431),
      0.0047,
      0xc59764,
      cork,
    )
  release()
  for (let s of [-1, 1]) {
    // Curved cream cheek boards and the rolled driver's handhold.
    let cheek = (u, v, d = 0) => {
      let t = 0.5 - 0.5 * cos(u * PI),
        y = 0.444 + v * (0.375 + 0.308 * sm((t - 0.02) / 0.94) + 0.036 * sin(PI * t))
      return f(-0.635 - 0.574 * t - 0.112 * v * t, y, s * (0.426 + 0.056 * v + 0.019 * sin(v * PI) + d))
    }
    for (let a of [-0.018, 0.002]) surface(28, 12, (u, v) => cheek(u, v, a), bikeLacquer, cream)
    for (let a of [0, 1]) surface(28, 3, (u, v) => cheek(u, a, -0.018 + 0.02 * v), bikeLacquer, cream)
    scratchLine(33, (u) => cheek(u, 1, -0.01), 0.013, 0xceb88f, oldEnamel)
    scratchLine(23, (u) => cheek(u, 0.92, 0.004), 0.0061, red, bikeLacquer)
    bentRack(
      f,
      [
        [-0.618, 0.448, 0.424 * s],
        [-0.62, 0.697, 0.477 * s],
        [-0.638, 0.82, 0.485 * s],
        [-0.759, 0.884, 0.482 * s],
        [-0.879, 0.951, 0.493 * s],
      ],
      0.015,
      cream,
      bikeLacquer,
      21,
      8,
    )
    bentRack(
      f,
      [
        [-0.739, 0.837, 0.476 * s],
        [-0.751, 0.913, 0.484 * s],
        [-0.827, 0.949, 0.475 * s],
        [-0.88, 0.913, 0.458 * s],
      ],
      0.0086,
      metalC,
      bicycleChrome,
    )
    bar(f, -0.737, 0.792, s * 0.481, -0.676, 0.785, s * 0.481, 0.0135, 0xb63b27, bikeLacquer, 7)
    bar(f, -0.804, 0.806, s * 0.49, -0.764, 0.794, s * 0.49, 0.0162, 0xb63b27, bikeLacquer, 7)
    cap(f, -1.009, 0.899, 0.456 * s, -1.009, 0.899, 0.522 * s, 0.031, 0.037, 0x807052, metal, 12)
    cap(f, -1.009, 0.899, 0.519 * s, -1.009, 0.899, 0.537 * s, 0.019, 0.016, metalC, bicycleChrome, 6)
    bentRack(
      f,
      [
        [-0.102, 0.415, 0.299 * s],
        [-0.069, 0.641, 0.262 * s],
        [0.008, 0.692, 0.239 * s],
        [0.09, 0.819, 0.103 * s],
        [0.142, 0.821, 0],
      ],
      0.0137,
      C,
      bikeLacquer,
      21,
      8,
    )
  }
  for (let i = 0; i < 11; i++) {
    let j = (i - 5) / 5,
      h = 0.409 - 0.026 * j * j
    const pt = (u, t) =>
      f(
        -1.162 - 0.117 * t + 0.037 * sin(PI * u) + 0.027 * j * j,
        0.698 + h * t,
        (i - 5) * 0.077 + 0.077 * (u - 0.5),
      )
    surface(9, 9, pt, vinylOld, i % 3 ? 0x7c332a : 0x853a2f)
    for (let y of [0.178, 0.606]) ell(pt(0.796, y), 0.0065, 0.0081, 0.008, 0x874132, vinylOld)
  }
  pressed(f, -1.277, 1.106, 0, 0.096, 0.093, 0.943, 0.044, red, vinylOld, 4)
  rearEmblem(f)
  let green = spread ? 0x43684e : 0x345441
  // Oilcloth stretches between hoops and hangs below the folded ends.
  function hood(u, t, d = 0) {
    let phi = (2 * u - 1) * PI * 0.5,
      s = sin(phi),
      b = cos(phi),
      edge = 1 - b
    if (spread) {
      let x = -1.367 + 1.206 * t - 0.021 * edge,
        wr = 0.024 * cos(t * 4 * PI) + 0.006 * sin(33 * s + 4 * t)
      return f(x, 1.665 + b * 0.214 + 0.047 * sin(PI * t) + wr + d, s * (0.531 + 0.036 * t))
    }
    let ripple = 0.014 * sin(s * 24 + 0.5 * t) + 0.011 * sin(s * 45 + t * 8)
    let hh = 1.25 + 0.032 * b - 0.054 * edge - 0.028 * cos(PI * s)
    return f(
      -1.348 + 0.307 * t + 0.023 * edge,
      hh + 0.038 * cos(5 * t * PI) + ripple + d,
      s * (0.525 + 0.023 * sin(t * PI)),
    )
  }
  for (let k = 0; k <= 2; k++) {
    let t = k * 0.5
    scratchLine(36, (u) => hood(u, t, -0.017), 0.0131, metalC, metal, 7)
    for (let s of [0, 1])
      rod(f(-1.009, 0.899, s ? 0.506 : -0.506), hood(s, t, -0.017), 0.0093, 0x6a6856, bicycleChrome, 1, 7)
  }
  surface(54, 34, (u, v) => hood(u, v, 0.002), taxiHood, green)
  for (let y of [0, 1]) {
    let col = y ? 0x93382b : 0xa65241
    let drape = (u, v) => {
      let p = hood(u, y, 0.006)
      p.y -= v * ((spread ? 0.088 : 0.053) + 0.012 * sin(u * 24 * PI))
      p.x += (y ? 0.01 : -0.01) * v
      return p
    }
    surface(68, 6, drape, taxiHood, col)
    scratchLine(68, (u) => drape(u, 1), 0.0043, 0xd3b587, cork)
    for (let k = 1; k < 4; k++) {
      let end = k / 4,
        w = 1 - end
      scratchLine(38, (u) => hood(u, end, 0.006), 0.0028, 0x72846d, taxiHood)
    }
  }
  if (spread) {
    let cover = (u, t) => {
      const q = hood(u, 0, -0.05)
      // The hoop returns world coordinates. Interpolate only in chassis space.
      const [hx, hz] = f.local(q.x, q.z)
      return f(
        hx - 0.017 * sin(11 * u) - 0.038 * sin(t * PI),
        mix(1.135, q.y, t),
        mix(0.927 * (u - 0.5), hz, t),
      )
    }
    surface(42, 17, cover, taxiHood, green)
    for (const u of [0, 1]) scratchLine(23, (t) => cover(u, t), 0.0048, 0xd2b782, cork)
    scratchLine(39, (u) => cover(u, 0), 0.0051, 0x805e38, cork)
  } else
    for (let s of [-1, 1]) {
      // Bunched triangular side curtains with sewn hems, visibly sagging at the tie.
      const drop = (u, v, d = 0) => {
        let x = mix(-1.389 + 0.356 * u, -1.021 + 0.142 * u, v)
        let y = mix(1.199 + 0.043 * cos(u * 4 * PI), 0.832 + 0.083 * sin(u * 3.08) + 0.016 * sin(9 * u), v)
        let z = 0.524 + 0.027 * sin(v * PI) + 0.019 * sin(17 * u + 4 * v) + 0.011 * sin(30 * u - v * 9) + d
        return f(x, y, z * s)
      }
      surface(29, 17, drop, taxiHood, green)
      for (let a of [0, 1]) scratchLine(21, (u) => drop(a, u, 0.003), 0.0048, 0x95a179, taxiHood)
      scratchLine(31, (t) => drop(t, 1), 0.0047, 0x687760, cork)
      scratchLine(30, (t) => drop(t, 0.854, 0.004), 0.0038, 0x906e43, cork)
    }
  // Fender tails and a small oval side reflector.
  for (let s of [-1, 1]) ell(f(-1.283, 0.429, 0.534 * s), 0.026, 0.017, 0.036, 0xac3b27, oldEnamel, f.a)
  exclude(f, 1.372, 1.249, -0.708, 0)
  exclude(f, 1.471, 0.531, 0.612, 0.012)
  bankID(...saved)
}

export function parkPedicabs() {
  pedicab(-28.791, -19.316, 0.046)
  pedicab(-8.838, 13.471, 0.537, true)
}
