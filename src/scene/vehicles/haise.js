import {
  Fwd,
  PI,
  abs,
  bankID,
  bar,
  bx,
  cap,
  clamp,
  contact,
  cos,
  exclude,
  exp,
  face,
  frame,
  hypot,
  metal,
  min,
  mix,
  phase,
  rod,
  section,
  sin,
  sm,
  sqrt,
  surface,
  tau,
} from '../core/geometry.js'
import { fitCabin, surveyVehicle } from './coachwork.js'
import { rubberWheel } from './chassis.js'
import { insetLight } from './microvan.js'
import { curtain, roadRail, rubberMat, textSign } from '../core/signs.js'
import { bicycleChrome } from '../core/lettering.js'
import { carPress, lensCover, oldPlate } from './drivetrain.js'
import { oldEnamel } from '../../materials/tableware.js'
import { pressed, roundPerimeter } from '../core/rounded.js'
import { bentRack, scratchLine } from '../core/metalwork.js'
import { carcoat, nickel } from '../../materials/vehicles.js'

// A long-wheelbase, four-row high-roof shuttle. Its geometry differs from the
// short commercial van in section, axle spacing, cabin and sliding door rails.
function shuttle(f) {
  let prev = [phase, section]
  const white = 0xe1ddd0,
    skirt = 0x687c86,
    glassRubber = 0x242a29,
    trim = 0x969687
  let state = (glass) => bankID(503, glass ? 'van-glass' : 'van')
  state(false)
  let L = 2.273,
    W = 0.873,
    ax = [-1.287, 1.303],
    R = 0.315,
    H = 0.999,
    H2 = 1.782,
    b = 0.256,
    K = 0x262925
  const clr = 0x466277
  surveyVehicle(f, 'coach', 4.801, W * 2, 2.063, ax, '海狮式高顶客车', '粤D·52067', white)
  let upper = (y) => clamp((y - H) / (H2 - H))
  let rear = (y) => -L + 0.077 * upper(y) ** 2 + 0.031 * (1 - sm((y - b) / 0.244))
  let front = (y) =>
    L -
    0.039 * clamp((y - b) / 0.494) -
    0.038 * clamp((y - 0.713) / 0.247) -
    0.493 * clamp((y - 0.894) / 0.885) ** 1.23
  let w = (y) =>
    W -
    0.061 * upper(y) ** 1.51 -
    0.027 * (1 - clamp((y - b) / 0.126)) ** 2 +
    0.008 * exp(-((y - 0.697) ** 2) / 0.001)
  let rad = (y) => 0.145 + 0.038 * exp(-((y - 0.928) ** 2) / 0.029)
  const start = (y) => rear(y) + rad(y),
    finish = (y) => front(y) - rad(y)
  const chart = (s, z, y, d = 0) => f(s * (w(y) + d + 0.005 * (1 - (z / L) ** 2)), y, z)
  let ring = (x, y, s, d = 0) =>
    f(x, y, (s > 0 ? front(y) : rear(y)) + s * (d + 0.024 * (1 - (x / (w(y) - rad(y))) ** 2)))
  let rangeZ = (x, y, a, b) => mix(start(y), finish(y), (x - a) / (b - a))
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) {
      let round = (u, y, d = 0) =>
        f(
          s * (w(y) - rad(y) + (rad(y) + d) * cos(u * PI * 0.5)),
          y,
          (j === 1 ? finish(y) : start(y)) + j * (rad(y) + d) * sin(u * PI * 0.5),
        )
      for (let [low, high, c] of [
        [b, 0.706, skirt],
        [0.706, H2, white],
      ])
        surface(13, 34, (u, v) => round(u, mix(low, high, v)), carcoat, c)
      for (let y of [0.692, 0.719]) scratchLine(11, (a) => round(a, y, 0.004), 0.006, 0x2c3232, rubberMat, 5)
    }
    let lower = (z) => {
      let dist = min(abs(z - ax[0]), abs(z - ax[1]))
      if (dist > 0.388) return b
      return 0.311 + 0.377 * sqrt(1 - (dist / 0.388) ** 2)
    }
    let steps = Array.from({ length: 112 }, (_, j) => mix(-2.001, 1.979, j / 111))
    for (let zz of ax) for (let i = 0; i <= 48; i++) steps.push(zz + 0.3881 * cos((PI * i) / 48))
    steps = [-2.1, ...steps.sort((a, b) => a - b), 2.128]
    let base = steps[0],
      end = steps.at(-1)
    let hull = (z, y, d = 0) => {
      if (z < -1.842) z += sm((-1.842 - z) / (-1.842 - base)) * (start(y) - base)
      if (z > 1.839) z += sm((z - 1.839) / (end - 1.839)) * (finish(y) - end)
      let dd = min(...ax.map((k) => hypot(z - k, y - 0.314)))
      return chart(s, z, y, d + 0.024 * exp(-((dd - 0.405) ** 2) / 0.0009))
    }
    let at = (u) => steps[Math.round(u * (steps.length - 1))]
    surface(steps.length - 1, 12, (u, v) => hull(at(u), mix(lower(at(u)), 0.707, v)), carcoat, skirt)
    surface(steps.length - 1, 12, (u, v) => hull(at(u), mix(0.707, H, v)), carcoat, white)
    surface(steps.length - 1, 3, (u, v) => hull(at(u), lower(at(u)), -0.233 * v), rubberMat, 0x232925)
    for (let axle of ax) {
      let axPt = (u, y = 0, d = 0) =>
        chart(s, axle + (0.388 + y) * cos(PI * u), 0.311 + (0.377 + y) * sin(PI * u), d)
      surface(52, 5, (u, v) => axPt(u, 0.008, -0.23 * v), rubberMat, 0x272c29)
      surface(44, 5, (u, v) => axPt(u, 0.034 * v, 0.023 + 0.006 * sin(PI * v)), carcoat, skirt)
      scratchLine(33, (u) => axPt(u, 0.0, 0.011), 0.007, K, rubberMat)
      rubberWheel(f, s * 0.749, axle, R, R + 0.007, 0.102, false, 0)
      // Convex chrome caps with six pressed recesses replace the small van hubs.
      cap(f, s * 0.842, R + 0.007, axle, s * 0.866, R + 0.007, axle, 0.19, 0.168, 0xaaa899, bicycleChrome, 26)
      cap(
        f,
        s * 0.863,
        R + 0.007,
        axle,
        s * 0.883,
        R + 0.007,
        axle,
        0.095,
        0.079,
        0x858575,
        bicycleChrome,
        20,
      )
      for (let k = 0; k < 6; k++) {
        let a = (k * tau) / 6
        cap(
          f,
          s * 0.866,
          R + 0.007 + 0.128 * cos(a),
          axle + 0.128 * sin(a),
          s * 0.868,
          R + 0.007 + 0.128 * cos(a),
          axle + 0.128 * sin(a),
          0.027,
          0.029,
          0x363832,
          rubberMat,
          10,
        )
        cap(
          f,
          s * 0.877,
          R + 0.007 + 0.06 * cos(a),
          axle + 0.06 * sin(a),
          s * 0.887,
          R + 0.007 + 0.06 * cos(a),
          axle + 0.06 * sin(a),
          0.013,
          0.009,
          0xaea886,
          metal,
          7,
        )
      }
      bx(f, s * 0.738, 0.222, axle - 0.417, 0.211, 0.247, 0.017, 0x383735, rubberMat, true)
      contact(f(s * 0.749, 0.012, axle), 0.575, 0.801, f.a, 0.848)
    }
    const D0 = -0.778,
      D1 = 0.774
    for (let [k, [lo, hi]] of [
      [start, (y) => D0],
      [(y) => D0, (y) => D1],
      [(y) => D1, finish],
    ].entries()) {
      let A = lo(H),
        B = hi(H)
      let map = (z, y, d = 0) => chart(s, mix(lo(y), hi(y), (z - A) / (B - A)), y, d)
      insetLight(
        map,
        [A, B, H, H2],
        [A + (k ? 0.041 : 0.053), B - (k === 2 ? 0.036 : 0.049), H + (k === 2 ? 0.042 : 0.079), H2 - 0.052],
        k === 2 ? 0.109 : 0.083,
        white,
        state,
        'coach',
        0.003,
      )
      if (k < 2) {
        let Z = (A + B) / 2
        for (let a of [-0.022, 0, 0.022])
          scratchLine(
            12,
            (t) => map(Z + a, mix(H + 0.101, H2 - 0.071, t), 0.003),
            a ? 0.006 : 0.0141,
            glassRubber,
            rubberMat,
          )
        let a = Fwd(f, s * (w(1.36) + 0.012), Z + 0.099, (s * PI) / 2)
        carPress(a, 0, 1.368, 0, 0.084, 0.034, 0.034, 0.011, 0, K, rubberMat)
        // Drawn-back, pleated interior curtains.
        for (let j of [-1, 1]) {
          surface(
            15,
            15,
            (u, v) => {
              let y = mix(H + 0.109, H2 - 0.047, v),
                d = 0.119 + 0.074 * cos(2 * PI * v)
              let x = (j < 0 ? A + 0.036 : B - 0.036) - j * (d * u + 0.028)
              return map(x, y, -0.054 + 0.012 * cos(5 * tau * u))
            },
            curtain,
            0xbdb8a3,
          )
          scratchLine(
            13,
            (u) => map((j < 0 ? A + 0.039 : B - 0.039) - j * (0.046 * u + 0.027), 1.379, -0.032),
            0.01,
            0x826c4d,
            curtain,
            4,
          )
        }
      }
      for (let [y, d, c] of [
        [0.684, 0.011, 0x374041],
        [0.703, 0.007, 0xc4b190],
        [0.959, 0.0033, 0x777465],
      ]) {
        scratchLine(22, (u) => map(mix(A + 0.007, B - 0.007, u), y, 0.007), d, c, metal, 6)
      }
      // Reproduce a period coloured belt as layered paint, bending over the body.
      surface(
        29,
        3,
        (u, v) => {
          let z = mix(A + 0.015, B - 0.015, u),
            t = clamp((z + 2.061) / 4.143)
          let h = 0.706 + 0.193 * (1 - t) ** 2 + 0.014 * t
          return map(z, h + v * (0.019 + 0.042 * (1 - t)), 0.006)
        },
        carcoat,
        clr,
      )
      for (let i = 0; i < 6; i++)
        scratchLine(
          21,
          (t) => {
            let z = mix(A + 0.015, B - 0.015, t),
              l0 = clamp((z + 2.061) / 4.143)
            return map(z, 0.734 + (0.019 * i + 0.083) * (1 - l0) ** 2, 0.005)
          },
          0.0027,
          i % 2 ? 0xc3ae75 : 0x628596,
          carcoat,
          4,
        )
    }
    // Right side sliding door. Driver side is a fixed panel on the rear half.
    for (let x of s < 0 ? [D0, D1] : [D1]) {
      scratchLine(23, (v) => hull(x, mix(0.312, H2 - 0.009, v), 0.007), 0.0056, 0x45453d, rubberMat, 5)
      if (x === D1) {
        scratchLine(
          28,
          (u) => hull(mix(D1, 0.883, u), mix(0.321, 0.556, u), 0.007),
          0.0047,
          0x393b35,
          rubberMat,
        )
        scratchLine(
          28,
          (u) => hull(mix(0.812, 1.637, u), 0.597 + 0.116 * sin(PI * u), 0.007),
          0.0046,
          0x373931,
          rubberMat,
        )
      }
    }
    if (s < 0) {
      scratchLine(28, (u) => hull(mix(D0, D1, u), 0.324, 0.007), 0.0051, K, rubberMat)
      scratchLine(28, (u) => hull(mix(-2.061, -0.838, u), 0.877, 0.006), 0.021, 0x454b4f, rubberMat)
      scratchLine(28, (u) => hull(mix(-2.055, -0.843, u), 0.889, 0.017), 0.007, 0xa6aa98, metal)
    }
    for (let [k, z] of (s < 0 ? [0.941, 0.66] : [0.941]).entries()) {
      let g = Fwd(f, s * 0.885, z, (s * PI) / 2)
      carPress(g, 0, 0.908, 0.004, k ? 0.06 : 0.171, k ? 0.159 : 0.052, 0.017, 0.019, 0, K, rubberMat)
      if (k) pressed(g, 0, 0.908, 0.03, 0.023, 0.118, 0.042, 0.011, 0x6f6e62, metal, 2)
      else pressed(g, 0.012, 0.915, 0.029, 0.132, 0.023, 0.03, 0.009, 0xb4ac97, bicycleChrome, 2)
    }
    bentRack(
      f,
      [
        [s * 0.842, 1.073, 1.692],
        [s * 0.931, 1.109, 1.681],
        [s * 0.957, 1.161, 1.669],
      ],
      0.036,
      K,
      rubberMat,
      14,
      7,
    )
    let mirror = Fwd(f, s * 0.989, 1.683, PI + s * 0.217)
    carPress(mirror, 0, 1.206, 0, 0.242, 0.199, 0.141, 0.065, 0, white, carcoat)
    carPress(mirror, 0, 1.206, 0.031, 0.214, 0.172, 0.035, 0.049, 0, K, rubberMat)
    carPress(mirror, 0, 1.208, 0.052, 0.191, 0.152, 0.028, 0.035, 0, 0x929587, nickel)
  }
  for (let s of [-1, 1]) {
    const X = 0.736
    let nose = (x, y, d = 0) => ring((x * (w(y) - rad(y))) / X, y, s, d)
    for (let [lo, hi, c] of [
      [b, 0.706, skirt],
      [0.706, H, white],
    ])
      surface(33, 18, (u, v) => nose(X * (2 * u - 1), mix(lo, hi, v)), carcoat, c)
    insetLight(
      nose,
      [-X, X, H, H2],
      [-0.709, 0.709, H + (s > 0 ? 0.056 : 0.079), H2 - 0.023],
      0.086,
      white,
      state,
      'coach',
      0.023,
    )
    let g = Fwd(f, 0, L * s, s < 0 ? PI : 0)
    const press = (x, y, z, wd, h, r, c, m, d = 0.094) => carPress(g, x, y, z, wd, h, d, r, 0, c, m, 0.177)
    if (s > 0) {
      for (let a of [-0.701, -0.036]) {
        scratchLine(21, (u) => nose(a + 0.599 * u, 1.098 + 0.056 * u, 0.008), 0.0114, 0x30322f, rubberMat)
        rod(nose(a + 0.483, 1.037, 0.021), nose(a + 0.28, 1.133, 0.023), 0.0096, K, rubberMat, 1, 5)
      }
      press(0, 0.855, 0.021, 0.891, 0.208, 0.032, 0x83857a, oldPlate)
      press(0, 0.855, 0.033, 0.836, 0.165, 0.027, 0x202526, rubberMat)
      for (let j = -2; j <= 2; j++) bx(g, 0, 0.857 + j * 0.027, 0.051, 0.828, 0.009, 0.009, 0x85867b, nickel)
      press(0, 0.853, 0.068, 0.104, 0.128, 0.021, 0x9c3821, oldEnamel)
      for (let j of [-1, 1]) {
        let x = j * 0.624
        press(x, 0.826, 0.027, 0.381, 0.231, 0.037, 0x484841, roadRail)
        press(x, 0.826, 0.051, 0.352, 0.206, 0.031, 0xa29d8a, nickel)
        press(x - 0.044 * j, 0.825, 0.066, 0.229, 0.161, 0.017, 0xd2d1bb, lensCover)
        press(x + 0.113 * j, 0.818, 0.071, 0.081, 0.157, 0.012, 0xc8873a, lensCover)
        press(x, 0.581, 0.101, 0.262, 0.058, 0.016, 0x3d3e39, metal)
        press(x, 0.58, 0.113, 0.221, 0.046, 0.009, 0xc6b184, lensCover)
      }
      press(0, 0.389, 0.086, 0.947, 0.126, 0.038, 0x1f2729, rubberMat)
      for (let j of [0, 1, 2]) bx(g, 0, 0.357 + j * 0.032, 0.109, 0.872, 0.011, 0.022, 0x636665, metal)
    } else {
      for (let j = 0; j < 9; j++)
        scratchLine(
          15,
          (u) => nose(-0.613 + u * 1.226, 1.151 + 0.061 * j, -0.009),
          0.0013,
          0xa07649,
          metal,
          4,
        )
      press(0, 0.831, 0.033, 0.579, 0.104, 0.021, 0x30302e, metal)
      for (let j of [-1, 1]) {
        let x = j * 0.662
        press(x, 0.86, 0.099, 0.166, 0.477, 0.031, 0x322c29, rubberMat)
        for (let [n, c] of [0x782110, 0xe1dcc4, 0x992719, 0xc98422].entries())
          press(x, 0.694 + n * 0.111, 0.117, 0.149, 0.102, 0.012, c, lensCover)
        scratchLine(21, (u) => nose(0.618 * j, 0.573 + 1.121 * u, 0.005), 0.005, 0x31332f, rubberMat)
      }
    }
    press(0, 0.459, 0.057, 1.752, 0.361, 0.084, skirt, carcoat, 0.341)
    press(0, 0.622, 0.086, 1.739, 0.074, 0.023, 0x282f2e, rubberMat, 0.292)
    let h = s > 0 ? 0.438 : 0.69
    press(0, h, 0.12, 0.476, 0.159, 0.018, 0x333737, metal)
    face(g, 0, h, 0.134, 0.437, 0.131, textSign('粤D·52067', '#213f72', '#e8dcb9', 'Swatow Hei', 'plain'))
  }
  const z0 = (rear(H2) + front(H2)) * 0.5,
    d = (front(H2) - rear(H2)) * 0.5
  let prof = [
    [0, 0],
    [-0.009, 0.027],
    [0.001, 0.047],
    [0.019, 0.074],
    [0.043, 0.169],
    [0.074, 0.213],
    [0.119, 0.247],
    [0.207, 0.258],
  ]
  function room(u, i) {
    const [delta, h] = prof[i],
      p = roundPerimeter(w(H2) - delta, d - delta, 0.154, u)
    return f(p[0], H2 + h, p[1] + z0)
  }
  surface(80, prof.length - 1, (u, t) => room(u, Math.round(t * (prof.length - 1))), carcoat, white)
  scratchLine(94, (u) => room(u, 1), 0.009, 0x928b78, metal, 5, true)
  surface(88, 12, (u, v) => room(u, prof.length - 1).lerp(f(0, 2.063, z0), v), carcoat, white)
  for (let i of [-1, 1])
    for (let j = 0; j < 3; j++)
      bar(
        f,
        i * (0.231 + 0.111 * j),
        2.05,
        -1.848,
        i * (0.231 + 0.111 * j),
        2.05,
        1.347,
        0.012,
        white,
        carcoat,
      )
  fitCabin(f, 'coach', W, [1.14, 0.199, -0.764, -1.739])
  pressed(f, 0, 0.316, 0, 1.071, 0.187, 4.151, 0.051, 0x312e2a, rubberMat, 2)
  contact(f(0, 0.016, 0), 2.493, 5.977, f.a, 0.873)
  exclude(f, 1.886, 4.863)
  bankID(...prev)
}

export function parkShuttle() {
  shuttle(frame(-8.129, -55.731, 0.078))
}
