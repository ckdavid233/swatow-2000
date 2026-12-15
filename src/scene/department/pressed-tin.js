import { Fwd, PI, tau, sin, cos, bar, bx, cap, ell, surface, mechanize } from '../core/geometry.js'
import { splineTube } from '../core/lettering.js'
import { roadRail, rubberMat } from '../core/signs.js'
import { satin, hansom } from '../../materials/department.js'
import { oldEnamel } from '../../materials/tableware.js'

const red = 0x8a2818,
  brass = 0xb3975b,
  ivory = 0xecd9ae
// Pressed tin has a very different silhouette from a row of boxes: two
// continuous bends along the roof and a larger radius at the pale drip rail.
function skin(q, y, levels, col, mat) {
  // Alternate long straight runs with closely sampled quarter-round ends.
  const ring = (levels) =>
    levels.map(([h, w, d, r]) => {
      const points = []
      for (let n = 0; n < 4; n++)
        for (let k = 0; k <= 7; k++) {
          const a = (n + k / 7) * PI * 0.5
          points.push(
            q(
              (n === 0 || n === 3 ? 1 : -1) * (w - r) + r * cos(a),
              y + h,
              (n < 2 ? 1 : -1) * (d - r) + r * sin(a),
            ),
          )
        }
      points.push(points[0])
      return points
    })
  const rows = ring(levels)
  surface(
    32,
    levels.length - 1,
    (u, v) => rows[Math.round(v * (levels.length - 1))][Math.round(32 * u)],
    mat,
    col,
  )
}

export function pressedShell(q, y, col) {
  skin(
    q,
    y,
    [
      [0.031, 0.113, 0.037, 0.012],
      [0.032, 0.118, 0.043, 0.014],
      [0.036, 0.121, 0.045, 0.012],
      [0.048, 0.123, 0.046, 0.011],
      [0.068, 0.123, 0.046, 0.011],
      [0.074, 0.122, 0.045, 0.012],
    ],
    col,
    oldEnamel,
  )
  skin(
    q,
    y,
    [
      [0.068, 0.122, 0.045, 0.011],
      [0.071, 0.124, 0.046, 0.012],
      [0.075, 0.123, 0.0455, 0.012],
      [0.082, 0.121, 0.045, 0.012],
      [0.118, 0.12, 0.044, 0.013],
      [0.124, 0.117, 0.042, 0.013],
    ],
    ivory,
    oldEnamel,
  )
  skin(
    q,
    y,
    [
      [0.121, 0.119, 0.044, 0.01],
      [0.123, 0.122, 0.0462, 0.012],
      [0.125, 0.122, 0.046, 0.012],
      [0.129, 0.118, 0.042, 0.012],
      [0.132, 0.114, 0.037, 0.013],
      [0.135, 0.108, 0.026, 0.009],
      [0.136, 0.095, 0.002, 0.001],
      [0.136, 0.095, 0, 0],
    ],
    ivory,
    oldEnamel,
  )
  skin(
    q,
    y,
    [
      [0.122, 0.1221, 0.0463, 0.012],
      [0.1237, 0.1221, 0.0463, 0.012],
    ],
    brass,
    hansom,
  )
  for (let k = -1; k <= 1; k++)
    bar(q, -0.067, y + 0.1351, 0.012 * k, 0.08, y + 0.1351, 0.012 * k, 0.00161, brass, hansom, 7)
  for (let k = 0; k < 8; k++)
    bx(q, -0.039 + k * 0.0117, y + 0.1371, 0, 0.0037, 0.0019, 0.036, 0x806743, satin)
  for (let sign of [-1, 1]) {
    bx(q, 0, y + 0.077, sign * 0.0466, 0.219, 0.00148, 0.0015, red, oldEnamel)
    for (let d of [-1, 1])
      for (let j = 0; j < 3; j++)
        ell(q(d * (0.058 + j * 0.024), y + 0.0637, sign * 0.04631), 0.00094, 0.00094, 0.00061, brass, hansom)
    for (let k = -3; k <= 3; k++) {
      const x = k * 0.0326
      // Rounded dark rubber surrounds pressed into the printed window edge.
      for (const [r, dep, color] of [
        [0.0043, 0.0469, 0x332e1e],
        [0.00318, 0.0472, 0xd5c69e],
      ]) {
        const edge = []
        for (let n = 0; n < 4; n++)
          for (let m = 0; m <= 4; m++) {
            let a = (n + m / 4) * PI * 0.5
            edge.push(
              q(
                x + (n === 0 || n === 3 ? 1 : -1) * 0.0105 + r * cos(a),
                y + 0.1038 + (n < 2 ? 1 : -1) * 0.0133 + r * sin(a),
                sign * dep,
              ),
            )
          }
        splineTube(edge, 0.00054, color, roadRail, 27, 5, true)
      }
      // A sliver of ivory window catch and two different panes.
      bar(
        q,
        x - 0.011,
        y + 0.111,
        sign * 0.04732,
        x + 0.011,
        y + 0.111,
        sign * 0.04732,
        0.00059,
        brass,
        hansom,
        7,
      )
      if (k % 3 === 0) bx(q, x + 0.008, y + 0.107, sign * 0.04736, 0.004, 0.00147, 0.00096, 0xb5986b, satin)
    }
    let side = Fwd(q, 0, 0, sign < 0 ? PI : 0)
    for (let x of [0.052 * sign, 0.078 * sign]) {
      bar(side, x, y + 0.029, 0.04672, x, y + 0.081, 0.04672, 0.00063, 0x412c23, roadRail, 5)
    }
    bx(side, 0.065 * sign, y + 0.038, 0.04656, 0.024, 0.0021, 0.0016, 0xcdbe98, satin)
    bx(side, 0.056 * sign, y + 0.056, 0.04726, 0.0032, 0.0017, 0.0006, ivory, hansom)
    bar(q, 0.101, y + 0.106, sign * 0.045, 0.116, y + 0.102, sign * 0.061, 0.00119, brass, hansom, 8)
    ell(q(0.116, y + 0.102, sign * 0.061), 0.0031, 0.0068, 0.0054, 0xb9b8a4, satin, q.a)
    const head = Fwd(q, 0.12 * sign, 0, (sign * PI) / 2)
    bx(head, 0, y + 0.078, 0.0034, 0.068, 0.0014, 0.0019, brass, hansom)
    for (let k of [-1, 1]) {
      bar(head, k * 0.026, y + 0.086, 0.007, k * 0.007, y + 0.102, 0.0069, 0.00111, 0x2e2c23, rubberMat, 6)
      bar(head, k * 0.031, y + 0.086, 0.007, k * 0.021, y + 0.106, 0.0069, 0.00076, brass, hansom, 6)
      cap(
        head,
        0.029 * k,
        y + 0.07,
        0.003,
        0.029 * k,
        y + 0.07,
        0.005,
        0.0022,
        0.0024,
        0xe79125,
        oldEnamel,
        10,
      )
    }
    for (let k = 0; k < 7; k++)
      bar(
        head,
        -0.017 + 0.0057 * k,
        y + 0.049,
        0.006,
        -0.017 + 0.0057 * k,
        y + 0.065,
        0.006,
        0.00054,
        brass,
        hansom,
        5,
      )
  }
}

// The rotating assembly also carries the body. Each hub uses a nested
// local spin, travelling a circumference for every revolution of a tyre.
export function hub(q, x, h, sign) {
  const centre = q(x, h, sign * 0.05),
    axle = q(0, 0, 1).sub(q(0, 0, 0))
  const finish = mechanize(centre, axle, 1, 42)
  for (const [R, W, C] of [
    [0.0248, 0.00056, 0x4d4232],
    [0.0207, 0.00156, 0xe1ca98],
    [0.014, 0.00089, 0xd4b770],
  ]) {
    const pts = Array.from({ length: 23 }, (_, j) =>
      q(x + R * cos((tau * j) / 23), h + R * sin((tau * j) / 23), sign * 0.05011),
    )
    splineTube(pts, W, C, oldEnamel, 30, 6, true)
  }
  for (let k = 0; k < 6; k++) {
    const a = (k * PI) / 3
    const u = x + 0.0111 * cos(a),
      v = h + 0.0111 * sin(a)
    cap(q, u, v, sign * 0.05, u, v, sign * 0.0516, 0.00125, 0.00105, k === 1 ? 0x796744 : brass, hansom, 8)
  }
  ell(q(x, h, sign * 0.0512), 0.0067, 0.0067, 0.0027, 0xb79761, hansom, q.a)
  finish()
}
