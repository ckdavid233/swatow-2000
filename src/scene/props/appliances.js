import {
  Fwd,
  PI,
  bar,
  bx,
  cap,
  cos,
  ell,
  face,
  getMaterial,
  mechanize,
  metal,
  rod,
  sin,
  surface,
  tau,
} from '../core/geometry.js'
import { bicycleChrome, circularStrip, splineTube } from '../core/lettering.js'
import { cork, roadRail, rubberMat, sheet, textSign } from '../core/signs.js'
import { bentRack } from '../vehicles/bicycles.js'

// Small electrical goods, circa 1990s. Axis is +Z of the local frame.
const milkPaint = getMaterial('ivory-abs'),
  seaMotor = getMaterial('green-fan'),
  dialGrey = 0x353b38
function fanWheel(f, x, y, z, rad, blades, tint, rpm, bladeType, spin = true) {
  let hub = f(x, y, z),
    axis = hub.clone().sub(f(x, y, z - 1))
  let close = spin ? mechanize(hub, axis, rpm * 0.10471975, 5) : () => {}
  let wall = bladeType === 0
  for (let k = 0; k < blades; k++) {
    let phi = (k * tau) / blades
    let paddle = (u, v, extra = 0) => {
      // Swollen pressed blade with a rolled leading edge, changing chord and pitch.
      const offset = 2 * v - 1
      let cap = 1 - 0.096 * offset * offset * u ** 3 - 0.052 * (1 - offset) * u * u
      let a =
        phi +
        (wall ? 0.416 : 0.648) * u +
        0.015 * offset +
        0.5 * offset * (wall ? 1.111 : 0.836) * (0.479 + 0.642 * sin(PI * (0.823 * u + 0.013)))
      let r = rad * (0.136 + 0.868 * u * cap)
      let pitch = (0.158 + 0.064 * u) * offset * rad + 0.039 * rad * sin(PI * v) + extra
      return f(x + cos(a) * r, y + sin(a) * r, z + pitch)
    }
    surface(wall ? 13 : 8, wall ? 8 : 5, paddle, seaMotor, tint)
    if (wall) surface(12, 2, (u, v) => paddle(u, 0, v * 0.003), seaMotor, 0x305a55)
  }
  close()
}
function steelCage(F, x, y, z, R, wide = 1) {
  let C = wide ? 0xbebbaa : 0x494c47,
    mat = wide ? bicycleChrome : roadRail
  // Edge hoops, retaining band, rolled seam clips.
  for (let [d, r, k] of [
    [-0.073, 1, 0.0041],
    [-0.061, 1, 0.0035],
    [0.006, 1.011, 0.0047],
    [0.063, 1, 0.0043],
    [0.071, 0.997, 0.0041],
  ]) {
    if (!wide && d < 0) continue
    circularStrip(F, x, y, z + d, R * r, R * r, k, C, mat, wide ? 40 : 32, 5)
  }
  let crown = (u) => 0.074 + 0.043 * (1 - u * u)
  for (let n = 0; n < (wide ? 4 : 5); n++) {
    let u = (n + 1) / (wide ? 5 : 6)
    circularStrip(F, x, y, z + crown(u), R * u, R * u, 0.0027, C, mat, wide ? 36 : 24, 4)
  }
  const P = (t, r, d) => F(x + cos(t) * r, y + sin(t) * r, z + d)
  let N = wide ? 52 : 23
  for (let j = 0; j < N; j++) {
    let a = (j * tau) / N,
      p = P(a, 0.062, crown(0.17)),
      b = P(a + 0.081, R * 0.728, crown(0.728))
    let head = P(a + 0.123, R, 0.068),
      tail = P(a + 0.123, R, -0.069)
    let W = wide ? 0.00183 : 0.0028
    rod(p, b, W, C, mat, 1, 4, false)
    rod(b, head, W, C, mat, 1, 4, false)
    if (wide) rod(head, tail, W, C, mat, 1, 4, false)
    if (!(j % 2) && wide) rod(tail, P(a, 0.074, -0.099), 0.0023, 0x7f8276, mat, 1, 4, false)
    if (wide && j % 13 === 0) {
      let p = P(a + 0.123, R, 0.004)
      cap(
        F,
        x + R * cos(a + 0.123),
        y + R * sin(a + 0.123),
        z - 0.016,
        x + R * cos(a + 0.123),
        y + R * sin(a + 0.123),
        z + 0.024,
        0.009,
        0.01,
        0x62635f,
        roadRail,
        7,
      )
    }
  }
}
function fans(f, x, y, z, R = 0.309, age = 0) {
  let h = Fwd(f, x, z, 0.042 * age)
  const C = age === 1 ? 0x9baf9e : age === 2 ? 0xc5b694 : 0x96b5aa,
    caseCol = age === 2 ? 0x503e2e : 0x23443f
  let rim = R * 1.021
  // Wall plate, piano switch, screw heads and a pull cord with ivory bead.
  bx(h, 0, y + 0.107, 0.018, 0.146, 0.32, 0.066, C, milkPaint, true)
  for (let y1 of [y + 0.227, y - 0.023])
    for (let s of [-1, 1])
      cap(h, s * 0.051, y1, 0.034, s * 0.051, y1, 0.062, 0.0065, 0.005, 0x735f47, metal, 7)
  bar(h, 0, y + 0.193, 0.036, 0, y + 0.042, 0.173, 0.035, 0x807354, roadRail, 9)
  bx(h, -0.058, y - 0.097, 0.047, 0.077, 0.096, 0.058, 0xe1dbbc, milkPaint, true)
  splineTube(
    [
      [0, 0, 0],
      [0.021, -0.114, 0.03],
      [0.031, -0.283, 0.041],
      [0.019, -0.484, 0.052],
      [0.028, -0.581, 0.057],
    ].map(([u, v, t]) => h(u - 0.059, y - 0.14 + v, 0.072 + t)),
    0.0028,
    0xbaa981,
    cork,
    13,
    4,
  )
  ell(h(-0.031, y - 0.736, 0.129), 0.009, 0.023, 0.009, 0xb6955d, milkPaint)
  for (let k = 0; k < 3; k++)
    cap(
      h,
      -0.075 + k * 0.017,
      y - 0.1,
      0.081,
      -0.075 + k * 0.017,
      y - 0.1,
      0.092,
      0.006,
      0.006,
      k ? 0x635c49 : 0x8c3724,
      milkPaint,
      6,
    )
  let plane = 0.324
  // Rounded motor bell and through bolts behind the cage.
  cap(h, 0, y, 0.084, 0, y, 0.137, 0.046, 0.079, C, milkPaint, 18)
  cap(h, 0, y, 0.137, 0, y, 0.242, 0.079, 0.076, C, milkPaint, 18)
  for (let v of [0.133, 0.146, 0.209, 0.219])
    cap(h, 0, y, v, 0, y, v + 0.004, 0.081, 0.081, 0x625647, metal, 15)
  for (let j = 0; j < 12; j++) {
    let a = (tau * j) / 12
    bx(h, 0.078 * sin(a), y + 0.078 * cos(a), 0.151, 0.009, 0.009, 0.045, 0x38443d, metal)
  }
  cap(h, 0, y, 0.218, 0, y, 0.352, 0.014, 0.016, 0x817859, metal, 12)
  fanWheel(h, 0, y, plane, R * 0.9, 3, age === 2 ? 0x8a9973 : 0x67aaa0, age === 1 ? -158 : 213, 0)
  steelCage(h, 0, y, plane, rim, 1)
  cap(h, 0, y, plane - 0.026, 0, y, plane + 0.047, 0.062, 0.055, caseCol, seaMotor, 20)
  cap(h, 0, y, plane + 0.093, 0, y, plane + 0.132, 0.068, 0.064, C, milkPaint, 22)
  cap(h, 0, y, plane + 0.132, 0, y, plane + 0.139, 0.056, 0.055, caseCol, seaMotor, 20)
  circularStrip(h, 0, y, plane + 0.141, 0.051, 0.051, 0.003, 0xc4ac7b, metal, 26, 5)
  face(h, 0, y, plane + 0.141, 0.073, 0.032, textSign('风 华', '#294641', '#e9d298', 'Swatow Kai', 'plain'))
  // A thin ageing electrical lead laid against the wall.
  bentRack(
    h,
    [
      [0.012, y + 0.197, 0.042],
      [0.113, y + 0.287, 0.037],
      [0.154, y + 0.128, 0.02],
      [0.21, y + 0.089, 0.014],
      [0.331, y + 0.187, 0.014],
      [0.406, y + 0.486, 0.015],
    ],
    0.0056,
    0x625b4c,
    rubberMat,
    19,
    5,
  )
}
function windowCooler(F, x, y, z, style, near = true) {
  let f = Fwd(F, x, z),
    H = 0.612,
    W = 0.873
  let enamel = style % 2 ? 0xb6ae90 : 0xcec7ac,
    ink = 0x49453d,
    side = style % 2 ? 1 : -1
  // Stamped sheet shell, deep fins and slotted electrical panel. The openings
  // reveal the turns of actual cooling tubes behind the raised stamped grid.
  bx(f, 0, y, 0.168, W, H, 0.496, enamel, milkPaint, true)
  bx(f, 0, y - 0.002, 0.416, W - 0.061, H - 0.064, 0.031, 0x383933, roadRail)
  for (let s of [-1, 1]) {
    let X = s * (W / 2 - 0.033)
    bx(f, X, y, 0.435, 0.056, H - 0.043, 0.071, enamel, milkPaint)
    bx(f, 0, y + s * (H / 2 - 0.019), 0.444, W - 0.044, 0.037, 0.079, enamel, milkPaint)
    bx(f, 0, y + s * (H / 2 - 0.069), 0.447, W - 0.047, 0.013, 0.034, 0x6a664e, metal)
    if (near)
      for (let k = 0; k < 11; k++) {
        let vv = 0.121 + k * 0.024
        bx(f, s * (W * 0.5 - 0.001), y, 0.192 + k * 0.015, 0.013, H * 0.621, 0.0098, 0x45453b, roadRail)
        bx(f, s * (W * 0.5 + 0.003), y, 0.188 + k * 0.015, 0.019, H * 0.612, 0.005, enamel, milkPaint)
      }
  }
  bx(f, side * 0.308, y, 0.457, 0.184, 0.518, 0.046, enamel, milkPaint, true)
  if (near)
    for (let u of [-1, 1])
      for (let v of [-1, 1])
        cap(
          f,
          side * 0.308 + u * 0.072,
          y + v * 0.224,
          0.476,
          side * 0.308 + u * 0.072,
          y + v * 0.224,
          0.486,
          0.006,
          0.004,
          0x694731,
          metal,
          6,
        )
  let left = Fwd(f, -0.101 * side, 0.424)
  if (style % 3 === 1 && near) {
    bx(f, -side * 0.083, y, 0.493, 0.589, 0.528, 0.079, 0x44453e, sheet)
    for (let j = 0; j < 14; j++) {
      let Y = y + (j - 6.5) * 0.032
      bar(f, -0.356, Y, 0.544, 0.197, Y, 0.544, 0.0114, 0x606256, roadRail, 6)
    }
    fanWheel(f, -side * 0.09, y, 0.603, 0.201, 4, 0x666759, 110, 1, true)
    steelCage(f, -side * 0.09, y, 0.605, 0.223, 0)
    cap(f, -side * 0.09, y, 0.708, -side * 0.09, y, 0.717, 0.056, 0.053, 0x898475, milkPaint, 12)
  } else {
    for (let i = 0; i < (near ? 38 : 17); i++) {
      let X = (i / (near ? 37 : 16) - 0.5) * 0.562
      bx(left, X, y, 0.018, 0.006, 0.491, 0.026, i % 3 ? 0x717267 : 0x54544a, metal)
    }
    for (let i = 0; i < (near ? 15 : 8); i++) {
      let Y = y + (i / (near ? 14 : 7) - 0.5) * 0.479
      bx(left, 0, Y, 0.042, 0.584, 0.011, 0.046, i % 3 ? 0x918a70 : 0xb3aa8e, milkPaint)
    }
    for (let t of [-0.289, -0.107, 0.107, 0.282])
      bx(left, t, y, 0.046, 0.014, 0.526, 0.067, enamel, milkPaint)
  }
  face(
    f,
    side * 0.305,
    y + 0.153,
    0.482,
    0.136,
    0.063,
    textSign('冷 气', '#854133', '#eee2c2', 'Swatow Hei', 'menu'),
  )
  for (let s of [-1, 1]) {
    let X = 0.312 * s
    bx(f, X, y - H / 2 - 0.041, 0.272, 0.034, 0.058, 0.647, 0x714730, roadRail)
    bx(f, X, y - H / 2 - 0.173, 0.031, 0.053, 0.339, 0.061, 0x74513c, metal)
    bar(f, X, y - H / 2 - 0.332, 0.052, X, y - H / 2 - 0.057, 0.49, 0.0181, 0x723e28, roadRail, 5)
    if (near)
      for (let u of [0.142, 0.272])
        cap(f, X, y - H / 2 - u, 0.044, X, y - H / 2 - u, 0.076, 0.013, 0.016, 0x835032, metal, 6)
  }
  let o = W * 0.506 * side
  bentRack(
    f,
    [
      [o, y - 0.186, 0.342],
      [o + 0.052 * side, y - 0.185, 0.303],
      [o + 0.092 * side, y - 0.261, 0.135],
      [o + 0.029 * side, y - 0.53, 0.078],
      [o + 0.064 * side, y - 0.851, 0.066],
      [o + 0.061 * side, y - 1.103, 0.079],
    ],
    0.0178,
    0xc9bfa0,
    milkPaint,
    16,
    6,
  )
  bentRack(
    f,
    [
      [o, y - 0.053, 0.211],
      [o + 0.091 * side, y - 0.288, 0.118],
      [o + 0.133 * side, y - 0.316, 0.048],
      [o + 0.187 * side, y - 0.189, 0.032],
      [o + 0.119 * side, y + 0.109, 0.031],
    ],
    0.0085,
    0x4d3b2e,
    rubberMat,
    14,
    5,
  )
  if (near) {
    for (let dy of [0.378, 0.803])
      bx(f, o + 0.063 * side, y - dy, 0.083, 0.079, 0.027, 0.055, 0x744b31, metal)
    for (let z1 of [0.124, 0.279, 0.368])
      bx(f, o * 0.991, y - 0.253, z1, 0.013, 0.017, 0.054, 0x5b3828, roadRail)
  }
}

export { fanWheel, steelCage, fans, milkPaint, windowCooler }
