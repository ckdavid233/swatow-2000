import {
  Fwd,
  PI,
  T,
  V,
  abs,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  emit,
  exclude,
  exp,
  frame,
  hypot,
  iron,
  metal,
  min,
  mix,
  phase,
  pow,
  rod,
  section,
  sin,
  surface,
  tau,
} from '../core/geometry.js'
import { cork, roadRail, rubberMat, whiteTile } from '../core/signs.js'
import { bicycleChrome, bikeLacquer, circularStrip, oiledSeat, splineTube } from '../core/lettering.js'
import { oldEnamel } from '../props/utensils.js'

// Steel roadsters. The lacing, wheel section, chain case, handlebar stack,
// welded joints and pressed steel fenders share wheel axle and steering pivots.

const tireInk = 0x25231f,
  hubSteel = 0xa8a99f,
  cableSteel = 0x574f42
function roadWheel(f, X, Y, Z, R, tire, n, mud, c, hi = 1, front = false) {
  let r = R - tire,
    ir = R - tire * 2 - 0.011,
    steps = hi ? 64 : 48
  const p = (a, d, v = 0) => f(X + cos(a) * d, Y + sin(a) * d, Z + v)
  // Sidewall and convex road contact. Bead wire and rim edge use different alloys.
  surface(
    steps,
    hi ? 10 : 8,
    (a, b) => p(a * tau, r + tire * cos(tau * b), tire * 0.976 * sin(tau * b)),
    rubberMat,
    tireInk,
  )
  surface(
    steps,
    6,
    (a, b) => p(a * tau, ir + 0.011 * cos(tau * b), tire * 0.709 * sin(tau * b)),
    bicycleChrome,
    0xb0a89a,
  )
  for (let s of [-1, 1]) {
    if (hi)
      surface(steps, 1, (a, b) => p(a * tau, r + 0.0027 * (b - 0.49), s * tire * 0.982), rubberMat, 0x615d50)
    surface(steps, 2, (a, b) => p(a * tau, ir + (b - 0.5) * 0.016, s * 0.0142), bicycleChrome, 0xcbc8b6)
  }
  const axle = (u, v, rad, col, m, k = 12) => cap(f, X, Y, Z + u, X, Y, Z + v, rad, rad, col, m, k)
  axle(-0.088, 0.088, 0.009, 0x61574b, bicycleChrome)
  axle(-0.058, 0.058, 0.018, 0x8d897c, bicycleChrome)
  for (let s of [-1, 1]) {
    axle(s * 0.039, s * 0.046, 0.038, hubSteel, bicycleChrome)
    axle(s * 0.048, s * 0.058, 0.024, 0x868172, metal, 9)
    axle(s * 0.068, s * 0.081, 0.015, 0xc6bfae, bicycleChrome, 6)
    axle(s * 0.082, s * 0.086, 0.0087, iron, roadRail, 6)
  }
  let rotation = X < 0 ? 0.122 : 0.263
  for (let j = 0; j < n; j++) {
    let s = j % 2 ? 1 : -1,
      ang = rotation + (tau * j) / n,
      flange = ang + (((j >> 1) % 2 ? 1 : -1) * tau * 5) / n
    rod(
      p(flange, 0.027, 0.046 * s),
      p(ang, ir - 0.004, 0.003 * s),
      hi ? 0.00168 : 0.00176,
      0xaaa89e,
      bicycleChrome,
      1,
      4,
      false,
    )
    if (hi)
      rod(
        p(ang, ir - 0.019, 0.004 * s),
        p(ang, ir - 0.005, 0.003 * s),
        0.0027,
        0xd6c7a6,
        bicycleChrome,
        1,
        5,
        false,
      )
  }
  let a = rotation - 0.066
  rod(p(a, ir - 0.006), p(a, ir - 0.035), 0.0041, 0x706448, bicycleChrome, 1, 6)
  rod(p(a, ir - 0.033), p(a, ir - 0.044), 0.0051, tireInk, rubberMat, 1, 7)
  if (!mud) return
  const phi = (t) => (front ? 0.306 : -0.014) + (front ? 0.793 : 0.909) * t
  let M = (u, v) => p(PI * phi(u), R + 0.009 + 0.037 * cos(v), 0.037 * sin(v))
  surface(42, 8, (u, v) => M(u, (v - 0.5) * PI), bikeLacquer, c)
  for (let s of [-1, 1]) {
    let q = Array.from({ length: 9 }, (_, j) => M(j / 8, s * 1.466))
    splineTube(q, 0.0026, 0xa59879, bicycleChrome, 31, 4)
    let t = front ? 0.918 : 0.918
    for (let j = 0; j < 2; j++)
      rod(p(0, 0, s * 0.061), M(t - j * 0.101, s * 1.471), 0.0035, hubSteel, bicycleChrome, 1, 5)
  }
  surface(24, 1, (u, v) => M(u, 0.124 + v * 0.084), metal, 0xbb9b63)
  if (!front) {
    let v = M(0.97, 0)
    ell(v, 0.015, 0.045, 0.026, 0x302820, rubberMat, f.a)
    ell(v.clone().add(f(-0.011, 0.001, 0.001).sub(f(0, 0, 0))), 0.012, 0.037, 0.02, 0x9e1e12, whiteTile, f.a)
  }
}
function cycleHood(f, X, Y, Z, c) {
  // Riveted sheet enclosing the top and bottom chain runs with two unequal radii.
  let front = [-0.037, 0.306],
    rear = [-0.536, 0.352]
  function edge(t, expand) {
    let j = t * 4,
      u = j % 1
    if (t === 1) j = 0
    let a, b
    if (j < 1) {
      a = front[0] + (0.119 + expand) * sin(u * PI)
      b = front[1] + (0.119 + expand) * cos(u * PI)
    } else if (j < 2) {
      a = mix(front[0], rear[0], u)
      b = mix(front[1] - 0.119, rear[1] - 0.067, u) - expand
    } else if (j < 3) {
      a = rear[0] - (0.067 + expand) * sin(u * PI)
      b = rear[1] - (0.067 + expand) * cos(u * PI)
    } else {
      a = mix(rear[0], front[0], u)
      b = mix(rear[1] + 0.067, front[1] + 0.119, u) + expand
    }
    return [a + X, b + Y]
  }
  surface(
    48,
    6,
    (u, v) => {
      let [a, b] = edge(u, v > 0.48 ? (-0.023 * (v - 0.48)) / 0.52 : 0.003 * sin(PI * v * 0.8))
      return f(a, b, Z + 0.038 * 0.5 * (1 - cos(PI * min(1, v / 0.617))))
    },
    bikeLacquer,
    c,
  )
  let contour = Array.from({ length: 48 }, (_, i) => {
    let [x, y] = edge(i / 48, -0.022)
    return new T.Vector2(x, y)
  })
  let shape = new T.ShapeGeometry(new T.Shape(contour))
  emit(shape, bikeLacquer, c, f(0, 0, Z + 0.038), V(1, 1, 1), f.a)
  for (let [x, y, r] of [
    [-0.038, 0.306, 0.105],
    [-0.536, 0.352, 0.049],
  ])
    circularStrip(f, x, y, Z + 0.038, r, r, 0.0039, 0xb7a57b, bicycleChrome, 26, 4)
  for (let dx of [0.025, 0.035])
    bar(f, -0.168, 0.367 - dx, Z + 0.039, -0.427, 0.367 - dx, Z + 0.039, 0.0026, 0xc1a575, metal, 4)
}
function bentRack(f, points, R, C, M, steps = 14, n = 6) {
  splineTube(
    points.map((v) => f(...v)),
    R,
    C,
    M,
    steps,
    n,
  )
}
function meshBasket(f, c, hi) {
  const mat = roadRail
  // Rounded corners with a tighter bottom and real open wire mesh. Draw the
  // two straight spans on each side independently of the corner patches.
  const point = (u, v) => {
    let W = 0.124 + 0.047 * v,
      D = 0.154 + 0.041 * v,
      R = 0.035 + 0.013 * v
    let k = Math.floor(u * 8) % 8,
      t = u * 8 - Math.floor(u * 8),
      j = k >> 1
    let a = j * PI * 0.5
    let x, y
    if (k % 2) {
      x = (W - R) * (j === 0 || j === 3 ? 1 : -1) + R * cos(a + t * PI * 0.5)
      y = (D - R) * (j < 2 ? 1 : -1) + R * sin(a + t * PI * 0.5)
    } else if (j % 2 === 0) {
      x = j === 0 ? W : -W
      y = (2 * t - 1) * (D - R) * (j === 0 ? 1 : -1)
    } else {
      x = (1 - 2 * t) * (W - R) * (j === 1 ? 1 : -1)
      y = j === 1 ? D : -D
    }
    return f(0.609 + x + 0.012 * v, 0.77 + 0.233 * v, y)
  }
  for (let h of [0, 0.15, 0.493, 0.91, 1]) {
    let p = Array.from({ length: 40 }, (_, j) => point(j / 40, h))
    splineTube(p, h === 1 ? 0.0061 : h === 0 ? 0.0044 : 0.0021, c, mat, 48, 4, true)
  }
  for (let k = 0; k < 4; k++) {
    let N = hi ? 14 : 8
    for (let i = 0; i < N; i++) {
      let s = k * 0.25 + ((i + 0.5) / N) * 0.125
      rod(point(s, 0), point(s, 1), 0.00195, c, mat, 1, 4, false)
      if (hi && i < N - 1) rod(point(s + 0.005, 0), point(s + 0.009, 1), 0.00123, c, mat, 1, 4, false)
    }
    for (let j = 0; j < 2; j++)
      rod(
        point(k * 0.25 + 0.157 + 0.058 * j, 0),
        point(k * 0.25 + 0.157 + 0.058 * j, 1),
        0.0026,
        c,
        mat,
        1,
        4,
      )
  }
  for (let j = -4; j <= 4; j++)
    rod(f(0.487, 0.77, j * 0.023), f(0.732, 0.77, j * 0.023), 0.0022, c, metal, 1, 4)
  for (let s of [-1, 1]) {
    bar(f, 0.544, 0.35, 0.059 * s, 0.685, 0.769, 0.094 * s, 0.0065, c, bicycleChrome, 6)
    bar(f, 0.381, 0.927, s * 0.044, 0.455, 0.924, s * 0.107, 0.0091, c, bicycleChrome, 7)
  }
  bx(f, 0.786, 0.916, 0, 0.008, 0.054, 0.11, 0x584b35, bikeLacquer)
  bx(f, 0.791, 0.916, 0, 0.0088, 0.032, 0.082, 0xdecca6, metal)
}
function wornSaddle(f, hi, dark) {
  // Leather wraps a pressed cantle. Elliptical end sections collapse to a
  // single point at the nose and tail, with a stitched seam tucked underneath.
  const S = (u, t, extra = 0) => {
    let a = 0.5 - 0.5 * cos(u * PI),
      x = -0.369 + 0.299 * a
    let radial = Math.sqrt(Math.max(0, 1 - pow(abs(2 * a - 1), 9)))
    let w = (0.028 + 0.083 * exp(-19 * (a - 0.153) ** 2)) * (0.994 - 0.107 * a) * radial
    let b = 0.034 - 0.011 * a,
      top = Math.max(0, cos(t))
    let h =
      0.94 +
      0.015 * cos(1.53 * PI * a) +
      0.019 * a +
      0.0075 * cos(a * 2.4 * PI) -
      0.004 * exp(-21 * (a - 0.146) ** 2) * top
    let radialW = w + extra,
      radialH = b * radial + extra
    return f(x, h + radialH * cos(t) + 0.005 * top, radialW * sin(t))
  }
  surface(27, 18, (u, v) => S(u, v * tau), oiledSeat, dark)
  if (hi) {
    for (let s of [-1, 1]) {
      let seam = (j) => S(j, s * 1.806, 0.0007)
      splineTube(
        Array.from({ length: 26 }, (_, j) => seam(j / 25)),
        0.00166,
        0x9e7850,
        oiledSeat,
        34,
        4,
      )
      for (let j = 0; j < 28; j++)
        rod(
          S(0.082 + 0.03 * j, s * 1.621, 0.0004),
          S(0.095 + 0.03 * j, s * 1.621, 0.0004),
          0.00079,
          0xb7a782,
          cork,
          1,
          4,
          false,
        )
      for (let u of [0.18, 0.254, 0.336, 0.827])
        ell(S(u, s * 1.339, 0.001), 0.0052, 0.0054, 0.0055, 0xcbb18a, bicycleChrome)
      bar(f, -0.213, 0.891, s * 0.043, -0.098, 0.924, s * 0.014, 0.006, hubSteel, bicycleChrome, 6)
    }
  }
  ell(f(-0.265, 0.924, 0), 0.091, 0.019, 0.079, 0x31251b, metal, f.a)
  for (let s of [-1, 1]) {
    let pts = Array.from({ length: 36 }, (_, k) => {
      let a = (tau * k) / 9
      return f(-0.293 + 0.017 * cos(a), 0.858 + (0.06 * k) / 36, s * 0.056 + 0.017 * sin(a))
    })
    splineTube(pts, 0.0037, 0x94918a, bicycleChrome, hi ? 32 : 21, 4)
    bar(f, -0.308, 0.854, s * 0.048, -0.169, 0.879, s * 0.036, 0.0064, hubSteel, bicycleChrome, 6)
  }
}
function bike(x, z, a, c, base = 0.013, smallcart = false, style = 0, deflect = 0.05, hi = true) {
  let saved = [phase, section]
  bankID(501, 'cycles')
  const floorFrame = frame(x, z, a),
    lean = 0.037 + 0.026 * sin(3.41 * x + z)
  function rotateFrame(b, angle) {
    let f = (u, y, v) => b(u, y * cos(lean) - v * sin(lean) + base, v * cos(lean) + y * sin(lean))
    f.a = b.a
    return f
  }
  let F = rotateFrame(floorFrame),
    yaw = Fwd(Fwd(floorFrame, 0.364, 0, deflect), -0.364, 0)
  let B = rotateFrame(yaw)
  let green = c,
    wire = 0xa6a394,
    dark = 0x211f1d
  roadWheel(F, -0.536, 0.351, 0, 0.35, 0.0228, 36, true, c, hi)
  roadWheel(B, 0.544, 0.351, 0, 0.35, 0.0228, 36, true, c, hi, true)
  const tube = (p, q, d, col = c, mat = bikeLacquer) => rod(F(...p), F(...q), d, col, mat, 1, hi ? 11 : 7)
  let rear = [-0.536, 0.351, 0],
    BB = [-0.037, 0.306, 0],
    joint = [-0.194, 0.815, 0],
    head = [0.382, 0.8, 0]
  tube(BB, joint, 0.0178)
  tube(BB, [0.419, 0.711, 0], 0.0179)
  tube([0.42, 0.703, 0], [0.354, 0.896, 0], 0.0218)
  if (style % 3 === 1) {
    bentRack(
      F,
      [
        [-0.108, 0.519, 0],
        [0.011, 0.557, 0],
        [0.261, 0.7, 0],
        [0.396, 0.775, 0],
      ],
      0.0138,
      c,
      bikeLacquer,
    )
  } else tube(joint, [0.387, 0.817, 0], 0.0142)
  tube(joint, [-0.219, 0.918, 0], 0.0136, wire, bicycleChrome)
  for (let [p, q, d] of [
    [[-0.19, 0.801, 0], [-0.2, 0.83, 0], 0.0218],
    [[0.415, 0.72, 0], [0.423, 0.698, 0], 0.0256],
    [[0.37, 0.847, 0], [0.359, 0.881, 0], 0.0247],
    [[0.082, 0.409, 0], [0.104, 0.432, 0], 0.0186],
  ])
    tube(p, q, d, 0xc2ab6b, bicycleChrome)
  for (let s of [-1, 1]) {
    tube([-0.537, 0.351, 0.059 * s], [-0.184, 0.795, 0.014 * s], 0.0088)
    tube([-0.537, 0.351, 0.056 * s], [-0.037, 0.306, 0.031 * s], 0.0108)
    bentRack(
      B,
      [
        [0.542, 0.35, s * 0.057],
        [0.487, 0.438, s * 0.059],
        [0.434, 0.637, s * 0.047],
        [0.42, 0.694, s * 0.021],
      ],
      0.0126,
      c,
      bikeLacquer,
      13,
      8,
    )
    bar(B, 0.426, 0.697, 0.055 * s, 0.411, 0.713, 0.014 * s, 0.0161, wire, bicycleChrome)
    tube([-0.684, 0.757, s * 0.074], [-0.532, 0.366, s * 0.068], 0.0061, wire, bicycleChrome)
    tube([-0.559, 0.759, s * 0.078], [-0.536, 0.37, s * 0.068], 0.0047, c)
    tube([-0.522, 0.762, s * 0.07], [-0.221, 0.777, s * 0.02], 0.0056, wire, bicycleChrome)
  }
  if (hi) {
    // Fork crown and cable-operated caliper: the pads land at the alloy rim,
    // not on the tyre. The rear stay lock has its own sliding lever.
    const q = 0x918e7f
    for (let s of [-1, 1]) {
      bentRack(
        B,
        [
          [0.463, 0.719, 0.009 * s],
          [0.471, 0.7, 0.038 * s],
          [0.47, 0.674, 0.059 * s],
          [0.466, 0.642, 0.044 * s],
          [0.459, 0.628, 0.041 * s],
        ],
        0.0068,
        q,
        bicycleChrome,
        14,
        6,
      )
      bar(B, 0.46, 0.639, 0.058 * s, 0.46, 0.639, 0.022 * s, 0.0086, q, bicycleChrome, 7)
      bar(B, 0.425, 0.629, 0.019 * s, 0.48, 0.644, 0.019 * s, 0.0064, 0x383733, rubberMat, 6)
      bar(B, 0.461, 0.639, 0.044 * s, 0.461, 0.639, 0.058 * s, 0.0121, 0x7a7763, bicycleChrome, 6)
      bar(B, 0.497, 0.764, 0.031 * s, 0.456, 0.684, 0.054 * s, 0.0027, hubSteel, bicycleChrome, 6)
      bar(F, -0.288, 0.64, 0.043 * s, -0.342, 0.565, 0.048 * s, 0.0131, 0x373c37, metal, 9)
    }
    bar(B, 0.44, 0.707, 0, 0.481, 0.722, 0, 0.012, hubSteel, bicycleChrome, 7)
    bar(B, 0.488, 0.757, 0.008, 0.422, 0.749, 0.039, 0.0037, 0x3e3a32, rubberMat, 7)
    bentRack(
      F,
      [
        [-0.367, 0.585, 0.059],
        [-0.311, 0.613, 0.05],
        [-0.278, 0.656, 0.018],
        [-0.277, 0.652, -0.025],
        [-0.319, 0.613, -0.052],
        [-0.365, 0.59, -0.058],
      ],
      0.0114,
      0x7f7e72,
      bicycleChrome,
      17,
      6,
    )
    bar(F, -0.342, 0.583, 0.048, -0.364, 0.59, 0.084, 0.0097, 0x464339, bicycleChrome, 8)
    ell(F(-0.365, 0.59, 0.087), 0.011, 0.022, 0.007, 0x8a341b, oldEnamel, F.a)
    // Inspection bands on the pump and a slightly worn head-tube crest.
    bar(F, -0.136, 0.448, -0.033, -0.207, 0.756, -0.032, 0.016, 0x8b8273, bicycleChrome, 9)
    bar(F, -0.135, 0.434, -0.034, -0.118, 0.373, -0.033, 0.012, 0x494036, rubberMat, 9)
    bar(F, -0.207, 0.744, -0.032, -0.212, 0.78, -0.032, 0.019, 0x52412a, rubberMat, 9)
    for (let s of [0.173, 0.624]) {
      let x = -0.134 - 0.073 * s,
        y = 0.441 + 0.304 * s
      bar(F, x, y, -0.05, x + 0.025, y, 0, 0.0067, 0x473b2c, metal, 6)
    }
    ell(B(0.417, 0.78, 0.003), 0.008, 0.034, 0.016, 0xba8f51, metal, B.a)
    ell(B(0.419, 0.785, 0.005), 0.0073, 0.021, 0.011, 0x8b2519, bikeLacquer, B.a)
  }
  // Chromed luggage rack, spring clip, small rear reflector.
  for (let d of [-1, 1]) {
    bentRack(
      F,
      [
        [-0.262, 0.782, 0.013 * d],
        [-0.321, 0.77, 0.073 * d],
        [-0.682, 0.766, 0.074 * d],
        [-0.716, 0.767, 0.059 * d],
        [-0.723, 0.768, 0],
      ],
      0.0071,
      c,
      bikeLacquer,
      17,
    )
    bentRack(
      F,
      [
        [-0.563, 0.782, 0.062 * d],
        [-0.405, 0.794, 0.057 * d],
        [-0.373, 0.814, 0.051 * d],
        [-0.367, 0.815, 0],
      ],
      0.0046,
      wire,
      bicycleChrome,
      11,
    )
  }
  for (let u of [-0.665, -0.553, -0.442, -0.374])
    bar(F, u, 0.765, -0.073, u, 0.765, 0.073, 0.0053, wire, bicycleChrome, 6)
  cycleHood(F, 0, 0, 0.0605, style === 3 ? 0x282823 : c)
  cap(F, -0.037, 0.306, -0.049, -0.037, 0.306, 0.113, 0.035, 0.029, 0x6b6050, bicycleChrome, 14)
  let k = 0.758 + x * 2
  for (let s of [-1, 1]) {
    let x = -0.037 + s * 0.158 * cos(k),
      y = 0.306 + s * 0.158 * sin(k),
      z = s * 0.116
    tube([-0.037, 0.306, z], [x, y, z], 0.0097, wire, bicycleChrome)
    bar(F, x, y, z, x, y, z + 0.099 * s, 0.0083, wire, bicycleChrome, 8)
    for (let b of [-1, 1]) {
      bx(F, x + b * 0.029, y, z + 0.053 * s, 0.021, 0.022, 0.097, 0x393329, rubberMat)
      bx(F, x, y, z + (0.052 + 0.048 * b) * s, 0.083, 0.019, 0.008, wire, metal)
      bx(F, x + 0.007, y, z + 0.106 * s, 0.049, 0.013, 0.007, 0xc3711c, oldEnamel)
    }
  }
  wornSaddle(F, hi, style === 1 ? 0x372620 : 0x5a3021)
  tube([-0.126, 0.318, -0.061], [-0.262, 0.021, -0.144], 0.0085, 0x707266, metal)
  tube([-0.246, 0.019, -0.159], [-0.32, 0.012, -0.18], 0.012, dark, metal)
  bentRack(
    B,
    [
      [0.359, 0.877, 0],
      [0.342, 0.979, 0],
      [0.347, 1.015, 0],
      [0.392, 1.029, 0],
    ],
    0.0136,
    wire,
    bicycleChrome,
    13,
    9,
  )
  for (let s of [-1, 1]) {
    bentRack(
      B,
      [
        [0.392, 1.029, 0],
        [0.401, 1.032, s * 0.102],
        [0.389, 1.069, s * 0.196],
        [0.316, 1.081, s * 0.249],
        [0.216, 1.073, s * 0.275],
      ],
      0.0119,
      wire,
      bicycleChrome,
      21,
      9,
    )
    bar(B, 0.292, 1.079, s * 0.254, 0.184, 1.073, s * 0.28, 0.0174, dark, rubberMat, 10)
    bar(B, 0.301, 1.083, s * 0.249, 0.294, 1.081, s * 0.252, 0.0189, wire, bicycleChrome, 10)
    if (hi)
      for (let j = 0; j < 9; j++)
        bar(
          B,
          0.28 - 0.01 * j,
          1.079 - 0.0005 * j,
          s * (0.257 + j * 0.00225),
          0.278 - 0.01 * j,
          1.079 - 0.0005 * j,
          s * (0.2574 + j * 0.00225),
          0.0181,
          0x44362b,
          rubberMat,
          9,
        )
    bentRack(
      B,
      [
        [0.328, 1.07, s * 0.224],
        [0.288, 1.019, s * 0.251],
        [0.201, 1.036, s * 0.279],
      ],
      0.0052,
      wire,
      bicycleChrome,
      11,
    )
    bentRack(
      B,
      [
        [0.311, 1.042, 0.222 * s],
        [0.419, 1.021, 0.209 * s],
        [0.503, 0.928, 0.143 * s],
        [0.481, 0.817, 0.066 * s],
        [0.417, 0.701, 0.05 * s],
      ],
      0.0036,
      0x2c2926,
      rubberMat,
      23,
      5,
    )
    bar(B, 0.392, 0.827, 0.017 * s, 0.46, 0.572, 0.05 * s, 0.0035, wire, bicycleChrome, 6)
  }
  cap(B, 0.365, 1.061, 0.201, 0.365, 1.102, 0.201, 0.014, 0.026, hubSteel, metal, 10)
  ell(B(0.365, 1.106, 0.201), 0.038, 0.021, 0.038, 0xc3baa7, bicycleChrome)
  bar(B, 0.348, 1.093, 0.194, 0.297, 1.101, 0.242, 0.0067, iron, metal, 7)
  if (style % 4 !== 2) meshBasket(B, style % 2 ? 0x928e80 : 0x434d4a, hi)
  else {
    cap(B, 0.417, 0.842, 0, 0.522, 0.842, 0, 0.032, 0.059, 0x6e7668, bicycleChrome, 18)
    cap(B, 0.517, 0.842, 0, 0.525, 0.842, 0, 0.054, 0.052, 0xcfbd8a, whiteTile, 18)
  }
  for (let [p, t] of [
    [F(-0.536, 0, 0), a],
    [B(0.544, 0, 0), B.a],
  ]) {
    contact(p, 0.512, 0.202, t, 0.428)
    contact(p, 0.312, 0.078, t, 0.891)
  }
  contact(F(-0.286, 0.005, -0.164), 0.154, 0.078, a, 0.735)
  contact(F(0, 0.009, 0), 2.42, 0.781, a, 0.155)
  exclude(floorFrame, 1.905, 0.491, 0, 0.023)
  bankID(...saved)
}
function squareBikes() {
  let p = [
    [-5.244, -8.836, 0.04, 0x722d1b],
    [8.661, 4.136, 1.3, 0x275343],
    [13, -20.231, 0.082, 0x3a514c],
    [-15.741, 18.782, 0.81, 0x30473d],
    [-15.391, 19.58, 1.1, 0x4c7671],
    [-21, 4.542, 0.54, 0x9d3a31],
    [-22.785, 3.871, 0.09, 0x384243],
    [4.2, 23.275, 0.33, 0x923c33],
    [23.31, -6.37, 1.006, 0x2e4438],
    [-3.63, 9.873, -0.523, 0x813627],
    [-5.62, -10.13, 0.48, 0x324238],
    [-12.54, 26.467, 0.927, 0x2a373a],
    [0.832, -9.889, 0.157, 0x29443d],
  ]
  for (let [j, [x, z, a, c]] of p.entries())
    bike(
      x,
      z,
      a,
      c,
      hypot(x, z) < 11.7 ? 0.147 : 0.009,
      false,
      j % 4,
      (j % 2 ? -0.127 : 0.131) * (0.317 + abs(cos(j * 2.838))),
      j % 2 === 0 || j === 11,
    )
}

export function parkBicycles() {
  squareBikes()
}

export { bentRack, bike, roadWheel, wornSaddle }
