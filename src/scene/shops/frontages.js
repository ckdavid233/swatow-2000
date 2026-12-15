import {
  Fwd,
  PI,
  ball,
  bar,
  bx,
  cap,
  clamp,
  contact,
  cos,
  exclude,
  face,
  grain,
  max,
  metal,
  pow,
  sin,
  sqrt,
  stone,
  surface,
} from '../core/geometry.js'
import { roadRail, rubberMat, textSign } from '../core/signs.js'
import { bicycleChrome, bikeLacquer, splineTube } from '../core/lettering.js'
import { milkPaint } from '../props/appliances.js'
import { cushion, hairMetal, vinylOld } from './barber.js'
import { wood } from '../../materials/arcade.js'
import { gymShoe, shoeCarton } from '../props/stock.js'
import { littleOutfit } from '../props/clothes.js'
import { pressed } from '../core/rounded.js'
import { bentRack } from '../core/metalwork.js'

// Not every bay was raised. Off-axis outside racks are kept on the wall side
// of the sheltered five-foot way, wide enough to pass them in the rain.
function sandal(f, x, y, z, a, scheme = 1, flip = false) {
  let g = Fwd(f, x, z, a),
    sgn = flip ? -1 : 1
  const col = [0xa54734, 0x578579, 0xb2a273, 0x8d3021, 0x45536e][scheme % 5]
  function last(u, v, h = 0) {
    let t = u * 2 - 1,
      r = sqrt(clamp(1 - t * t))
    let w = 0.0497 * r * (1.05 + 0.176 * t + 0.229 * cos(t * PI * 1.706))
    return g(sgn * (w * (2 * v - 1) + 0.012 * sin(t * PI)), y + 0.017 + h + 0.012 * u * u * u, 0.134 * t)
  }
  surface(21, 8, (u, v) => last(u, v), rubberMat, col)
  for (let s of [0, 1]) {
    surface(21, 3, (u, v) => last(u, s, -0.015 * v), rubberMat, 0x493829)
    splineTube(
      Array.from({ length: 19 }, (_, k) => last(k / 18, s, -0.005)),
      0.0022,
      0xe0c598,
      milkPaint,
      22,
      4,
    )
  }
  for (let i = 0; i < 4; i++)
    surface(
      6,
      10,
      (u, v) => {
        let t = 0.542 + 0.069 * i + 0.05 * u
        return last(t, v, 0.003 + 0.064 * pow(max(0.0001, sin(PI * v)), 0.647) * (0.971 - 0.099 * i))
      },
      milkPaint,
      col,
    )
  for (let s of [-1, 1]) {
    bentRack(
      g,
      [
        [s * 0.031, y + 0.029, -0.054],
        [s * 0.039, y + 0.058, 0.0],
        [s * 0.037, y + 0.064, 0.064],
      ],
      0.0043,
      col,
      vinylOld,
      8,
      5,
    )
  }
}
function outsideShoes(f) {
  let g = Fwd(f, -1.384, 0.661, 0.107),
    wire = 0x858079
  let y = 0.154
  for (let k of [-1, 1]) {
    let x = 0.743 * k
    for (let s of [-1, 1]) {
      bar(g, x, y, 0.202 * s, x + 0.018 * k, y + 0.826, 0.183 * s, 0.014, wire, bicycleChrome, 7)
      bx(g, x, y + 0.013, 0.201 * s, 0.052, 0.023, 0.052, 0x282522, rubberMat)
    }
    bar(g, x, y + 0.139, 0.2, x, y + 0.742, -0.191, 0.011, 0x604834, roadRail, 6)
  }
  for (let j = 0; j < 3; j++) {
    let h = y + 0.127 + j * 0.316
    bx(g, 0, h, 0, 1.554, 0.029, 0.439, 0x846b48, wood)
    for (let s of [-1, 1]) bx(g, 0, h, 0.21 * s, 1.569, 0.038, 0.026, wire, metal)
    if (j === 0) {
      for (let k = 0; k < 4; k++)
        shoeCarton(
          g,
          -0.566 + k * 0.371,
          h + 0.016,
          0.017 + 0.021 * cos(k * 3.03),
          k * 3,
          k % 2 ? -0.085 : 0.04,
        )
      shoeCarton(g, -0.55, h + 0.134, -0.016, 2, 0.124)
      shoeCarton(g, 0.129, h + 0.134, -0.006, 1, -0.03)
    } else if (j === 1) {
      for (let k = 0; k < 5; k++) {
        for (let s of [-1, 1])
          sandal(
            g,
            -0.579 + k * 0.29 + s * 0.064,
            h + 0.018,
            0.023 + 0.017 * sin(k * 2.211),
            -0.07 + 0.091 * s,
            k,
            s < 0,
          )
      }
    } else {
      for (let k = 0; k < 4; k++)
        gymShoe(
          g,
          -0.553 + k * 0.361,
          h + 0.017,
          0.022 * sin(2.124 * k),
          [0.717, 0.393, 0.589, 0.617][k],
          [3, 1, 6, 5][k],
          0.974 - 0.125 * (k % 2),
          1,
        )
      face(
        g,
        -0.056,
        h - 0.026,
        0.232,
        0.328,
        0.11,
        textSign('样版特价', '#e9cd92', '#9c2819', 'Swatow Kai', 'small'),
      )
      bar(g, -0.061, h - 0.034, 0.209, -0.061, h + 0.018, 0.214, 0.009, hairMetal, metal, 6)
    }
  }
  exclude(g, 1.624, 0.484)
  contact(g(0, y + 0.003, 0), 2.088, 1.197, g.a, 0.472)
  let t = Fwd(f, 1.833, 0.582, -0.343)
  for (let s of [-1, 1]) {
    bx(t, 0.211 * s, 0.307, 0, 0.067, 0.317, 0.278, 0x72472c, wood)
    bx(t, 0.229 * s, 0.168, 0, 0.135, 0.031, 0.297, 0x513019, wood)
  }
  bx(t, 0, 0.251, 0, 0.386, 0.063, 0.047, 0x683c20, wood)
  pressed(t, 0, 0.489, 0, 0.568, 0.051, 0.329, 0.014, 0x85512d, wood)
  cushion(t, 0, 0.523, 0, 0.533, 0.085, 0.308, 0.083, 0x60442b)
  shoeCarton(t, -0.464, 0.155, 0.036, 4, 0.047)
  gymShoe(t, -0.449, 0.269, 0.018, 0.108, 0, 0.897, 1)
  gymShoe(t, -0.412, 0.153, 0.316, 0.851, 0, 0.897, 1)
  exclude(t, 0.613, 0.362)
  exclude(t, 0.411, 0.577, -0.456, 0.156)
  contact(t(0, 0.159, 0), 1.292, 0.906, t.a, 0.426)
}
function clothingTrolley(f) {
  let g = Fwd(f, 1.189, 0.787, -0.195),
    H = 1.61,
    y = 0.153,
    wire = 0xb0a48c
  for (let s of [-1, 1]) {
    let X = 0.768 * s
    bar(g, X, y + 0.101, -0.333, X, y + 0.101, 0.308, 0.019, wire, bicycleChrome)
    bar(g, X, y + 0.101, 0, X, H, 0, 0.017, wire, bicycleChrome)
    bar(g, X, 0.233, 0, X, 0.897, 0, 0.023, 0xa9a18e, roadRail)
    cap(g, X, 0.831, 0, X, 0.878, 0, 0.028, 0.028, 0x69321f, bikeLacquer, 9)
    for (let v of [-1, 1]) {
      let u = Fwd(g, X, 0.267 * v, v === s ? -0.284 : 0.164)
      bx(u, 0, 0.222, 0, 0.061, 0.06, 0.057, 0x74604b, metal)
      bar(u, -0.015, 0.196, 0, 0.015, 0.196, 0, 0.042, 0x221e17, rubberMat, 11)
      bar(u, -0.021, 0.195, 0, 0.021, 0.195, 0, 0.016, 0xa59a87, metal, 9)
    }
  }
  bar(g, -0.86, H, 0, 0.861, H, 0, 0.017, hairMetal, bicycleChrome, 10)
  bar(g, -0.767, 0.258, 0, 0.766, 0.258, 0, 0.014, hairMetal, bicycleChrome, 8)
  for (let k = 0; k < 7; k++) {
    let t = Fwd(g, -0.682 + k * 0.123, 0, 1.318 + 0.143 * sin(3.416 * k))
    littleOutfit(t, H, [4, 7, 1, 6, 2, 1, 5][k], 0.745 + 0.18 * sin(k * 0.686) ** 2, k % 2 ? 2 : 0, true)
  }
  littleOutfit(Fwd(g, 0.412, 0.036, 0.058), H, 0, 1.039, 0)
  for (let s of [-1, 1]) ball(g, 0.862 * s, H, 0, 0.028, 0x805435, wood)
  bx(g, 0.586, H + 0.132, 0.001, 0.019, 0.22, 0.019, 0x33261b, roadRail)
  face(
    g,
    0.563,
    H + 0.186,
    0.041,
    0.418,
    0.143,
    textSign('全场清仓', '#f9d876', '#a13214', 'Swatow Kai', 'small'),
  )
  exclude(g, 1.764, 0.76)
  contact(g(0, 0.16, 0.03), 2.219, 1.105, g.a, 0.437)
  // Bamboo hook with two sets high on the pillar, leaving the passage clear.
  let p = Fwd(f, -2.338, 2.78, -0.124)
  bar(p, -0.218, 2.647, 0.117, 0.279, 2.647, 0.117, 0.018, 0x8a755e, wood, 8)
  bar(p, 0, 2.636, -0.254, 0, 2.659, 0.114, 0.016, 0x60412c, metal, 7)
  littleOutfit(Fwd(p, 0.063, 0.138, 0.031), 2.638, 3, 0.937, 1)
  bar(p, -0.173, 2.014, 0.114, 0.283, 2.014, 0.114, 0.014, 0x8a755e, wood, 7)
  littleOutfit(Fwd(p, 0.077, 0.16, 0.037), 2.011, 2, 0.847, 0)
}
function weatheredSteps(f, w, id, H) {
  let q = w * 0.5 - 0.552,
    n = H === 2 ? 2 : 1
  for (let k = 0; k < n; k++) {
    let h = 0.155 + (k + 1) * 0.116,
      d = 0.342,
      v = -0.962 + (n - k - 0.5) * d
    let g = Fwd(f, 0.008 * (k - 1), v)
    bx(g, 0, (0.131 + h) / 2, 0, 2 * q - 0.078 * k, h - 0.131, d + 0.021, k ? 0x87816f : 0xa09b88, stone)
    bx(g, 0, h + 0.006, d / 2, 2 * q - 0.065 * k, 0.012, 0.051, k ? 0x756c57 : 0x928568, stone)
    for (let a of [-1, 1]) bx(g, a * (q - 1.199), h - 0.023, 0.216, 0.017, 0.046, 0.084, 0x655c4d, grain)
    for (let a of [-0.037, -0.079, -0.116])
      bx(g, 0, h + 0.002, d / 2 + a, 2 * q - 0.19, 0.004, 0.0065, 0x655641, grain)
    for (let j = 0; j < 8; j++) {
      let x = -0.342 + 1.139 * sin(j * 8.535 + id)
      bx(
        g,
        x,
        h - 0.051 - 0.019 * cos(j * 0.939),
        0.176,
        0.023 + 0.088 * sin(j * 2 + 1) ** 2,
        0.014,
        0.006,
        0x624e3f,
        grain,
      )
    }
  }
}

export { clothingTrolley, outsideShoes, sandal, weatheredSteps }
