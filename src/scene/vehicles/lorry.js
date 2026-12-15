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
  ell,
  exclude,
  exp,
  face,
  frame,
  max,
  metal,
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
import { wood } from '../../materials/arcade.js'
import { lathe } from '../props/utensils.js'
import { cork, curtain, roadRail, rubberMat, textSign } from '../core/signs.js'
import { fitCabin, surveyVehicle } from './coachwork.js'
import { insetLight } from './microvan.js'
import { rubberWheel } from './chassis.js'
import { carPress, lensCover, oldPlate } from './drivetrain.js'
import { bicycleChrome } from '../core/lettering.js'
import { oldEnamel } from '../../materials/tableware.js'
import { pressed, roundPerimeter } from '../core/rounded.js'
import { bentRack, scratchLine } from '../core/metalwork.js'
import { carcoat } from '../../materials/vehicles.js'

// Merchant's truck: narrow single-row cab, separate rails, rear dual tyres,
// drop sides with hardware and mixed consignments under a knotted flysheet.
function cargoBottles(g, x, y, z, a, flag = 0) {
  let f = Fwd(g, x, z, a),
    c = flag ? 0x996331 : 0x77401e
  bx(f, 0, y + 0.013, 0, 0.521, 0.026, 0.377, c, wood)
  for (let s of [-1, 1]) {
    for (let l of [-1, 1]) bx(f, s * 0.241, y + 0.139, l * 0.164, 0.027, 0.266, 0.038, 0x9c7144, wood)
    for (let h of [0.072, 0.156, 0.245]) {
      bx(f, 0, y + h, 0.184 * s, 0.525, 0.068, 0.022, c, wood)
      bx(f, 0.263 * s, y + h, 0, 0.019, 0.068, 0.371, c, wood)
      if (h === 0.245)
        for (let j of [-1, 1])
          cap(f, 0.239 * j, y + h, 0.188 * s, 0.239 * j, y + h, 0.2 * s, 0.0056, 0.0054, 0x443323, metal, 6)
    }
  }
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      let u = (i - 2) * 0.092,
        v = (j - 1) * 0.106
      if ((i + j + flag) % 7 === 0) continue
      let h = y + 0.026,
        clr = flag === 1 ? 0x492719 : 0x214938
      // Shouldered returnable glass bottles, porcelain spot, crown, rim.
      lathe(
        f,
        u,
        h,
        v,
        [
          [0.012, 0],
          [0.032, 0.002],
          [0.037, 0.027],
          [0.037, 0.173],
          [0.033, 0.201],
          [0.019, 0.226],
          [0.014, 0.292],
          [0.017, 0.302],
          [0.015, 0.309],
        ],
        clr,
        oldEnamel,
        10,
      )
      cap(f, u, h + 0.297, v, u, h + 0.315, v, 0.018, 0.017, flag ? 0xbd9b56 : 0xa32918, metal, 9)
      cap(f, u, h + 0.118, v, u, h + 0.168, v, 0.0374, 0.0374, flag ? 0xb99448 : 0xd4c7a8, curtain, 11)
    }
  face(
    f,
    0,
    y + 0.157,
    0.197,
    0.277,
    0.061,
    textSign('汽 水　轻 放', '#865831', '#eed694', 'Swatow Hei', 'plain'),
  )
}
function hireTruck(f) {
  let old = [phase, section]
  let glaze = (on) => bankID(503, on ? 'van-glass' : 'van')
  glaze(false)
  const body = 0xd9d7bd,
    paint = 0x6f8b91,
    dark = 0x282924,
    C = 0xbba781
  const W = 0.927,
    front = 2.839,
    cab0 = 1.311,
    ax = [-1.408, 1.952],
    R = 0.361,
    Y = 0.811,
    H = 1.343,
    T = 2.183
  surveyVehicle(f, 'lorry', 5.95, 1.88, 2.3, ax, '单排栏板轻卡', '粤D·35812', body)
  // Ladder chassis, rear leaf packs, drums, propshaft and brackets.
  for (let s of [-1, 1]) {
    bx(f, 0.399 * s, 0.651, -0.066, 0.096, 0.181, 5.373, dark, roadRail)
    for (let zz of ax) {
      let a = Fwd(f, 0.43 * s, zz)
      cap(f, -0.861, R, zz, 0.861, R, zz, 0.074, 0.074, dark, roadRail, 12)
      for (let j = 0; j < 3; j++)
        scratchLine(
          14,
          (u) => a(0.003 * j, 0.451 + 0.018 * j + 0.11 * (2 * u - 1) ** 2, (u - 0.5) * (1.162 - 0.177 * j)),
          0.013,
          0x484334,
          roadRail,
        )
      for (let j of [-1, 1])
        bar(a, 0.017, 0.526, 0.524 * j, 0.021, 0.642, 0.479 * j, 0.021, 0x4b4939, roadRail, 6)
      let u = 0.773 * s
      rubberWheel(f, u, zz, R, R + 0.008, 0.114, false, zz > 0 ? -0.023 : 0)
      if (zz < 0) rubberWheel(f, 0.541 * s, zz, R - 0.001, R + 0.008, 0.107)
      let g = Fwd(f, 0.888 * s, zz, s * PI * 0.5)
      cap(g, 0, 0.37, 0, 0, 0.37, 0.012, 0.201, 0.156, paint, metal, 28)
      cap(g, 0, 0.37, 0.013, 0, 0.37, 0.026, 0.122, 0.111, 0x38352c, metal, 20)
      cap(g, 0, 0.37, 0.026, 0, 0.37, 0.052, 0.071, 0.054, 0x6d6861, metal, 16)
      for (let k = 0; k < 6; k++) {
        let a = (k * tau) / 6
        cap(
          g,
          0.154 * cos(a),
          0.369 + 0.154 * sin(a),
          0.011,
          0.154 * cos(a),
          0.369 + 0.154 * sin(a),
          0.019,
          0.022,
          0.021,
          0x1d201e,
          rubberMat,
          10,
        )
        cap(
          g,
          0.084 * cos(a),
          0.369 + 0.084 * sin(a),
          0.027,
          0.084 * cos(a),
          0.369 + 0.084 * sin(a),
          0.042,
          0.011,
          0.012,
          C,
          metal,
          6,
        )
      }
      bx(f, 0.755 * s, 0.255, zz - 0.474, 0.251, 0.319, 0.026, 0x2b2c28, rubberMat, true)
      contact(f(0.764 * s, 0.012, zz), 0.679, 0.837, f.a, 0.879)
    }
  }
  for (let j = 0; j < 8; j++) bx(f, 0, 0.75, -2.391 + 0.661 * j, 1.723, 0.111, 0.073, 0x505149, roadRail)
  cap(f, 0, 0.423, -1.408, 0, 0.513, 1.599, 0.053, 0.058, 0x463f36, metal, 12)
  ell(f(0, 0.368, -1.408), 0.183, 0.119, 0.153, dark, rubberMat, f.a)
  pressed(f, -0.643, 0.537, -0.213, 0.427, 0.386, 0.733, 0.057, 0x4d5655, metal, 2)
  for (let z of [-0.471, 0.047]) {
    bx(f, -0.866, 0.537, z, 0.034, 0.363, 0.042, 0x302e29, rubberMat)
    bx(f, -0.647, 0.355, z, 0.416, 0.042, 0.046, 0x292824, rubberMat)
  }
  pressed(f, 0.63, 0.593, 0.354, 0.457, 0.303, 0.498, 0.029, 0x363e38, roadRail, 1)
  for (let s of [-1, 1]) {
    for (let y of [0.292, 0.434]) bx(f, s * 0.879, y, 0.06, 0.046, 0.051, 1.672, 0x667475, metal)
    for (let z of [-0.606, 0.711]) bar(f, s * 0.862, 0.28, z, s * 0.651, 0.787, z, 0.027, 0x676762, metal, 6)
  }
  // Single drop-side bed, floor planks, hooked latches and hinge pins.
  bx(f, 0, 0.86, -0.821, 1.837, 0.115, 4.229, 0x554132, wood)
  for (let j = 0; j < 14; j++)
    bx(f, -0.831 + j * 0.128, 0.938, -0.831, 0.127, 0.047, 4.207, j % 2 ? 0x96653a : 0x694b2d, wood)
  for (let s of [-1, 1]) {
    let g = Fwd(f, s * 0.896, -0.818, s * PI * 0.5)
    for (let j = 0; j < 3; j++) {
      let a = Fwd(g, (j - 1) * 1.394, 0)
      pressed(a, 0, 1.123, 0, 1.38, 0.417, 0.041, 0.017, paint, carcoat, 1)
      for (let y of [0.971, 1.153, 1.294]) {
        bx(a, 0, y, 0.026, 1.346, 0.036, 0.038, 0x769193, carcoat, true)
        bx(a, 0, y - 0.02, 0.031, 1.352, 0.008, 0.021, 0x464e4d, metal)
      }
      for (let d of [-1, 1]) {
        bx(a, d * 0.663, 1.123, 0.034, 0.053, 0.432, 0.057, 0x879796, metal, true)
        for (let Y of [0.986, 1.225])
          cap(a, d * 0.664, Y, 0.061, d * 0.664, Y, 0.071, 0.011, 0.01, 0x5e5444, metal, 6)
        let x = 0.483 * d
        bx(a, x, 0.939, 0.036, 0.072, 0.154, 0.041, 0x7e887d, metal, true)
        cap(a, x - 0.064, 0.901, 0.064, x + 0.066, 0.901, 0.064, 0.026, 0.026, 0x706a55, roadRail, 8)
        for (let k of [-1, 1])
          bar(a, x + 0.053 * k, 0.881, 0.063, x + 0.053 * k, 0.921, 0.063, 0.008, 0x946c49, metal)
        bentRack(
          a,
          [
            [d * 0.566, 1.233, 0.036],
            [d * 0.542, 1.249, 0.079],
            [d * 0.503, 1.256, 0.082],
            [d * 0.468, 1.247, 0.069],
            [d * 0.431, 1.219, 0.058],
          ],
          0.012,
          C,
          metal,
          10,
          6,
        )
      }
      for (let x of [-0.36, 0.36]) {
        bx(a, x, 1.073, 0.025, 0.159, 0.037, 0.004, 0xcfc69e, oldEnamel)
        bx(a, x + 0.043, 1.073, 0.028, 0.069, 0.038, 0.005, 0xb8492c, oldEnamel)
      }
    }
    // Hooks and the shallow return under the top edge.
    bx(g, 0, 1.342, 0, 4.213, 0.031, 0.079, 0x829194, carcoat)
    for (let k = 0; k < 7; k++) {
      let x = (k - 3) * 0.629
      bentRack(
        g,
        [
          [x, 0.887, 0.002],
          [x, 0.814, 0.014],
          [x, 0.807, 0.043],
          [x, 0.833, 0.062],
        ],
        0.009,
        0x745a43,
        metal,
        8,
        5,
      )
    }
  }
  let tail = Fwd(f, 0, -2.921, PI)
  bx(tail, 0, 1.11, 0, 1.841, 0.441, 0.038, paint, carcoat)
  for (let y of [0.921, 1.126, 1.331]) bx(tail, 0, y, 0.036, 1.842, 0.037, 0.041, 0x87979b, metal)
  for (let s of [-1, 1]) {
    bx(tail, 0.817 * s, 1.137, 0.019, 0.095, 0.439, 0.074, 0x677c7c, metal)
    let x = 0.643 * s
    carPress(tail, x, 0.664, 0.019, 0.368, 0.174, 0.124, 0.02, 0, dark, rubberMat)
    for (let j = 0; j < 3; j++)
      carPress(
        tail,
        x + (j - 1) * 0.114,
        0.667,
        0.027,
        0.108,
        0.127,
        0.041,
        0.018,
        0,
        [0xc47722, 0x8e1712, 0xbcb092][j],
        lensCover,
      )
    bx(tail, s * 0.493, 0.414, -0.033, 0.056, 0.591, 0.093, dark, roadRail)
  }
  bx(tail, 0, 0.296, 0.013, 1.835, 0.119, 0.097, 0x4f5350, metal, true)
  face(
    tail,
    0,
    1.222,
    0.027,
    0.836,
    0.136,
    textSign('粤 D　3 5 8 1 2', '#718b8c', '#e5d9b8', 'Swatow Hei', 'plain'),
  )
  carPress(tail, 0, 0.654, 0.012, 0.481, 0.169, 0.089, 0.014, 0, 0x2a2b23, rubberMat)
  face(
    tail,
    0,
    0.659,
    0.027,
    0.435,
    0.124,
    textSign('粤D·35812', '#1e4067', '#efe4cb', 'Swatow Hei', 'plain'),
  )
  // Headboard safety grid between the cargo and back light.
  for (let s of [-1, 1]) bx(f, s * 0.871, 1.604, 1.243, 0.056, 1.354, 0.068, paint, metal, true)
  for (let x = -3; x <= 3; x++) bx(f, x * 0.216, 1.61, 1.231, 0.03, 1.306, 0.041, paint, metal)
  for (let y of [1.198, 1.401, 1.695, 1.968, 2.249]) bx(f, 0, y, 1.245, 1.744, 0.038, 0.058, paint, metal)
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 3; j++)
      cargoBottles(f, i * 0.541, 0.964, -2.627 + j * 0.409, -0.026 + 0.024 * sin(i + j), (j + 2 * i + 2) % 3)
  for (let i of [-1, 0])
    for (let j = 0; j < 2; j++)
      cargoBottles(f, 0.53 * i + sin(j) * 0.024, 1.285, -2.184 + j * 0.391, 0.053 * cos(i + 2 * j), 1)
  // Tied canvas over the forward consignment with tension wrinkles at the ropes.
  for (let j of [-1, 0, 1])
    for (let k of [-1, 1]) bx(f, 0.523 * j, 1.245, -0.146 + 0.543 * k, 0.499, 0.558, 1.056, 0x916a42, curtain)
  let cloth = (u, v, b = 0) => {
    let j = 2 * u - 1,
      k = 2 * v - 1,
      g = j * 0.859,
      a = -0.134 + 1.307 * k
    let drop = sm((abs(j) - 0.917) / 0.081) * 0.358 + 0.286 * sm((abs(k) - 0.87) / 0.126)
    let d =
      0.032 * sin(24 * g + 3 * k) +
      0.027 * sin(7 * g + 5 * k) +
      0.012 * cos(27 * a + 9 * g) +
      0.009 * sin(47 * g - 11 * a)
    let hem = 0.018 * (sin(43 * a) + 0.56 * cos(32 * g))
    let y = 1.669 + 0.053 * (1 - j * j) + d - 0.84 * drop + hem * sm(drop / 0.2)
    return f(g, y + b, a)
  }
  surface(52, 60, cloth, curtain, 0x697861)
  for (let k of [0, 1]) scratchLine(51, (t) => cloth(k, t, 0.005), 0.011, 0x8b8054, cork)
  for (let j of [0.16, 0.493, 0.807]) {
    scratchLine(39, (u) => cloth(u, j, 0.016), 0.009, 0xb09464, cork)
    for (let s of [-1, 1])
      rod(cloth(s > 0 ? 1 : 0, j), f(0.932 * s, 0.826, -0.134 + 2.614 * (j - 0.5)), 0.0096, 0xa78251, cork)
  }
  cabNarrow(f, glaze, W, body, front, cab0, ax[1], H, T)
  fitCabin(f, 'lorry', W, [1.763])
  contact(f(0, 0.012, 0), 2.756, 7.448, f.a, 0.893)
  exclude(f, 2.141, 6.059)
  bankID(...old)
}

function cabNarrow(f, glaze, W, coat, F, B, zAx, H, T) {
  const dark = 0x282b29,
    bright = 0xb6b6a7,
    half = 0.119,
    Y = 0.456
  const slope = (y) => sm((y - H) / (T - H))
  const width = (y) => W - 0.058 * slope(y) - 0.008 * exp(-((y - 0.911) ** 2) / 0.00054)
  const front = (y) => F - 0.236 * clamp((y - H + 0.035) / (T - H + 0.035)) - 0.033 * sm((0.54 - y) / 0.174)
  const back = (y) => B + 0.014 * slope(y)
  const radius = (y) => half - 0.018 * slope(y)
  const faceX = (y) => width(y) - radius(y)
  const inNose = (y) => front(y) - radius(y),
    inBack = (y) => back(y) + radius(y)
  const nose = (x, y, d = 0) =>
    f((x * faceX(y)) / faceX(H), y, front(y) + d + 0.024 * (1 - (x / faceX(H)) ** 2))
  const flank = (s, z, y, d = 0) => {
    let t = (z - inBack(H)) / (inNose(H) - inBack(H))
    return f((width(y) + d) * s, y, mix(inBack(y), inNose(y), t))
  }
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      surface(
        13,
        48,
        (u, v) => {
          let a = u * PI * 0.5,
            h = mix(Y, T, v),
            r = radius(h)
          return f(s * (faceX(h) + r * cos(a)), h, (t > 0 ? inNose(h) : inBack(h)) + r * sin(a) * t)
        },
        carcoat,
        coat,
      )
    }
  for (let s of [-1, 1]) {
    let edge = (z, y, d = 0) => flank(s, z, y, d)
    let list = Array.from({ length: 81 }, (_, i) => mix(inBack(H), inNose(H), i / 80))
    for (let j = 0; j <= 41; j++) list.push(zAx + 0.431 * cos((j / 41) * PI))
    list.sort((a, b) => a - b)
    let arch = (z) => max(Y, 0.364 + sqrt(max(0, 1 - ((z - zAx) / 0.431) ** 2)) * 0.474)
    surface(
      list.length - 1,
      36,
      (u, v) => {
        let z = list[Math.round(u * (list.length - 1))]
        return edge(z, mix(arch(z), H, v))
      },
      carcoat,
      coat,
    )
    const lip = (u, b = 0, d = 0) =>
      edge(zAx + (0.43 + b) * cos(mix(0.2, PI - 0.2, u)), 0.366 + (0.476 + b) * sin(mix(0.2, PI - 0.2, u)), d)
    surface(48, 8, (u, v) => lip(u, 0.047 * v, 0.021 * sin(PI * v)), carcoat, coat)
    surface(48, 4, (u, v) => lip(u, 0.004, -0.292 * v), rubberMat, 0x292c29)
    scratchLine(48, (u) => lip(u, 0.006, 0.007), 0.013, 0x4b4a40, metal)
    for (let z of [1.469, 2.696]) {
      scratchLine(
        22,
        (u) => edge(z + 0.004 * sin(u * PI), mix(arch(z) + 0.006, T - 0.048, u), 0.0037),
        0.0047,
        dark,
        rubberMat,
      )
    }
    insetLight(edge, [inBack(H), inNose(H), H, T], [1.543, 2.681, H + 0.071, T - 0.046], 0.091, coat, glaze)
    for (let y of [0.913, 0.927])
      scratchLine(
        15,
        (u) => edge(mix(inBack(H), inNose(H), u), y, 0.004),
        0.0048,
        y > 0.92 ? bright : 0x57584f,
        metal,
      )
    scratchLine(11, (u) => edge(1.585 + 1.03 * u, T - 0.057, 0.017), 0.021, dark, rubberMat)
    let g = Fwd(f, s * W, 1.617, PI * 0.5 * s)
    pressed(g, 0, 1.121, 0.011, 0.166, 0.073, 0.031, 0.014, 0x393936, rubberMat, 2)
    pressed(g, 0, 1.131, 0.035, 0.144, 0.021, 0.022, 0.009, 0xaba895, metal, 1)
    cap(g, 0.105 * s, 1.124, -0.004, 0.105 * s, 1.124, 0.017, 0.016, 0.014, 0x777564, metal, 8)
    // Serrated running board below the door and the original latch pivot.
    pressed(f, s * 0.833, 0.419, 2.547, 0.235, 0.064, 0.339, 0.023, 0x4c4b42, metal, 2)
    for (let j = 0; j < 5; j++)
      bx(f, s * 0.859, 0.452, 2.438 + j * 0.057, 0.157, 0.011, 0.022, 0x292924, rubberMat)
    for (let j of [-1, 1])
      bar(f, s * 0.862, 0.391, 2.543 + j * 0.119, s * 0.69, 0.603, 2.543 + j * 0.119, 0.022, dark, metal, 7)
    // Offset twin-braced mirror stalk, laminated mirror inset and pivot boots.
    pressed(f, s * 0.925, 1.233, 2.657, 0.047, 0.13, 0.104, 0.021, dark, rubberMat, 2)
    bentRack(
      f,
      [
        [s * 0.936, 1.239, 2.662],
        [s * 1.003, 1.267, 2.693],
        [s * 1.11, 1.306, 2.717],
        [s * 1.139, 1.416, 2.706],
        [s * 1.141, 1.685, 2.691],
      ],
      0.014,
      0x303532,
      metal,
      19,
      7,
    )
    bar(f, s * 0.931, 1.288, 2.631, s * 1.124, 1.344, 2.706, 0.011, dark, metal, 8)
    let k = Fwd(f, s * 1.135, 2.693, PI + 0.28 * s)
    pressed(k, 0, 1.578, 0, 0.171, 0.302, 0.095, 0.041, 0x252a29, rubberMat, 4)
    pressed(k, 0, 1.579, 0.047, 0.149, 0.277, 0.016, 0.007, 0xa4ada8, bicycleChrome, 2)
    // Painted curb lamps wrap around the lower corner.
    let a = Fwd(f, s * (W - 0.025), 2.672, PI * 0.5 * s)
    carPress(a, 0, 1.009, 0.03, 0.106, 0.127, 0.045, 0.018, 0, 0xcf7923, lensCover)
  }
  let rearWall = (x, y, d = 0) => f((x * faceX(y)) / faceX(H), y, back(y) - d)
  insetLight(rearWall, [-faceX(H), faceX(H), H, T], [-0.603, 0.606, H + 0.052, T - 0.091], 0.087, coat, glaze)
  surface(24, 8, (u, t) => rearWall((2 * u - 1) * faceX(H), mix(Y, H, t)), carcoat, coat)
  insetLight(
    nose,
    [-faceX(H), faceX(H), H, T],
    [-0.791, 0.791, H + 0.008, T - 0.026],
    0.063,
    coat,
    glaze,
    'van',
    0.025,
  )
  surface(42, 21, (u, v) => nose((u * 2 - 1) * faceX(H), mix(Y, H, v)), carcoat, coat)
  for (let x of [-0.692, 0.061]) {
    scratchLine(18, (u) => nose(x + 0.601 * u, H + 0.068 + 0.048 * u, 0.024), 0.012, 0x2c2e29, rubberMat)
    rod(nose(x + 0.101, H - 0.033, 0.027), nose(x + 0.327, H + 0.091, 0.043), 0.009, 0x393c36, metal, 1, 6)
    let p = nose(x + 0.101, H - 0.033, 0.032)
    ell(p, 0.024, 0.024, 0.021, 0x3b3a32, rubberMat)
  }
  let g = Fwd(f, 0, F, 0)
  const trim = (x, y, z, w, h, d, r, C, M = carcoat, b = 0.023) =>
    carPress(g, x, y, z, w, h, d, r, 0, C, M, b)
  trim(0, 1.023, 0.032, 1.61, 0.162, 0.081, 0.012, dark, rubberMat)
  trim(0, 0.724, 0.037, 1.667, 0.192, 0.079, 0.013, dark, rubberMat)
  for (let j = -2; j <= 2; j++) {
    trim(0, 1.025 + j * 0.029, 0.044, 1.538, 0.012, 0.019, 0.003, 0x44483e, metal)
    trim(0, 0.724 + j * 0.029, 0.048, 0.858, 0.01, 0.019, 0.003, 0x525044, metal)
  }
  for (let s of [-1, 1]) {
    let x = s * 0.639
    trim(x, 0.724, 0.063, 0.391, 0.182, 0.068, 0.022, 0x62645b, metal)
    trim(x, 0.724, 0.082, 0.366, 0.155, 0.036, 0.018, 0xb2aea0, oldPlate)
    trim(x - 0.057 * s, 0.724, 0.094, 0.225, 0.121, 0.024, 0.012, 0xd4d1bf, lensCover)
    trim(x + 0.117 * s, 0.724, 0.092, 0.098, 0.114, 0.03, 0.007, 0xb5b29e, lensCover)
    trim(s * 0.805, 1.022, 0.061, 0.188, 0.143, 0.091, 0.014, 0xc67a26, lensCover, 0.039)
    for (let j = -3; j <= 3; j++)
      bar(
        g,
        x + 0.031 * j - 0.056 * s,
        0.669,
        0.098,
        x + 0.031 * j - 0.056 * s,
        0.778,
        0.098,
        0.00171,
        0xaba78f,
        oldPlate,
        4,
      )
  }
  trim(0, 1.028, 0.051, 0.459, 0.134, 0.031, 0.012, 0x262a26, rubberMat)
  face(g, 0, 1.029, 0.063, 0.416, 0.098, textSign('QINGLING', '#252721', '#cbc9bc', 'Swatow Hei', 'plain'))
  trim(0, 0.48, 0.108, 1.851, 0.301, 0.293, 0.071, coat, carcoat, 0.057)
  trim(0, 0.304, 0.064, 1.752, 0.065, 0.243, 0.014, 0x4f5150, metal, 0.042)
  for (let s of [-1, 1]) {
    trim(s * 0.459, 0.484, 0.149, 0.307, 0.094, 0.048, 0.036, 0x282d2a, rubberMat)
    trim(s * 0.468, 0.478, 0.164, 0.137, 0.061, 0.018, 0.012, 0x6a6d5e, metal)
    trim(s * 0.779, 0.474, 0.123, 0.187, 0.081, 0.047, 0.013, 0xccc4a5, lensCover)
  }
  trim(0, 0.48, 0.154, 0.472, 0.158, 0.067, 0.01, 0x242826, rubberMat)
  face(g, 0, 0.484, 0.17, 0.446, 0.126, textSign('粤D·35812', '#1e4067', '#f2e7ce', 'Swatow Hei', 'plain'))
  let cz = (front(T) + back(T)) * 0.5,
    ez = (front(T) - back(T)) * 0.5
  let sectionR = [
    [0, 0],
    [-0.007, 0.021],
    [0.006, 0.036],
    [0.022, 0.072],
    [0.057, 0.095],
    [0.101, 0.103],
    [0.351, 0.113],
    [0.535, 0.115],
  ]
  let ring = (u, v) => {
    let [w, h] = sectionR[v],
      pt = roundPerimeter(width(T) - w, ez - w * 0.91, max(0.043, 0.131 - w * 0.74), u)
    return f(pt[0], T + h, pt[1] + cz)
  }
  surface(88, sectionR.length - 1, (u, v) => ring(u, Math.round(v * (sectionR.length - 1))), carcoat, coat)
  scratchLine(84, (u) => ring(u, 1), 0.012, 0x9a9887, metal, 5, true)
  surface(84, 4, (u, v) => ring(u, sectionR.length - 1).lerp(f(0, 2.3, cz), v), carcoat, coat)
  pressed(f, 0, 0.648, 2.018, 1.579, 0.272, 1.43, 0.064, 0x343a37, rubberMat, 2)
}

export function parkTruck() {
  hireTruck(frame(-46.517, -6.091, 1.602))
}
