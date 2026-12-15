import {
  Fwd,
  PI,
  bankID,
  bar,
  cos,
  ell,
  getMaterial,
  mechanize,
  phase,
  range,
  rod,
  section,
  sin,
  source,
  sqrt,
  surface,
  tau,
} from '../core/geometry.js'
import { cork, curtain, roadRail } from '../core/signs.js'
import { pearlMix, splineTube } from '../core/lettering.js'
import { oldEnamel } from '../../materials/tableware.js'
import { scratchLine } from '../core/metalwork.js'

export const newLinen = getMaterial('linen-net')
const tissue = getMaterial('dyed-paper')
export function fishLantern(f, x, y, z, s = 1, a = 0, ceiling = null) {
  let g = Fwd(f, x, z, a),
    save = [phase, section]
  const hinge = g(0, y + 0.483 * s, 0),
    warm = 0xdc4319,
    red = 0xbe2418,
    amber = 0xffb039
  let stop = mechanize(hinge, g(0, 0, 1).sub(g(0, 0, 0)), 0.069, 7)
  const pt = (X, H, D) => g(X * s, y + H * s, D * s)
  // The body is stretched tissue over wire hoops. A green-gold crescent
  // lights each scale. Both eyes and all six fins carry their own returns.
  const shell = (t, v, d = 0) => {
    let A = v * tau,
      U = (t - 0.5) * PI,
      rad = cos(U) * (0.995 - 0.128 * sin(U)),
      C = 1 + 0.006 * sin(t * 135 + 3 * v) + 0.004 * sin(61 * v + 9 * t)
    return pt(
      0.236 * sin(U),
      0.156 * rad * cos(A) * C + d * cos(A) + 0.018 * sin(U),
      0.127 * rad * sin(A) * C + d * sin(A),
    )
  }
  surface(39, 53, (u, v) => shell(u, v), tissue, warm)
  for (let j = 1; j < 12; j++) {
    let t = j / 12
    scratchLine(37, (u) => shell(t, u, 0.0018), 0.0021 * s, j === 3 ? 0xffbf42 : 0xd67225, newLinen, 5, true)
  }
  for (let k = 0; k < 7; k++)
    scratchLine(25, (u) => shell(u, k / 7, 0.0018), 0.00153 * s, 0xce4422, newLinen, 4)
  for (let sg of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        let v = 0.081 + i * 0.078 + 0.029 * (j % 2)
        scratchLine(
          18,
          (t) => shell(0.404 + j * 0.112 + 0.056 * sin(PI * t), sg * (v + 0.039 * cos(PI * t)), 0.0039),
          0.00223 * s,
          (i + j) % 4 ? 0xd69d47 : 0x548451,
          newLinen,
          5,
        )
      }
    // The painted eye lies on the slanted surface of the cheek. A disk
    // parallel to the world plane would sink halfway into the paper body.
    const E = pt(-0.145, 0.031, 0.108 * sg),
      theta = g.a - 0.416 * sg
    const axis = g(-0.405, 0, 0.914 * sg).sub(g(0, 0, 0))
    const side = g(0.914, 0, 0.405 * sg).sub(g(0, 0, 0))
    const eye = (dx, dy, d) =>
      E.clone()
        .addScaledVector(axis, d * s)
        .addScaledVector(side, dx * s)
        .add(g(0, dy * s, 0).sub(g(0, 0, 0)))
    for (let [dx, dy, d, r, b, c, m] of [
      [0, 0, 0.001, 0.054, 0.0082, 0x4d2619, newLinen],
      [0, 0, 0.007, 0.049, 0.0082, 0xf1af45, newLinen],
      [0, 0, 0.012, 0.044, 0.0082, 0xf3d09a, oldEnamel],
      [-0.006, 0.003, 0.019, 0.029, 0.0087, 0x271c18, roadRail],
      [-0.016, 0.014, 0.027, 0.0071, 0.0031, 0xffeba2, pearlMix],
      [0.005, -0.011, 0.026, 0.0029, 0.0022, 0xddae6b, oldEnamel],
    ])
      ell(eye(dx, dy, d), r * s, r * s, b * s, c, m, theta)
    // Diverging tail, built up in alternating panels.
    let T = (u, v) =>
      pt(
        0.173 + 0.195 * u + 0.024 * sin(v * 9) * u,
        0.022 + sg * (0.012 + 0.134 * u + 0.125 * (v - 0.5) * (0.63 + u)) + 0.021 * u * sin(PI * u),
        0.022 * sin(PI * u) * v + 0.014 * sin(v * 17) * u,
      )
    surface(23, 27, T, tissue, sg > 0 ? 0xe95416 : 0xba330e)
    for (let j = 0; j <= 6; j++) scratchLine(13, (u) => T(u, j / 6), 0.0024 * s, 0xb44413, newLinen, 4)
    scratchLine(26, (u) => T(1, u), 0.0051 * s, 0xebb744, newLinen, 5)
    let wing = (u, v) =>
      pt(
        -0.063 + 0.128 * u,
        -0.023 - 0.062 * u + 0.067 * v * u,
        sg * (0.117 + 0.061 * u + 0.016 * sin(v * 6)),
      )
    surface(9, 9, wing, tissue, 0xf18529)
    for (let j = 0; j < 3; j++) scratchLine(8, (t) => wing(t, j * 0.5), 0.00248 * s, 0xeaab21, newLinen, 3)
  }
  let dorsal = (u, v) =>
    pt(
      -0.112 + 0.299 * u,
      0.121 + 0.038 * sin(PI * u) + 0.068 * sin(PI * u) * v + 0.011 * cos(29 * u) * v,
      0.009 * sin(17 * u),
    )
  surface(26, 12, dorsal, tissue, 0xe94222)
  for (let i = 1; i <= 9; i++) scratchLine(5, (u) => dorsal(i * 0.1, u), 0.0027 * s, 0xdf942f, newLinen, 3)
  for (let k of [-1, 1]) {
    rod(pt(0.113 * k, 0.132, 0.012), hinge, 0.0021 * s, 0xdbb279, cork, 1, 5)
    splineTube(
      [pt(-0.222, -0.009, k * 0.023), pt(-0.238, -0.015, 0), pt(-0.218, -0.043, -0.015 * k)],
      0.0081 * s,
      0xff8a28,
      newLinen,
      10,
      5,
    )
  }
  for (let i = 0; i < 2; i++) {
    let Y = -0.164 - i * 0.027
    ell(pt(-0.009, Y, 0), 0.018 * s, 0.021 * s, 0.018 * s, i ? amber : red, oldEnamel)
  }
  for (let i = 0; i < 26; i++) {
    let d = i * 2.398,
      b = 0.014 * sqrt((i + 0.1) / 26)
    let h = 0.119 + range(0.015, 0.041)
    scratchLine(
      8,
      (t) => pt(-0.009 + b * cos(d) + 0.018 * t * t, -0.199 - h * t, b * sin(d) + 0.004 * sin(4 * t + d)),
      0.0018 * s,
      i % 3 ? 0xc62716 : 0xf29e30,
      curtain,
      4,
    )
  }
  stop()
  // Carry the suspension in the lantern's own frame all the way to the
  // fixing. The offset window frame and the hook share one axis.
  const high = ceiling ?? y + 0.977 * s
  if (high <= hinge.y) throw Error('Lantern hook below the suspension')
  bar(g, 0, y + 0.481 * s, 0, 0, high, 0, 0.003, 0x965e36, cork, 6)
  if (ceiling !== null) {
    ell(g(0, high - 0.004, 0), 0.022, 0.012, 0.022, 0x886137, cork)
    ell(g(0, high - 0.027, 0), 0.0066, 0.016, 0.0066, 0x6c4327, cork)
  }
  source(g(0, y - 0.148 * s, 0.017), 0xff873c, 0.319 * s, 1.937 * s, 'shop')
  bankID(...save)
}
