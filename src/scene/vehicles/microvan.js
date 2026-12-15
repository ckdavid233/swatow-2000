import { curtain, rubberMat, textSign } from '../core/signs.js'
import { bicycleChrome, splineTube } from '../core/lettering.js'
import { pressed, roundPerimeter } from '../shops/barber.js'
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
  max,
  metal,
  min,
  mix,
  phase,
  pow,
  rod,
  section,
  sin,
  sm,
  sqrt,
  surface,
} from '../core/geometry.js'
import { carcoat, nickel, rubberWheel, wGlass } from './chassis.js'
import { carPress, lensCover, oldPlate } from './drivetrain.js'
import { bentRack } from './bicycles.js'
import { oldEnamel } from '../props/utensils.js'
import { fitCabin, surveyVehicle } from './coachwork.js'

// A cab-over mini truck of the turn of the century. Lofted sections share
// press lines and tangents across the jambs, eaves, front cowl and wheel arches.
function scratchLine(n, pt, d, C = 0x3a3932, m = rubberMat, k = 5, loop = false) {
  let a = Array.from({ length: n + (loop ? 0 : 1) }, (_, j) => pt(j / n))
  return splineTube(a, d, C, m, n, k, loop)
}
function insetLight(panel, outer, inner, r, body, doGlass, src = 'van', curve = 0.008, closed = false) {
  // panel(u,v,offset) is a local chart of the doubly curved shell, in metres.
  // Sweep the paint, folded lip, rubber gasket and optical glass separately.
  let [x0, x1, y0, y1] = outer,
    [l, h, b, t] = inner
  let mp = (u, v, on, dw = 0) => {
    let [x, y] = roundPerimeter(
      (on ? h - l : x1 - x0) * 0.5 + dw,
      (on ? t - b : y1 - y0) * 0.5 + dw,
      on ? r + dw : 0,
      u,
    )
    return [x + (on ? h + l : x1 + x0) * 0.5, y + (on ? t + b : y1 + y0) * 0.5]
  }
  let edge = (s, d = 0, w = 0) => {
    let [a, b] = mp(s, 1, true, w)
    return panel(a, b, d)
  }
  const N = 88
  surface(
    N,
    3,
    (s, v) => {
      let [u0, k0] = mp(s, 0, false),
        [u1, k1] = mp(s, 1, true)
      return panel(mix(u0, u1, v), mix(k0, k1, v), v * 0.001)
    },
    carcoat,
    body,
  )
  const lip = (a, b, c, d, C, M) => surface(N, 2, (u, t) => edge(u, mix(b, d, t), mix(a, c, t)), M, C)
  lip(0, 0.001, -0.006, 0.003, body, carcoat)
  lip(-0.006, 0.003, -0.012, 0.009, 0x393835, rubberMat)
  lip(-0.012, 0.009, -0.024, 0.004, 0x2e2d29, rubberMat)
  lip(-0.024, 0.004, -0.027, -0.012, 0x272826, rubberMat)
  if (!closed) lip(-0.019, 0.007, -0.022, 0.007, 0x5a5851, metal)
  if (!closed) doGlass(true)
  surface(
    N,
    7,
    (s, t) => {
      let [u, v] = mp(s, 1, true, -0.026)
      return panel(
        mix(u, (l + h) * 0.5, t),
        mix(v, (b + inner[3]) * 0.5, t),
        -0.01 + curve * (1 - (1 - t) ** 2),
      )
    },
    closed ? carcoat : wGlass,
    closed ? body : 0xb1c9c4,
  )
  if (!closed) doGlass(false)
}
function microVan(f, mail = false) {
  let old = [phase, section],
    stage = 503,
    coat = mail ? 0x246748 : 0xd5d2c2,
    roof = mail ? 0x2d6e51 : 0xe4dfd1
  let gloss = 0xbab7ac,
    dark = 0x323330,
    steel = 0x6b685a,
    amber = 0xd48d39
  let W = 0.762,
    L = 1.798,
    R = 0.279,
    XW = 0.661,
    Zax = [-1.086, 1.151],
    Y = 0.283,
    Y1 = 0.946,
    Y2 = 1.65
  function glazing(on) {
    bankID(stage, on ? 'van-glass' : 'van')
  }
  glazing(false)
  const high = (y) => clamp((y - Y1) / (Y2 - Y1))
  const width = (y) =>
    W -
    0.021 * pow(max(0, (0.547 - y) / 0.298), 2) -
    0.055 * high(y) ** 1.741 +
    0.0055 * exp(-((y - 0.784) ** 2) / 0.0004) -
    0.007 * exp(-((y - 0.523) ** 2) / 0.00053)
  const front = (y) =>
    L -
    0.059 * clamp((y - 0.348) / 0.444) ** 2 -
    0.139 * clamp((y - 0.782) / 0.365) -
    0.368 * clamp((y - 1.05) / 0.611)
  const rear = (y) => -L + 0.044 * high(y) ** 1.618 + 0.019 * (1 - clamp((y - Y) / 0.229)) ** 2
  const radius = (y) => 0.118 - 0.033 * high(y)
  const zlow = (y) => rear(y) + radius(y),
    zhigh = (y) => front(y) - radius(y)
  const side = (s, z, h, d = 0) => f(s * (width(h) + d + 0.0035 * (1 - (z / L) ** 2)), h, z)
  const hood = (s, x, y, d = 0) =>
    f(x, y, (s > 0 ? front(y) : rear(y)) + s * (d + 0.024 * (1 - (x / (width(y) - radius(y))) ** 2)))
  const column = (s, b, y, u, d = 0) => {
    let a = u * PI * 0.5,
      R = radius(y)
    return f(s * (width(y) - R + (R + d) * cos(a)), y, (b > 0 ? zhigh(y) : zlow(y)) + b * (R + d) * sin(a))
  }
  for (let s of [-1, 1])
    for (let b of [-1, 1]) surface(11, 56, (u, t) => column(s, b, mix(Y, Y2, t), u), carcoat, coat)
  for (let s of [-1, 1]) {
    function arch(z) {
      let D = Math.min(...Zax.map((k) => abs(z - k)))
      return D > 0.352 ? Y : Math.max(Y, 0.286 + 0.337 * sqrt(max(0, 1 - (D / 0.352) ** 2)))
    }
    // The lower panels have a rolled raised lip following each real wheel opening.
    const list = Array.from({ length: 113 }, (_, i) => mix(-1.629, 1.574, i / 112))
    for (let x of Zax) for (let i = 0; i <= 48; i++) list.push(x + 0.3521 * cos((i * PI) / 48))
    list.push(zlow(0.29), zhigh(0.29))
    list.sort((a, b) => a - b)
    let lower = (Z) => list[Math.round(Z * (list.length - 1))]
    function patch(z, y, d = 0) {
      let t = (z - zlow(0.29)) / (zhigh(0.29) - zlow(0.29))
      let diff =
        t > 0.92
          ? sm((t - 0.92) / 0.08) * (zhigh(y) - zhigh(0.29))
          : t < 0.08
            ? sm((0.08 - t) / 0.08) * (zlow(y) - zlow(0.29))
            : 0
      return side(s, z + diff, y, d)
    }
    surface(
      list.length - 1,
      27,
      (u, v) => {
        let z = lower(u),
          y = mix(arch(z), Y1, v)
        let dist = min(...Zax.map((zz) => hypot(z - zz, (y - 0.285) * 1.043)))
        let pressed = 0.033 * exp(-((dist - 0.37) ** 2) / 0.00084)
        return patch(z, y, pressed)
      },
      carcoat,
      coat,
    )
    surface(
      list.length - 1,
      2,
      (u, v) => {
        let z = lower(u)
        return patch(z, arch(z) + 0.013 * v, -0.237 * v)
      },
      rubberMat,
      0x332f27,
    )
    for (let z of Zax) {
      rubberWheel(f, s * XW, z, R, R + 0.008, 0.081, false, z > 0 ? -0.079 : 0)
      let arc = (a, extra = 0, d = 0) =>
        side(s, z + (0.352 + extra) * cos(a * PI), 0.286 + (0.337 + extra) * sin(a * PI), d)
      surface(40, 4, (a, v) => arc(a, v * 0.028, 0.021 + 0.009 * sin(v * PI)), carcoat, coat)
      scratchLine(33, (a) => arc(a, 0, 0.017), 0.0055, 0x423b2e, rubberMat)
      surface(36, 7, (a, v) => arc(a, 0.016, -0.023 - v * 0.231), rubberMat, 0x262622)
      let p = Fwd(f, 0.661 * s, z - 0.38)
      bx(p, 0, 0.208, 0, 0.159, 0.234, 0.018, 0x242320, rubberMat, true)
      for (let j of [-0.052, 0, 0.052]) bx(p, j, 0.181, -0.011, 0.007, 0.142, 0.006, 0x38362f, rubberMat)
      contact(f(s * XW, 0.011, z), 0.434, 0.648, f.a, 0.858)
    }
    // Separate rear light, sliding side light and driver's vent window.
    let charts = [
      [(t) => zlow(t), () => -0.704],
      [() => -0.704, () => 0.461],
      [() => 0.461, (t) => zhigh(t)],
    ]
    for (let k = 0; k < 3; k++) {
      let [left, right] = charts[k],
        A = left(Y1),
        B = right(Y1)
      let panel = (x, y, d = 0) => {
        let z = mix(left(y), right(y), (x - A) / (B - A))
        return side(s, z, y, d)
      }
      let edges = [A, B, Y1, Y2],
        inner = [
          A + (k === 0 ? 0.07 : 0.05),
          B - (k === 2 ? 0.049 : 0.044),
          Y1 + (k === 2 ? 0.043 : 0.094),
          Y2 - 0.054,
        ]
      insetLight(panel, edges, inner, k === 2 ? 0.093 : 0.074, coat, glazing, 'van', 0.0036, mail && k === 0)
      if (k < 2 && !(k === 0 && mail)) {
        const m = mix(A, B, 0.533)
        scratchLine(
          7,
          (v) => panel(m, mix(inner[2] + 0.018, inner[3] - 0.019, v), -0.003),
          0.012,
          0x333330,
          rubberMat,
          6,
        )
        scratchLine(
          7,
          (v) => panel(m - 0.012, mix(inner[2] + 0.011, inner[3] - 0.012, v), 0.0015),
          0.0033,
          0xa79678,
          metal,
          5,
        )
        for (let t of [-1, 1])
          bar(
            f,
            s * (width(1.279) + 0.002),
            1.281 + 0.022 * t,
            m,
            s * (width(1.289) + 0.006),
            1.291 + 0.023 * t,
            m + 0.037,
            0.006,
            0x33322e,
            metal,
            6,
          )
      }
      if (k === 1) {
        scratchLine(19, (t) => panel(mix(A, B, t), Y2 - 0.011, 0.001), 0.0032, 0x726550, metal, 5)
      }
    }
    for (let z of [-0.704, 0.461]) {
      scratchLine(19, (a) => side(s, z, mix(0.321, Y2, a), 0.005), 0.0041, 0x33312b, rubberMat)
      scratchLine(19, (a) => side(s, z + 0.006, mix(0.321, Y2, a), 0.0052), 0.0025, 0xb9ad8d, metal)
    }
    // Sill, door creases, petrol hatch, sliding rail, pinch weld.
    let spans = [
      [-1.657, -0.724],
      [-0.685, 0.448],
      [0.474, 1.572],
    ]
    for (let [start, end] of spans) {
      for (let h of [0.668, 0.872, 0.907])
        scratchLine(
          17,
          (u) => side(s, mix(start, end, u), h, 0.0025),
          h === 0.668 ? 0.0057 : 0.0036,
          h === 0.872 ? 0x968674 : coat,
          carcoat,
        )
      if (mail) {
        surface(12, 2, (u, v) => side(s, mix(start, end, u), 0.665 + 0.032 * v, 0.0031), carcoat, 0xd9b760)
      } else {
        for (let [y, h, tint] of [
          [0.693, 0.043, 0x3e6b71],
          [0.748, 0.014, 0x986649],
          [0.772, 0.007, 0x658888],
        ]) {
          surface(17, 2, (u, v) => side(s, mix(start, end, u), y + h * v, 0.0041), carcoat, tint)
        }
      }
    }
    scratchLine(20, (u) => side(s, mix(-0.683, 0.423, u), 0.319, 0.002), 0.0045, 0x383632, rubberMat)
    scratchLine(18, (u) => side(s, mix(-1.603, -0.762, u), 0.85, 0.009), 0.022, 0x232222, rubberMat, 8)
    scratchLine(18, (u) => side(s, mix(-1.59, -0.754, u), 0.863, 0.021), 0.0038, 0x938a79, metal)
    if (s < 0) {
      let fuel = Fwd(f, -0.763, -1.466, -PI * 0.5)
      carPress(fuel, 0, 0.594, 0.004, 0.219, 0.129, 0.022, 0.029, 0, 0x38352e, rubberMat)
      carPress(fuel, 0, 0.594, 0.008, 0.211, 0.121, 0.019, 0.027, 0, coat, carcoat)
      cap(fuel, 0.054, 0.588, 0.017, 0.054, 0.588, 0.031, 0.012, 0.011, steel, bicycleChrome, 8)
    }
    // Stamped pockets and two different release levers.
    for (let [k, z] of [0.624, 0.329].entries()) {
      let a = Fwd(f, 0.768 * s, z, s * PI * 0.5),
        h = k ? 0.864 : 0.877
      let W = k ? 0.066 : 0.157,
        H = k ? 0.145 : 0.054
      carPress(a, 0, h, 0.003, W + 0.038, H + 0.026, 0.02, 0.025, 0, 0x786f60, carcoat)
      carPress(a, 0, h, 0.007, W, H, 0.013, 0.018, 0, 0x2a2825, rubberMat)
      if (!k) {
        pressed(a, 0, h + 0.013, 0.026, 0.122, 0.023, 0.024, 0.009, 0x534f45, rubberMat, 2)
        cap(
          a,
          0.041 * s,
          h - 0.058,
          0.008,
          0.041 * s,
          h - 0.058,
          0.019,
          0.016,
          0.018,
          0x9a9487,
          bicycleChrome,
          9,
        )
      } else
        bentRack(
          a,
          [
            [0.009, h - 0.055, 0.011],
            [0.009, h - 0.043, 0.043],
            [0.009, h + 0.044, 0.043],
            [0.009, h + 0.053, 0.011],
          ],
          0.012,
          0x383733,
          rubberMat,
          10,
          7,
        )
    }
    // Hand-adjusted doors and exterior mirror, rubber neck, lower bellows.
    let stalk = Fwd(f, 0.761 * s, 1.266)
    bentRack(
      stalk,
      [
        [0, 0.977, 0.013],
        [s * 0.051, 0.991, 0.01],
        [s * 0.107, 1.067, 0.032],
        [s * 0.114, 1.103, 0.004],
      ],
      0.022,
      0x292b2b,
      rubberMat,
      11,
      8,
    )
    let m = Fwd(stalk, 0.123 * s, 0.004, PI + s * 0.232)
    carPress(m, 0, 1.178, 0, 0.191, 0.181, 0.094, 0.047, 0, 0x313431, rubberMat)
    carPress(m, 0, 1.18, 0.025, 0.161, 0.151, 0.041, 0.037, 0, 0x848f89, nickel)
    for (let n = 0; n < 3; n++)
      bar(
        stalk,
        0.042 * s,
        0.999 + n * 0.01,
        -0.029,
        0.076 * s,
        1.006 + n * 0.01,
        -0.03,
        0.007,
        0x383934,
        rubberMat,
        6,
      )
    let a = Fwd(f, s * 0.766, 1.469, (s * PI) / 2)
    carPress(a, 0, 0.834, 0.009, 0.078, 0.041, 0.023, 0.018, 0, amber, lensCover)
    if (mail) {
      let badge = Fwd(f, s * 0.773, -0.107, (s * PI) / 2)
      face(
        badge,
        0,
        0.861,
        0.002,
        0.556,
        0.093,
        textSign('中 国 邮 政', '#265e45', '#f6e3b0', 'Swatow Hei', 'plain'),
      )
      // Paired golden lines, perforated envelope design on the blind rear panel.
      let env = Fwd(f, s * 0.741, -1.183, (s * PI) / 2)
      const seam = (x, y, X, Y, d = 0.009) =>
        rod(
          env(x, y, 0.004 - 0.113 * (y - 1.259)),
          env(X, Y, 0.004 - 0.113 * (Y - 1.259)),
          d,
          0xe6ca84,
          oldEnamel,
          1,
          5,
        )
      for (let j of [-1, 1]) {
        seam(-0.197, 1.301 + j * 0.111, 0.197, 1.301 + j * 0.111)
        seam(j * 0.197, 1.19, j * 0.197, 1.412)
        seam(j * 0.197, 1.412, 0, 1.271)
        seam(j * 0.197, 1.19, j * 0.05, 1.302, 0.006)
      }
    }
  }
  pairVanEnds(f, mail, coat, roof, glazing, { hood, width, radius, front, rear, side, Y, Y1, Y2, W, L })
  bx(f, 0, 0.371, 0, 1.212, 0.195, 3.333, 0x302c24, rubberMat, true)
  for (let z of Zax) bar(f, -0.683, 0.288, z, 0.683, 0.288, z, 0.039, 0x242221, metal)
  surveyVehicle(
    f,
    'micro',
    3.895,
    1.524,
    1.886,
    Zax,
    mail ? '邮递车' : '松花江式微面',
    mail ? '粤D·27153' : '粤D·61397',
    coat,
  )
  fitCabin(f, 'micro', W, mail ? [0.561] : [0.561, -0.35, -1.226], mail)
  if (mail) {
    for (let k = 0; k < 3; k++) {
      let g = Fwd(f, (k - 1) * 0.384, -0.571 - 0.267 * (k % 2), 0.137 * cos(k))
      bx(g, 0, 0.737, 0, 0.339, 0.404, 0.513, 0x926739, curtain)
      bx(g, 0, 0.945, 0, 0.056, 0.009, 0.511, 0xb9925a, curtain)
      bx(g, 0, 0.737, 0.259, 0.058, 0.402, 0.009, 0xc6a070, curtain)
    }
  }
  contact(f(0, 0.012, 0.015), W * 2.877, L * 2.692, f.a, 0.804)
  exclude(f, 1.711, 3.721)
  bankID(...old)
}

function pairVanEnds(f, mail, coat, roof, glazing, P) {
  const { hood, width, radius, front, rear, side, Y, Y1, Y2, W, L } = P
  let steel = 0x776d5f,
    black = 0x322f2c,
    gold = 0xa78d54
  for (let s of [-1, 1]) {
    let X = 0.659,
      P = (x, y, d = 0) => hood(s, (x * (width(y) - radius(y))) / X, y, d)
    surface(31, 29, (u, v) => P(X * (u * 2 - 1), mix(Y, Y1, v)), carcoat, coat)
    let outer = [-X, X, Y1, Y2]
    let inner = [-0.637, 0.637, s > 0 ? 1.071 : 1.011, s > 0 ? 1.615 : 1.584]
    insetLight(P, outer, inner, s < 0 ? 0.092 : 0.086, coat, glazing, 'van', 0.017)
    if (s > 0) {
      // Two sprung arms and low rubber blades follow the rake in the glass.
      for (let x of [-0.601, -0.016]) {
        let v = (a, b, d = 0.028) => P(x + a, b, d)
        let a = v(0.417, 1.057, 0.03)
        rod(P(x + 0.417, 1.057, 0.003), a, 0.023, 0x33332d, rubberMat, 1, 9)
        rod(a, v(0.243, 1.126, 0.029), 0.009, black, rubberMat, 1, 6)
        rod(a, v(0.227, 1.115, 0.033), 0.004, 0x535040, metal, 1, 5)
        scratchLine(12, (t) => v(0.019 + t * 0.429, 1.101 + 0.061 * t, 0.014), 0.0085, black, rubberMat)
        scratchLine(
          9,
          (t) => v(0.079 + t * 0.318, 1.116 + 0.042 * t + 0.009 * sin(PI * t), 0.027),
          0.0068,
          black,
          metal,
        )
      }
      scratchLine(
        31,
        (t) => P((t * 2 - 1) * 0.628, 0.815 + 0.054 * (2 * t - 1) ** 4, 0.004),
        0.0043,
        0x585143,
        rubberMat,
      )
      // Headlamp boxes, two ribbed lenses and deep narrow radiator grille.
      let g = Fwd(f, 0, L)
      for (let j of [-1, 1]) {
        let h = Fwd(g, j * 0.517, -0.044, -j * 0.083)
        carPress(h, 0, 0.704, 0.008, 0.368, 0.211, 0.097, 0.041, 0, 0x3a3831, rubberMat)
        carPress(h, 0, 0.703, 0.018, 0.338, 0.188, 0.067, 0.039, 0, 0x978d77, oldPlate)
        carPress(h, -j * 0.037, 0.706, 0.029, 0.239, 0.166, 0.063, 0.032, 0, 0xd5d8c3, lensCover)
        carPress(h, j * 0.124, 0.706, 0.034, 0.075, 0.157, 0.041, 0.018, 0, 0xd48a37, lensCover)
        for (let i = 0; i < 3; i++) {
          let x = (0.456 + 0.116 * i) * j
          bar(f, x, 0.554, 1.791, x - 0.014 * j, 0.548, 1.801, 0.0029, 0x806c4d, rubberMat, 5)
        }
      }
      carPress(g, 0, 0.711, 0.002, 0.692, 0.165, 0.078, 0.026, 0, 0x51524e, metal)
      carPress(g, 0, 0.711, 0.018, 0.661, 0.127, 0.052, 0.018, 0, 0x242422, rubberMat)
      for (let i = 0; i < 4; i++)
        pressed(g, 0, 0.658 + 0.031 * i, 0.033, 0.639, 0.013, 0.017, 0.005, steel, metal, 1)
      for (let s of [-1, 1]) bx(g, 0.156 * s, 0.711, 0.041, 0.008, 0.105, 0.009, 0x31312c, metal)
      carPress(g, 0, 0.708, 0.047, 0.159, 0.058, 0.025, 0.014, 0, 0x7c1f15, oldEnamel)
      face(g, 0, 0.707, 0.059, 0.134, 0.041, textSign('微 型 汽 车', '#802f22', '#e6cb8b', 'Swatow Hei', 'plain'))
      for (let k of [-1, 1]) {
        let v = X * k
        scratchLine(13, (t) => P(v * 0.962, 0.818 + 0.246 * t, 0.002), 0.0039, 0x564d42, rubberMat)
      }
    } else {
      for (let j = 0; j < 7; j++) {
        let h = 1.103 + 0.066 * j
        scratchLine(21, (t) => P(-0.558 + 1.116 * t, h, -0.0155), 0.0013, 0x875537, metal, 4)
      }
      let g = Fwd(f, 0, -L, PI)
      for (let j of [-1, 1]) {
        let end = Fwd(g, j * 0.657, -0.017, j * 0.042)
        carPress(end, 0, 0.717, 0.012, 0.137, 0.368, 0.067, 0.027, 0, 0x302a23, rubberMat)
        for (let [k, c] of [0xf3d5aa, 0x991a0d, 0xcc6732].entries())
          carPress(end, 0, 0.603 + k * 0.114, 0.029, 0.121, 0.109, 0.057, 0.016, 0, c, lensCover)
        scratchLine(33, (t) => P(0.568 * j, 0.477 + t * 1.022, 0.004), 0.004, 0x403932, rubberMat)
      }
      carPress(g, 0, 0.842, 0.027, 0.568, 0.081, 0.035, 0.022, 0, 0x333432, rubberMat)
      face(
        g,
        0,
        0.843,
        0.042,
        0.368,
        0.052,
        textSign(mail ? '邮 政 运 输' : '松 花 江', '#37372e', '#c9c4b4', 'Swatow Hei', 'plain'),
      )
      for (let j of [-1, 1]) bx(g, j * 0.164, 0.613, 0.024, 0.019, 0.056, 0.014, 0x948973, metal)
      scratchLine(35, (t) => P(0.568 * (2 * t - 1), 0.475, 0.003), 0.004, 0x38332e, rubberMat)
      scratchLine(35, (t) => P(0.548 * (2 * t - 1), 0.792, 0.018), 0.004, 0x38352e, rubberMat)
    }
    // Moulded bumper with a recessed grille. Number is fictional.
    let g = Fwd(f, 0, s * L, s === 1 ? 0 : PI)
    carPress(
      g,
      0,
      0.388,
      0.081,
      1.547,
      0.246,
      0.263,
      0.073,
      0,
      mail ? 0x343937 : 0x77786d,
      mail ? rubberMat : carcoat,
      0.161,
    )
    carPress(g, 0, 0.442, 0.116, 1.5, 0.036, 0.057, 0.013, 0, 0x343634, rubberMat, 0.161)
    for (let j of [-1, 1]) {
      let x = j * 0.47
      if (s > 0)
        for (let n = 0; n < 3; n++)
          carPress(g, x, 0.323 + 0.034 * n, 0.12, 0.287, 0.021, 0.026, 0.008, 0, 0x262825, rubberMat, 0.128)
      else carPress(g, x, 0.354, 0.122, 0.235, 0.058, 0.034, 0.014, 0, 0x822b20, lensCover, 0.153)
      let edge = Fwd(g, 0.753 * j, -0.103, (j * PI) / 2)
      carPress(edge, 0, 0.387, 0.008, 0.208, 0.225, 0.063, 0.029, 0, mail ? 0x343937 : 0x77786d, rubberMat)
      carPress(edge, 0, 0.441, 0.017, 0.213, 0.034, 0.019, 0.009, 0, 0x242421, rubberMat)
    }
    let h = s > 0 ? 0.379 : 0.68,
      Z = s > 0 ? 0.139 : 0.035
    carPress(g, 0, h, Z, 0.465, 0.155, 0.054, 0.014, 0, 0x282c29, metal)
    face(
      g,
      0,
      h,
      Z + 0.012,
      0.435,
      0.136,
      textSign(mail ? '粤D·27153' : '粤D·61397', '#204878', '#e6dfcc', 'Swatow Hei', 'plain'),
    )
    for (let j of [-1, 1])
      for (let l of [-1, 1])
        cap(
          g,
          j * 0.177,
          h + l * 0.052,
          Z + 0.01,
          j * 0.177,
          h + l * 0.052,
          Z + 0.019,
          0.0065,
          0.0064,
          0x998b69,
          bicycleChrome,
          7,
        )
  }
  // Continuous rounded roof with raised ridges and a water channel.
  let a = rear(Y2),
    b = front(Y2),
    z0 = (a + b) * 0.5,
    len = (b - a) * 0.5,
    wide = width(Y2),
    r = radius(Y2)
  let p = (u, m = 0, y = 0) => {
    let [x, z] = roundPerimeter(wide - m, len - m, r, u)
    return f(x, Y2 + y, z + z0)
  }
  let prof = [
    [0, 0],
    [-0.007, 0.02],
    [-0.006, 0.031],
    [0.012, 0.039],
    [0.026, 0.102],
    [0.056, 0.153],
    [0.107, 0.184],
    [0.182, 0.195],
  ]
  surface(
    88,
    prof.length - 1,
    (u, v) => {
      let [b, y] = prof[Math.round(v * (prof.length - 1))]
      return p(u, b, y)
    },
    carcoat,
    roof,
  )
  scratchLine(72, (u) => p(u, -0.013, 0.023), 0.009, 0x8c806a, metal, 6, true)
  surface(96, 7, (u, v) => p(u, 0.182, 0.195).lerp(f(0, Y2 + 0.236, z0), v), carcoat, roof)
  for (let j = -3; j <= 3; j++) {
    let x = j * 0.149
    scratchLine(
      22,
      (t) => f(x, 1.865 - 0.018 * (t * 2 - 1) ** 2 - (0.014 * abs(j)) / 3, mix(a + 0.25, b - 0.302, t)),
      0.011,
      roof,
      carcoat,
    )
  }
}

export function parkMinivan() {
  microVan(frame(-33.784, -6.765, 1.527))
}

export { insetLight, microVan, scratchLine }
