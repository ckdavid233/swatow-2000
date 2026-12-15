import {
  Fwd,
  PI,
  V,
  abs,
  bankID,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  exclude,
  exp,
  face,
  getMaterial,
  max,
  mechanize,
  metal,
  min,
  phase,
  pow,
  rod,
  section,
  sin,
  sm,
  sqrt,
  stone,
  surface,
  tau,
  up,
  white,
} from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { board, cork, curtain, roadRail, rubberMat, textSign } from '../core/signs.js'
import { lathe, wheelRing } from '../props/utensils.js'
import { silverWall, vinylOld, wallClock } from './barber.js'
import { bicycleChrome } from '../core/lettering.js'
import { cottonPrint, littleOutfit } from '../props/clothes.js'
import { gymShoe, rack, shoeCarton } from '../props/stock.js'
import { fans, milkPaint } from '../props/appliances.js'
import { sandal } from './frontages.js'
import { oldEnamel } from '../../materials/tableware.js'
import { pressed } from '../core/rounded.js'
import { bentRack, scratchLine } from '../core/metalwork.js'

// Interior reconstruction for two ordinary shops. These are representative
// family businesses, not claims about the identity of historical tenants.
const heelLeather = getMaterial('cobbler-leather'),
  linenHerring = getMaterial('ecru')
const bootTones = [0x3a2a22, 0x784330, 0x211f20, 0x6e2e28, 0x903e32, 0x334648],
  waxedTimber = 0x935532
function pairBoots(f, x, y, z, az, kind = 0, small = false, wooden = false, high = true) {
  let local = Fwd(f, x, z, az),
    scale = small ? 0.722 : 1
  for (let s of [-1, 1]) {
    let g = Fwd(local, 0.0631 * s * scale, 0.006 * sin(s + az), s * 0.051)
    let col = wooden ? 0xb67a43 : bootTones[kind % 6]
    let shade = wooden ? wood : heelLeather,
      soleC = wooden ? 0x895635 : 0x2a2320
    let map = (u, v, t = 0) => {
      let width = 0.039 + 0.017 * exp(-((u - 0.73) ** 2) / 0.023) - 0.009 * sin(u * PI * 2.42)
      width *= sqrt(max(0, 1 - pow(abs(u * 2 - 1), 7)))
      let X = width * (2 * v - 1) + 0.005 * sin(1.7 * u * PI) * s
      let H = 0.019 + 0.006 * sm((u - 0.78) / 0.206) - 0.009 * sm((u - 0.418) / 0.238) + t
      return g(X * scale, y + H * scale, 0.272 * (u - 0.5) * scale)
    }
    let steps = high ? 23 : 13
    for (let i of [0, 1]) {
      surface(steps, 1, (u, t) => map(u, i, -0.008 + 0.022 * t), rubberMat, soleC)
      if (high) {
        scratchLine(steps, (t) => map(t, i, 0.0134), 0.00267, 0xa87545, cork, 4)
        for (let k = 1; k < 19; k++)
          rod(map(k / 20, i, 0.012), map(k / 20 + 0.022, i, 0.012), 0.00092, 0xc6a46c, cork, 1, 4)
      }
    }
    surface(steps, 3, (u, t) => map(u, t, 0.015), shade, 0x36211b)
    surface(7, 3, (u, v) => map(0.285 * u, v, -0.018), rubberMat, soleC)
    for (let v of [0, 1]) surface(7, 1, (u, t) => map(u * 0.285, v, -0.018 + 0.012 * t), rubberMat, soleC)
    function upper(u, t, v, b = 0) {
      let C = (wooden ? 0 : 0.932) * sqrt(max(0, 1 - ((u - 0.25) / 0.197) ** 2))
      let a = v * (PI * 0.5 - C)
      let h = 0.076 + 0.031 * exp(-((u - 0.424) ** 2) / 0.029) - 0.045 * sm((u - 0.49) / 0.328)
      let height = (h + 0.002 * sin(76 * u) * exp(-((u - 0.56) ** 2) / 0.005)) * sin(a)
      let U = 0.5 + 0.5 * t * cos(a) * (0.927 + 0.022 * sin(a))
      return map(u, U, 0.013 + (height + b) * pow(max(0, sin(PI * u)), 0.259))
    }
    for (let t of [-1, 1]) {
      surface(steps, 9, (u, v) => upper(u, t, v), shade, col)
      if (high && !wooden) {
        scratchLine(19, (w) => upper(0.051 + 0.396 * w, t, 1, 0.001), 0.0024, 0x533325, heelLeather, 5)
        scratchLine(
          14,
          (w) => upper(0.456 + 0.425 * w, t, 0.387 + 0.261 * w, 0.001),
          0.00164,
          0x8e7356,
          heelLeather,
          4,
        )
        surface(
          14,
          1,
          (u, k) => {
            let p = upper(0.056 + 0.382 * u, t, 1)
            p.y -= k * 0.035
            return p
          },
          heelLeather,
          0x2e1d1b,
        )
      }
    }
    if (!wooden) {
      if (kind === 4 || kind === 3) {
        surface(
          5,
          13,
          (u, v) => map(0.357 + 0.054 * u, 0.08 + 0.84 * v, 0.032 + 0.048 * sin(PI * v)),
          shade,
          col,
        )
        ell(map(0.372, s > 0 ? 0.961 : 0.039, 0.049), 0.007, 0.007, 0.006, 0xcc9b54, metal)
      } else {
        surface(
          8,
          12,
          (u, v) => map(0.474 + 0.072 * u, 0.119 + 0.762 * v, 0.064 + 0.041 * sin(PI * v)),
          shade,
          col,
        )
        if (high) {
          for (let o of [-1, 1])
            rod(
              map(0.515, 0.5 + 0.165 * o, 0.109),
              map(0.515, 0.5 + 0.209 * o, 0.101),
              0.0038,
              0xb59256,
              metal,
              1,
              5,
            )
          rod(map(0.515, 0.335, 0.109), map(0.515, 0.665, 0.109), 0.0027, 0xcda95e, metal, 1, 5)
        }
      }
    }
  }
}
function workStool(f, x, z, angle) {
  let h = Fwd(f, x, z, angle)
  lathe(
    h,
    0,
    0.541,
    0,
    [
      [0.01, 0],
      [0.152, 0],
      [0.157, 0.007],
      [0.158, 0.033],
      [0.147, 0.044],
      [0, 0.044],
    ],
    0x824529,
    wood,
    22,
  )
  for (let j = 0; j < 4; j++) {
    let t = Fwd(h, 0, 0, j * PI * 0.5)
    cap(t, 0.092, 0.17, 0.092, 0.068, 0.544, 0.068, 0.017, 0.02, 0x7e442b, wood, 8)
    bar(t, -0.082, 0.316, 0.081, 0.082, 0.316, 0.081, 0.013, 0x6c3626, wood, 7)
  }
  exclude(h, 0.347, 0.353)
  contact(h(0, 0.166, 0), 0.67, 0.652, h.a, 0.439)
}
function oldFootMachine(g, x, z, A) {
  let f = Fwd(g, x, z, A),
    iron = 0x242727,
    copper = 0xae8651,
    hand = 0xb8b6aa
  let y = 0.891
  // Treadle base with wheel, moving crank, bent spokes and a leather belt,
  // tabletop with a flush needle plate, hand-wheel and tension discs.
  pressed(f, 0, y - 0.023, 0, 1.182, 0.064, 0.554, 0.016, 0x995a36, wood, 2)
  bx(f, 0, y - 0.048, 0.271, 1.145, 0.029, 0.025, 0x5a321d, wood)
  for (let s of [-1, 1]) {
    let u = 0.401 * s
    bx(f, u, 0.202, 0, 0.061, 0.055, 0.549, iron, metal)
    bx(f, u, y - 0.094, 0, 0.066, 0.062, 0.442, iron, metal)
    for (let j of [-1, 1]) {
      bentRack(
        f,
        [
          [u, 0.216, 0.235 * j],
          [u, 0.419, 0.169 * j],
          [u, 0.63, 0.075 * j],
          [u, 0.815, 0.198 * j],
        ],
        0.016,
        iron,
        metal,
        14,
        8,
      )
      ell(f(u, 0.172, 0.223 * j), 0.029, 0.026, 0.03, 0x494338, roadRail)
      scratchLine(
        21,
        (k) => f(u, 0.624 + 0.069 * cos(tau * k), j * 0.079 + 0.059 * sin(tau * k)),
        0.007,
        iron,
        metal,
        5,
        true,
      )
    }
    bar(f, u, 0.297, -0.164, u, 0.297, 0.179, 0.015, iron, metal, 7)
    bx(f, -0.424 * s, 0.768, 0.062, 0.253, 0.132, 0.359, 0x71432b, wood, true)
    cap(f, -0.426 * s, 0.771, 0.244, -0.426 * s, 0.771, 0.271, 0.016, 0.019, copper, metal, 9)
  }
  bar(f, -0.426, 0.345, -0.113, 0.416, 0.345, -0.113, 0.016, iron, metal, 8)
  bar(f, -0.426, 0.263, 0.032, 0.416, 0.263, 0.032, 0.0093, iron, metal, 8)
  let pedal = mechanize(f(0, 0.263, 0.032), f(1, 0, 0).sub(f(0, 0, 0)), 0.146, 10)
  for (let j of [-1, 1])
    bar(
      f,
      -0.21,
      0.258 + j * 0.012,
      0.057 + 0.093 * j,
      0.228,
      0.258 + j * 0.012,
      0.057 + 0.093 * j,
      0.009,
      iron,
      metal,
      7,
    )
  for (let i = -9; i <= 9; i++)
    bar(f, 0.022 * i, 0.247, -0.047, 0.022 * i, 0.274, 0.154, 0.005, iron, metal, 6)
  pedal()
  for (let [r, x, h, num, c] of [
    [0.189, 0.324, 0.526, 9, iron],
    [0.081, 0.278, 1.094, 6, hand],
  ]) {
    let revolve = mechanize(f(x, h, 0), f(-1, 0, 0).sub(f(0, 0, 0)), 0.189 / r, 3)
    scratchLine(
      38,
      (u) => f(x, h + r * sin(u * tau), r * cos(u * tau)),
      r > 0.1 ? 0.011 : 0.009,
      c,
      metal,
      8,
      true,
    )
    scratchLine(
      38,
      (u) => f(x + 0.007, h + (r - 0.013) * sin(u * tau), (r - 0.013) * cos(u * tau)),
      0.004,
      copper,
      metal,
      6,
      true,
    )
    for (let j = 0; j < num; j++) {
      let a = (j * tau) / num
      bentRack(
        f,
        [
          [x, h, 0],
          [x, h + 0.5 * r * sin(a - 0.119), 0.5 * r * cos(a - 0.119)],
          [x, h + r * sin(a), r * cos(a)],
        ],
        0.0068,
        c,
        metal,
        7,
        6,
      )
    }
    bar(f, x - 0.045, h, 0, x + 0.026, h, 0, 0.022, iron, metal, 10)
    revolve()
  }
  for (let s of [-1, 1]) bar(f, 0.324, 0.527, 0.186 * s, 0.284, 1.098, 0.079 * s, 0.0042, 0x6b4529, cork, 6)
  bar(f, 0.292, 0.429, 0.086, 0.207, 0.264, 0.143, 0.0063, copper, metal)
  pressed(f, 0, 0.915, 0, 0.526, 0.044, 0.239, 0.021, iron, oldEnamel, 2)
  bx(f, -0.144, 0.94, 0.014, 0.148, 0.009, 0.14, hand, bicycleChrome)
  let shell = [
    [0.16, 0.925, 0.088, 0.089],
    [0.165, 0.956, 0.07, 0.065],
    [0.162, 1.038, 0.047, 0.048],
    [0.146, 1.066, 0.053, 0.054],
    [0.131, 1.092, 0.051, 0.062],
    [0.094, 1.105, 0.046, 0.054],
    [0.028, 1.108, 0.033, 0.041],
    [-0.083, 1.113, 0.035, 0.041],
    [-0.188, 1.119, 0.051, 0.047],
    [-0.222, 1.117, 0.049, 0.045],
  ]
  // Continuous smooth cast metal arm. Round section remains vertical as it turns.
  function elbow(i, t) {
    let [x, h, w, d] = shell[i],
      a = shell[max(0, i - 1)],
      b = shell[min(i + 1, shell.length - 1)]
    let A = Math.atan2(b[1] - a[1], b[0] - a[0])
    return f(x - w * sin(t) * sin(A), h + w * sin(t) * cos(A), cos(t) * d)
  }
  surface(shell.length - 1, 27, (u, v) => elbow(Math.round(u * (shell.length - 1)), v * tau), oldEnamel, iron)
  bar(f, 0.153, 1.102, 0, 0.261, 1.102, 0, 0.032, iron, oldEnamel, 16)
  cap(f, -0.197, 1.165, 0, -0.197, 1.003, 0, 0.043, 0.029, iron, oldEnamel, 16)
  for (let i of [0, 1, 2])
    cap(
      f,
      -0.196,
      1.064,
      0.035 + i * 0.009,
      -0.196,
      1.064,
      0.042 + i * 0.009,
      0.018,
      0.017,
      i === 1 ? 0x423530 : hand,
      bicycleChrome,
      12,
    )
  let needle = mechanize(f(-0.2, 1.021, 0.006), up, 0.023, 11)
  for (let j of [-1, 1])
    bar(f, -0.199 + 0.015 * j, 1.021, 0.006, -0.2 + 0.015 * j, 0.947, 0.006, 0.0037, hand, bicycleChrome, 7)
  needle()
  bar(f, -0.181, 0.948, 0.005, -0.207, 0.946, 0.024, 0.0039, hand, bicycleChrome, 6)
  ell(f(0.163, 0.983, 0.068), 0.018, 0.025, 0.003, 0xc2a061, oldEnamel)
  for (let a of [-1, 1])
    scratchLine(
      31,
      (u) => f(-0.119 + 0.217 * u, 1.107 + a * 0.012 + 0.006 * sin(PI * u * 4), 0.043),
      0.0016,
      copper,
      oldEnamel,
    )
  for (let i = 0; i < 5; i++) {
    let u = i === 0 ? 0.051 : 0.391 + 0.065 * (i % 2),
      v = i === 0 ? 0 : -0.19 + 0.07 * (i - 1),
      h = i === 0 ? 1.143 : 0.906
    bar(f, u, h, v, u, h + 0.082, v, 0.004, hand, metal, 6)
    for (let b of [0, 0.059]) cap(f, u, h + b, v, u, h + b + 0.006, v, 0.024, 0.024, 0xceae73, cork, 11)
    cap(
      f,
      u,
      h + 0.008,
      v,
      u,
      h + 0.061,
      v,
      0.02,
      0.019,
      [0xb34335, 0x294248, 0xb8754a, 0xccb790, 0x7d2527][i],
      curtain,
      15,
    )
    for (let k = 0; k < 5; k++)
      wheelRing(f, u, h + 0.011 + 0.011 * k, v, 0.0196, 0.0013, 0x946654, curtain, 14, 3)
  }
  bentRack(
    f,
    [
      [0.072, 1.173, 0.007],
      [-0.156, 1.181, 0.007],
      [-0.201, 1.132, 0.044],
      [-0.195, 1.067, 0.048],
      [-0.202, 0.956, 0.01],
    ],
    0.00082,
    0xb9321d,
    curtain,
    15,
    3,
  )
  // Half-finished fabric under the foot, curling over the table edge.
  let fabric = (u, v) => {
    let j = sm((v - 0.535) / 0.465),
      r = 0.004 * sin(27 * u + v * 2) + 0.0023 * cos(44 * u - 6 * v)
    return f(
      -0.309 + 0.297 * u + 0.014 * sin(v * 3.2),
      0.939 + 0.013 * sin(PI * u) + r - 0.237 * j,
      -0.108 + 0.602 * v - 0.198 * j + 0.023 * sin(11 * u) * j,
    )
  }
  surface(26, 23, fabric, cottonPrint(1), 0xfff7ea)
  for (let i of [0, 1]) scratchLine(23, (u) => fabric(i, u), 0.0024, 0xe1bb89, curtain, 4)
  // Old scissors, tape measure and small oil bottle.
  for (let j of [-1, 1]) {
    scratchLine(
      23,
      (t) => f(0.354 + 0.024 * cos(tau * t), 0.914, 0.155 + 0.023 * j + 0.019 * sin(tau * t)),
      0.0041,
      0x49443d,
      metal,
      6,
      true,
    )
    cap(
      f,
      0.331,
      0.913,
      0.155 + 0.021 * j,
      0.173,
      0.916,
      0.155 - 0.021 * j,
      0.008,
      0.0014,
      0x99958b,
      bicycleChrome,
      7,
    )
  }
  wheelRing(f, 0.028, 0.915, 0.159, 0.043, 0.013, 0xc9892a, linenHerring, 24, 6)
  scratchLine(
    20,
    (t) => f(0.072 + 0.221 * t, 0.921, 0.176 + 0.042 * sin(t * 6.4)),
    0.0072,
    0xd89f4d,
    linenHerring,
  )
  for (let j = 0; j < 12; j++)
    bar(
      f,
      0.082 + j * 0.021,
      0.927,
      0.173 + 0.042 * sin(((0.01 + j * 0.021) / 0.221) * 6.4),
      0.082 + j * 0.021,
      0.927,
      0.18 + 0.042 * sin(((0.01 + j * 0.021) / 0.221) * 6.4),
      0.0016,
      darkBrownInk,
      curtain,
      4,
    )
  exclude(f, 1.211, 0.582)
  contact(f(0, 0.168, 0), 1.66, 1.243, A, 0.39)
}
const darkBrownInk = 0x493324

function repairBench(f, x, z, a) {
  let b = Fwd(f, x, z, a),
    timber = 0x704127
  let H = 0.928
  // Old single-drawer repair bench. Small open pliers, heel nails and a three-footed last.
  for (let u of [-0.567, 0.549]) {
    for (let s of [-1, 1]) bx(b, u, 0.54, 0.251 * s, 0.077, 0.75, 0.069, timber, wood)
    bx(b, u, 0.366, 0, 0.063, 0.061, 0.532, 0x724527, wood)
  }
  bx(b, 0, 0.29, -0.237, 1.152, 0.073, 0.037, 0x573022, wood)
  for (let s of [-1, 1]) {
    let u = 0.267 * s
    bx(b, u, 0.789, -0.019, 0.511, 0.173, 0.498, timber, wood)
    bx(b, u, 0.792, 0.238, 0.498, 0.139, 0.035, 0x96573b, wood)
    for (let k of [-1, 1])
      bar(b, u + 0.073 * k, 0.814, 0.243, u + 0.072 * k, 0.805, 0.283, 0.0082, 0x745942, metal, 7)
    bar(b, u - 0.074, 0.805, 0.283, u + 0.074, 0.805, 0.283, 0.0071, 0xb28f5b, metal, 7)
  }
  bx(b, 0, H - 0.04, 0, 1.284, 0.08, 0.641, 0x915d40, wood, true)
  bx(b, 0, H - 0.058, 0.32, 1.239, 0.033, 0.011, timber, wood)
  for (let j = 0; j < 6; j++) bx(b, 0.365 - 0.117 * j, H - 0.034, 0.329, 0.003, 0.031, 0.004, 0xb48559, cork)
  let g = Fwd(b, -0.289, -0.097, 0.317)
  // Cast iron last mounted to the work surface, one sole facing upward.
  lathe(
    g,
    0,
    H,
    0,
    [
      [0, 0],
      [0.106, 0.001],
      [0.113, 0.017],
      [0.082, 0.031],
      [0.037, 0.054],
      [0.027, 0.208],
      [0.064, 0.232],
      [0, 0.237],
    ],
    0x453e36,
    metal,
    14,
  )
  for (let j = 0; j < 3; j++) {
    let ax = (j * tau) / 3
    cap(
      g,
      0.073 * cos(ax),
      H + 0.009,
      0.073 * sin(ax),
      0.073 * cos(ax),
      H + 0.03,
      0.073 * sin(ax),
      0.011,
      0.011,
      0xa8a391,
      metal,
      6,
    )
  }
  ell(g(-0.042, H + 0.246, 0.002), 0.148, 0.027, 0.046, 0x635444, metal, g.a)
  bar(g, 0.014, H + 0.113, 0.001, 0.135, H + 0.142, 0.001, 0.0215, 0x49463e, metal)
  ell(g(0.132, H + 0.14, 0), 0.022, 0.087, 0.038, 0x564c40, metal, g.a)
  let h = Fwd(b, 0.261, 0.021, -0.464)
  // Round tins of dark polish with stamped lids, thread and bristle block.
  for (let [i, [u, v]] of [
    [-0.031, 0.082],
    [0.137, 0.087],
    [0.122, -0.043],
  ].entries()) {
    cap(h, u, H, v, u, H + 0.046, v, 0.052, 0.053, 0x824023, oldEnamel, 18)
    cap(h, u, H + 0.046, v, u, H + 0.05, v, 0.053, 0.052, i ? 0xb15b2c : 0x35241b, oldEnamel, 18)
    wheelRing(h, u, H + 0.049, v, 0.052, 0.0038, 0xcab986, metal, 24)
    if (i) wheelRing(h, u, H + 0.051, v, 0.032, 0.0023, 0xe6c678, oldEnamel)
  }
  pressed(h, -0.042, H + 0.024, -0.087, 0.15, 0.038, 0.064, 0.014, 0x95683f, wood, 2)
  for (let j = 0; j < 10; j++)
    for (let k = 0; k < 4; k++) {
      let t = -0.106 + 0.0141 * j,
        w = -0.108 + 0.014 * k
      cap(
        h,
        t,
        H + 0.041,
        w,
        t + 0.004 * sin(k + j),
        H + 0.072 + 0.002 * cos(j * 11),
        w,
        0.0052,
        0.0066,
        0x37281c,
        cork,
        5,
      )
    }
  let m = Fwd(b, -0.188, 0.135, -0.15)
  cap(m, -0.165, H + 0.026, 0, 0.114, H + 0.026, 0, 0.0131, 0.0099, 0xb6753a, wood, 9)
  bar(m, 0.108, H + 0.026, -0.064, 0.108, H + 0.026, 0.058, 0.021, 0x564239, metal, 10)
  cap(m, 0.108, H + 0.026, 0.052, 0.108, H + 0.026, 0.069, 0.02, 0.031, 0x837765, metal, 13)
  for (let j = 1; j < 7; j++) {
    let u = 0.213 + 0.047 * sin(j + 7),
      v = 0.174 + 0.046 * cos(j * 3)
    bar(
      b,
      u,
      H + 0.004,
      v,
      u + 0.029 * cos(j * 6),
      H + 0.005,
      v + 0.018 * sin(j * 7),
      0.0018,
      0xb1aa97,
      metal,
      5,
    )
    ell(b(u, H + 0.004, v), 0.0046, 0.0036, 0.0041, 0x7f7358, metal)
  }
  let box = Fwd(b, 0.374, -0.183, 0.243)
  bx(box, 0, 1.012, 0, 0.348, 0.163, 0.176, 0x654129, wood)
  for (let j = 0; j < 5; j++) {
    let xx = -0.126 + 0.064 * j,
      clr = [0xa78a5c, 0x492a1d, 0x874629, 0x63331f, 0x454434][j]
    lathe(
      box,
      xx,
      1.062,
      0.009,
      [
        [0.026, 0],
        [0.026, 0.054],
        [0.019, 0.062],
        [0.014, 0.09],
        [0.018, 0.096],
        [0.018, 0.128],
        [0, 0.128],
      ],
      clr,
      oldEnamel,
      12,
    )
    cap(box, xx, 1.123, 0.009, xx, 1.149, 0.009, 0.022, 0.019, 0xe0c38b, curtain, 12)
  }
  exclude(b, 1.297, 0.665)
  contact(b(0, 0.164, 0), 2.01, 1.211, b.a, 0.546)
}
function clothRail(f, x, z, a, staff) {
  const g = Fwd(f, x, z, a),
    L = 1.826
  for (let s of [-1, 1]) {
    let X = 0.865 * s
    bar(g, X, 0.17, 0.084, X, 2.728, 0.084, 0.022, 0x8b7961, metal, 8)
    for (let y of [0.283, 1.871, 2.696]) bar(g, X, y, -0.051, X, y, 0.358, 0.016, 0x95886d, metal, 7)
  }
  for (let y of [1.516, 2.553]) {
    bar(g, -0.889, y, 0.312, 0.889, y, 0.312, 0.015, 0xc3b397, bicycleChrome, 9)
    for (let x of [-0.854, 0.854]) bar(g, x, y, 0.312, x, y, -0.084, 0.013, 0x7d7866, metal, 7)
    if (y > 2) {
      for (let j = -1; j <= 1; j++)
        littleOutfit(
          Fwd(g, 0.546 * j, 0.34, 0.05 * sin(j * 4.1)),
          y,
          (j + 4 + staff) % 9,
          j === 0 ? 1.093 : 0.93,
          (j + 4) % 3,
        )
    } else {
      for (let j = 0; j < 10; j++)
        littleOutfit(
          Fwd(g, -0.726 + j * 0.154, 0.279 + 0.038 * sin(j * 3.17), 1.239 + 0.091 * cos(j * 2)),
          y,
          (j * 3 + staff) % 10,
          0.78 + 0.039 * sin(j),
          j % 3,
          true,
        )
    }
  }
  bx(g, 0, 0.258, 0.209, L, 0.056, 0.462, 0x996b44, wood)
  for (let j = 0; j < 5; j++) shoeCarton(g, (j - 2) * 0.324, 0.293, 0.276, 1 + j, 0.019 * sin(j), true)
  exclude(g, L, 0.577, 0, 0.257)
}
// The left shop has a plain back mirror. In the right shop it's the short
// mirror for a child. Both line up with the real-time reflected camera plane.
function fittingMirror(f, x, bottom, H, W, cedar) {
  let b = Fwd(f, x, -5.24),
    Y = bottom + 0.5 * H
  bx(b, 0, Y, -0.047, W + 0.134, H + 0.143, 0.072, cedar, wood, true)
  face(b, 0, Y, 0, W, H, silverWall)
  for (let j of [-1, 1]) {
    pressed(b, j * (W + 0.039) * 0.5, Y, 0.011, 0.036, H + 0.057, 0.039, 0.008, 0xb48054, wood, 2)
    bx(b, 0, Y + (H + 0.037) * 0.5 * j, 0.014, W + 0.079, 0.039, 0.038, 0x744329, wood, true)
    bar(
      b,
      (W * 0.5 + 0.009) * j,
      Y - H * 0.5,
      0.033,
      (W * 0.5 + 0.009) * j,
      Y + H * 0.5,
      0.033,
      0.0041,
      0xa48e64,
      metal,
      6,
    )
    for (let u of [-1, 1])
      cap(
        b,
        j * (W * 0.5 + 0.019),
        Y + u * (0.5 * H + 0.018),
        0.034,
        j * (W * 0.5 + 0.019),
        Y + u * (0.5 * H + 0.018),
        0.046,
        0.0072,
        0.0064,
        0x987e58,
        metal,
        7,
      )
  }
  exclude(b, W + 0.167, 0.201)
}
function outfitInterior(f, w, t, id) {
  let capY = w * 0.5 - 0.223,
    kid = t === 4
  let old = [phase, section]
  bankID(401, kid ? 'children-room' : 'cobble-room')
  for (let s of [-1, 1]) {
    let g = Fwd(f, s * capY, -3.467, (-s * PI) / 2)
    for (let y of [0.239, 1.434, 3.433])
      bx(g, 0, y, 0.021, 5.697, 0.069, 0.053, kid ? 0x944822 : 0x594330, wood)
    for (let j of [-1, 1]) bx(g, 2.274 * j, 1.817, 0.048, 0.056, 3.25, 0.053, kid ? 0xab7543 : 0x715032, wood)
    if (kid)
      for (let i = 0; i < 23; i++) bx(g, -2.49 + 0.224 * i, 0.813, 0.013, 0.012, 1.105, 0.014, 0x603820, wood)
    if (s < 0 === kid) fans(g, 0.077, 2.795, 0.055, 0.304, kid ? 1 : 2)
    else wallClock(g, -0.753, 2.859, 0.027)
    for (let u of [-1.726, 1.828]) {
      bar(g, u, 1.386, 0.027, u, 3.616, 0.038, 0.0083, 0x695746, roadRail, 7)
      bx(g, u, 1.638, 0.047, 0.097, 0.171, 0.043, 0x9e9876, milkPaint, true)
      for (let j of [-1, 1])
        bx(g, u, 1.635 + 0.036 * j, 0.074, 0.034, 0.027, 0.021, 0xd6cbb0, milkPaint, true)
    }
    // Cables fed from a dark junction at a ceiling beam with porcelain clips.
    bx(f, 0.021, 3.498, -2.91 + s * 0.841, w - 0.353, 0.238, 0.093, 0x79503a, wood)
    bentRack(
      f,
      [
        [s * 2.42, 3.41, -0.317],
        [s * 2.427, 3.343, -1.148],
        [s * 2.401, 3.296, -2.391],
        [s * 2.41, 3.334, -3.339],
        [s * 2.374, 3.19, -4.388],
        [s * 2.362, 3.414, -5.733],
      ],
      0.008,
      0x4c392d,
      rubberMat,
      23,
      6,
    )
  }
  bx(f, 0, 0.078, -3.408, w - 0.146, 0.163, 6.147, 0x72604a, stone)
  bx(f, 0, 0.167, -0.246, w - 0.699, 0.024, 0.201, 0xa68f6f, stone, true)
  for (let j of [-1, 1]) bx(f, 0, 0.184, -0.262 + j * 0.05, w - 0.687, 0.012, 0.023, 0x706347, metal)
  for (let i = 0; i < 5; i++)
    bar(f, -2.463, 3.517, -1.131 - i * 1.06, 2.36, 3.538, -1.135 - i * 1.06, 0.034, 0x695340, wood, 7)
  if (kid) {
    // Treadle alterations, measurement marks, inherited curtained fitting cubicle.
    clothRail(f, capY - 0.045, -2.451, -PI / 2, 3)
    oldFootMachine(f, -1.78, -2.883, 0.678)
    workStool(f, -1.27, -2.233, -0.234)
    oldShopDress(f)
    let w = Fwd(f, -capY, -3.948, PI * 0.5)
    board(w, -0.516, 2.061, 0.034, 1.03, 0.364, '代改裤脚', '#d6c2a1', '#6d2c1f', 'Swatow Kai', 'menu')
    let wall = Fwd(f, -capY + 0.04, -4.539, PI * 0.5)
    bar(wall, 0.059, 0.239, 0.029, 0.059, 1.822, 0.029, 0.026, 0xad935f, wood, 6)
    for (let i = 0; i < 63; i++) {
      let h = 0.29 + i * 0.0245,
        a = i % 4 ? 0.036 : 0.062
      bx(wall, 0.063 - a * 0.33, h, 0.058, a, 0.0058, 0.006, 0x6f3b24, oldEnamel)
    }
    for (let k = 0; k < 6; k++) {
      let y = 0.63 + k * 0.177
      bar(wall, 0.058, y, 0.073, 0.164, y + 0.009, 0.077, 0.004, 0xaa5031, oldEnamel, 5)
    }
    // Low folded stock table and soft PVC tape dangling from the edge.
    let g = Fwd(f, -1.57, -4.38, -0.051)
    bx(g, 0, 0.574, 0, 1.156, 0.797, 0.586, 0x834322, wood, true)
    bx(g, 0, 0.983, 0, 1.207, 0.05, 0.63, 0xb57b43, wood, true)
    for (let s of [-1, 1]) bx(g, s * 0.278, 0.58, 0.301, 0.503, 0.642, 0.016, 0x935c34, wood)
    for (let i = -1; i <= 1; i++) {
      for (let k = 0; k < 5 + i; k++) {
        let g0 = Fwd(g, 0.362 * i + 0.014 * cos(k * 7), 0.049 * sin(k * 5.9), 0.043 * sin(7 * k + i))
        pressed(
          g0,
          0,
          1.033 + k * 0.049,
          0,
          0.331,
          0.052,
          0.35,
          0.021,
          0xf7f1e9,
          cottonPrint((k + 3 * i + 4) % 10),
          2,
        )
        bx(g0, 0.08, 1.033 + k * 0.049, 0.176, 0.047, 0.019, 0.005, 0xe2d3b2, curtain)
      }
    }
    exclude(g, 1.216, 0.665)
    contact(g(0, 0.165, 0), 1.707, 1.123, g.a, 0.464)
    board(f, -1.602, 2.04, -4.925, 1.151, 0.319, '校服　童裙', '#ede1bd', '#a02b1c', 'Swatow Hei', 'small')
    for (let s of [-1, 1])
      bar(f, -1.602 + s * 0.459, 2.202, -4.918, -1.602 + s * 0.459, 3.664, -4.915, 0.0034, 0x84694a, cork, 4)
  } else {
    fittingMirror(f, 0, 0.305, 2.167, 1.244, 0x614129)
    repairBench(f, -1.673, -3.984, 0.754)
    workStool(f, -1.218, -3.218, 0.371)
    let hung = Fwd(f, -capY + 0.017, -4.05, PI / 2)
    board(hung, 0, 1.844, 0.046, 1.26, 0.397, '补鞋　换底　钉掌', '#dfc292', '#832e1a', 'Swatow Kai', 'small')
    for (let j = 0; j < 7; j++) {
      let X = -0.73 + j * 0.226
      bar(hung, X, 2.426, 0, X, 2.443, 0.157, 0.011, 0x6e5f4b, metal, 7)
      let g = Fwd(hung, X, 0.135, 0.127 * sin(j * 3.151))
      bentRack(
        g,
        [
          [-0.052, 2.267, 0.004],
          [0, 2.443, 0],
          [0.067, 2.294, 0.016],
        ],
        0.0036,
        0x946a45,
        cork,
        9,
        4,
      )
      for (let s of [-1, 1]) {
        let rgb = [0x69462f, 0x33261c, 0x775637, 0x403125][(j + 1) % 4]
        ell(g(0.051 * s, 2.236, 0), 0.049, 0.113, 0.021, rgb, j % 2 ? wood : heelLeather, g.a)
        ell(g(0.052 * s, 2.178, 0.011), 0.056, 0.069, 0.028, rgb, j % 2 ? wood : heelLeather, g.a)
      }
    }
    cobblerStock(f, capY)
  }
  bankID(...old)
}

function oldShopDress(f) {
  let curtain = Fwd(f, 1.887, -4.571),
    cream = 0xe4bb95
  // A curtained changing corner. Slivers of the rail are exposed between rings.
  fittingMirror(f, 0.86, 0.285, 1.859, 0.802, 0x9a6941)
  pressed(curtain, 0.052, 1.383, -0.735, 1.137, 2.431, 0.06, 0.014, 0x8b5b38, wood)
  bx(curtain, -0.506, 1.357, -0.15, 0.073, 2.369, 1.263, 0x7f563e, wood)
  for (let j of [-1, 1]) {
    bar(curtain, j * 0.584, 2.58, 0.448, j * 0.584, 3.572, 0.448, 0.013, 0xa69575, metal, 8)
    cap(curtain, j * 0.656, 2.549, 0.448, j * 0.701, 2.549, 0.448, 0.028, 0.018, 0x996638, wood)
  }
  bar(curtain, -0.66, 2.549, 0.448, 0.679, 2.549, 0.448, 0.017, 0xb7ad98, bicycleChrome, 9)
  function cloth(u, v, d = 0) {
    let A = tau * (9 * u + 0.123 * v + 0.064 * sin(5.46 * v + u * 8)),
      dx = 0.13 * v
    return curtain(
      -0.219 + (u - 0.5) * dx + 0.809 * u + 0.037 * cos(v * 7.1) - 0.03 * sin(1.4 * PI * v),
      2.472 - 2.126 * v + 0.021 * cos(A) * v + 0.011 * sin(5 * u),
      0.437 + (0.058 + 0.011 * v) * cos(A) + 0.014 * sin(A * 2.7) - 0.053 * sin(PI * v) + d,
    )
  }
  surface(98, 28, cloth, cottonPrint(7), 0xffeee1)
  for (let v of [0.028, 0.931, 0.969])
    surface(98, 2, (u, t) => cloth(u, v + 0.012 * t, 0.004), getMaterial('cotton'), cream)
  for (let j = 0; j < 10; j++) {
    let p = cloth(j / 9, 0)
    scratchLine(
      13,
      (t) =>
        p.clone().add(V(0.004 * sin(t * tau), 0.054 + 0.052 * cos(t * tau), -0.033 + 0.056 * sin(t * tau))),
      0.0049,
      0xb7a485,
      bicycleChrome,
      5,
      true,
    )
  }
  exclude(curtain, 1.274, 1.21, 0.017, -0.087)
  contact(curtain(0, 0.168, -0.17), 1.635, 1.718, curtain.a, 0.48)
  let hook = Fwd(f, 2.527, -3.687, -PI * 0.5)
  for (let a of [-1, 1]) bar(hook, 0.132 * a, 2.331, 0, 0.132 * a, 2.393, 0.113, 0.014, 0x6f543e, wood, 7)
  littleOutfit(Fwd(hook, -0.039, 0.128, -0.153), 2.373, 8, 0.93, 0)
  // An oval of small hankies on a clip chain.
  for (let i = 0; i < 7; i++) {
    let X = -1.087 + 0.061 * i,
      h = 2.171 - 0.056 * i,
      z = -1.291
    bar(f, X, h, z, X, h + 0.118, z, 0.006, 0xc28243, wood, 5)
    bx(f, X, h + 0.055, z + 0.01, 0.019, 0.038, 0.016, 0x92724f, metal, true)
    surface(
      8,
      9,
      (u, t) =>
        f(
          X + 0.134 * (u - 0.5) + 0.012 * sin(t * 6),
          h - 0.167 * t - 0.01 * sin(4 * u),
          z + 0.032 * i + 0.011 * cos(8 * u),
        ),
      cottonPrint((i + 1) % 10),
      white,
    )
    bar(f, X, h + 0.093, z - 0.007, -1.113, 2.367, -1.295, 0.0036, 0x81643f, cork, 5)
  }
  bar(f, -1.104, 2.327, -1.292, -1.109, 3.597, -1.291, 0.008, 0x634a36, cork, 6)
}
function cobblerStock(f, q) {
  let side = Fwd(f, q - 0.015, -3.858, -PI / 2)
  let levels = [0.353, 0.653, 0.948, 1.251, 1.594, 1.961, 2.304]
  rack(side, 0, 2.379, 0.223, levels, 0.436, 0x955830)
  for (let h = 0; h < levels.length; h++) {
    let y = levels[h] + 0.002
    for (let k = 0; k < 6; k++) {
      let x = (k - 2.5) * 0.379
      if (h === 0 || h === 6 || (h === 1 && k % 2 === 0)) {
        for (let i = 0; i < (h === 6 ? 3 : 2); i++)
          shoeCarton(side, x, y + 0.117 * i, 0.21 + 0.027 * sin(i + k * 2), h + k + i, 0.021 * sin(i + k))
      } else if ((h + k) % 5 === 0) {
        for (let s of [-1, 1]) sandal(side, x + 0.065 * s, y, 0.244, 0.092, k, s > 0)
      } else if ((h + k) % 4 === 0) gymShoe(side, x, y, 0.274, 0.695, h % 2 ? 0 : 2, 0.935, 1)
      else
        pairBoots(
          side,
          x,
          y,
          0.286,
          -0.162 + 0.176 * sin(5.43 * k),
          [0, 3, 2, 4, 1, 5][(h + k) % 6],
          k === 1,
          false,
          h > 1 && h < 5,
        )
    }
  }
  exclude(side, 2.391, 0.469, 0, 0.211)
  for (let j of [-1, 0, 1]) {
    let x = 0.659 * j
    face(
      side,
      x,
      1.213,
      0.465,
      0.201,
      0.075,
      textSign(j === 0 ? '牛皮面' : '新到货', '#ebd9b2', '#692618', 'Swatow Kai', 'small'),
    )
  }
  let bench = Fwd(f, 1.186, -3.333, -0.083)
  for (let d of [-1, 1]) {
    bx(bench, 0, 0.328, d * 0.586, 0.389, 0.308, 0.062, 0x7a5032, wood)
    bx(bench, 0, 0.17, d * 0.587, 0.438, 0.031, 0.104, 0x573420, wood)
    for (let j of [-1, 1]) bx(bench, j * 0.161, 0.329, d * 0.607, 0.046, 0.348, 0.075, 0x4f3323, wood)
  }
  bx(bench, 0, 0.273, 0, 0.061, 0.077, 1.201, 0x7b5033, wood)
  bx(bench, 0, 0.49, 0, 0.404, 0.063, 1.468, 0x7e4b31, wood)
  pressed(bench, 0, 0.55, 0, 0.402, 0.119, 1.424, 0.051, 0x693c32, vinylOld, 4)
  for (let s of [-1, 1]) {
    bar(bench, 0.199 * s, 0.563, -0.648, 0.199 * s, 0.563, 0.659, 0.0045, 0xc08a62, cork, 5)
    for (let j = -6; j <= 6; j++)
      ell(bench(0.202 * s, 0.529, 0.097 * j), 0.0057, 0.0058, 0.0058, 0xa68c68, metal)
  }
  contact(bench(0, 0.167, 0), 0.948, 1.916, bench.a, 0.54)
  exclude(bench, 0.446, 1.489)
  let at = Fwd(bench, 0, -0.466, 0.233)
  // Open carton, printed tissue paper and its misaligned lid.
  bx(at, 0, 0.621, 0, 0.312, 0.019, 0.213, 0xc39d61, curtain)
  for (let s of [-1, 1]) {
    bx(at, 0.155 * s, 0.674, 0, 0.009, 0.108, 0.211, 0xae5734, curtain)
    bx(at, 0, 0.675, 0.104 * s, 0.315, 0.109, 0.006, 0xb55738, curtain)
  }
  surface(
    17,
    13,
    (u, v) =>
      at(
        0.288 * (u - 0.5),
        0.653 + 0.019 * sin(22 * u + 4 * v) + 0.028 * cos(8 * u + 5 * v) + 0.068 * sm((v - 0.591) * 3),
        -0.076 + 0.222 * v,
      ),
    linenHerring,
    0xe6ddc8,
  )
  gymShoe(at, -0.012, 0.665, -0.043, 0.028, 4, 0.774, 1)
  gymShoe(at, 0.009, 0.67, 0.053, 0.013, 4, 0.774, 1)
  // Size sticker and the little cord handle on the end of the carton.
  face(
    Fwd(at, -0.159, 0.003, -PI / 2),
    0,
    0.674,
    0.001,
    0.115,
    0.06,
    textSign('回力　３４', 0xe1c98e, 0x74462b, 'Swatow Hei', 'plain'),
  )
  bentRack(
    at,
    [
      [-0.161, 0.701, -0.069],
      [-0.186, 0.685, -0.046],
      [-0.188, 0.67, 0.025],
      [-0.172, 0.68, 0.051],
      [-0.161, 0.702, 0.063],
    ],
    0.00146,
    0xcbb379,
    cork,
    11,
    4,
  )
  let cover = Fwd(bench, 0.022, -0.076, 0.092)
  pressed(cover, 0, 0.634, 0, 0.321, 0.048, 0.226, 0.006, 0xb66638, curtain, 1)
  bx(cover, 0, 0.659, 0, 0.285, 0.003, 0.018, 0xffdf9b, curtain)
  // An uneven row of boxes below the bench. No gap through the plinth.
  for (let j = 0; j < 2; j++) shoeCarton(bench, 0, 0.171, -0.251 + j * 0.293, j + 3, 0.01 * sin(j) * 0.17)
}

export { outfitInterior }
