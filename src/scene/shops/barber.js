import {
  Fwd,
  PI,
  RoundedBoxGeometry,
  V,
  ball,
  bankID,
  bar,
  block,
  bx,
  cap,
  clamp,
  contact,
  cos,
  ell,
  emit,
  exclude,
  exp,
  face,
  floor,
  getMaterial,
  grain,
  mechanize,
  metal,
  phase,
  section,
  sin,
  sm,
  source,
  stone,
  surface,
  tau,
  up,
  white,
} from '../core/geometry.js'
import { bicycleChrome, bikeLacquer, circularStrip, oiledSeat, splineTube } from '../core/lettering.js'
import { enamel, lathe, oldEnamel, porcelain, saltglaze, wheelRing } from '../props/utensils.js'
import { fans, milkPaint } from '../props/appliances.js'
import { board, curtain, lit, roadRail, rubberMat, sheet, textSign } from '../core/signs.js'
import { bentRack } from '../vehicles/bicycles.js'
import { agedWall, wood } from '../../materials/arcade.js'
import { notice, tube } from './restaurants.js'
import { floorMesh } from '../architecture/arcades.js'

// Imagined circa-2000 barber shop on one arcade bay. All fittings are modelled
// including the hand sprayer, cracked vinyl, lamp motor and rounded seat seams.
const vinylOld = getMaterial('patina-vinyl'),
  silverWall = getMaterial('salon-mirror'),
  poleStripe = getMaterial('stripe-drum')
const hairMint = 0x75b5a3,
  hairBrass = 0xb7a479,
  hairMetal = 0xb9bab1,
  hairIvory = 0xe1d7b9
const salonBack = -5.24
function roundPerimeter(w, d, r, u) {
  let i = floor(u * 8 + 0.000000001),
    f = u * 8 - i,
    j = (i >> 1) % 4
  let l = w - r,
    h = d - r,
    X = l * (j === 0 || j === 3 ? 1 : -1),
    Z = h * (j < 2 ? 1 : -1)
  if (i % 2 === 0) {
    if (j === 0) return [w, (f * 2 - 1) * h]
    if (j === 1) return [(1 - 2 * f) * l, d]
    if (j === 2) return [-w, (1 - 2 * f) * h]
    return [(2 * f - 1) * l, -d]
  }
  let a = (j + f) * PI * 0.5
  return [X + r * cos(a), Z + r * sin(a)]
}
function pressed(f, x, y, z, w, h, d, r, C, m, n = 3) {
  let g = new RoundedBoxGeometry(w, h, d, n, Math.min(r, w * 0.49, h * 0.49, d * 0.49))
  emit(g, m, C, f(x, y, z), V(1, 1, 1), f.a)
}
function cushion(f, x, y, z, w, h, d, cr, c, back = false) {
  let frame = (u, v, a) => (back ? f(x + u, y + v, z - a - 0.117 * v) : f(x + u, y + a, z + v))
  let edge = (u, t, inflate = 0) => {
    let b = t * PI,
      fin = 0.051 * (1 - sin(b)),
      depth = cos(b) * h * 0.5
    let [a, v] = roundPerimeter(w * 0.5 - fin, d * 0.5 - fin, Math.max(0.016, cr - fin), u)
    return frame(a, v, depth + inflate)
  }
  const N = 48
  surface(N, 10, (u, v) => edge(u, v), vinylOld, c)
  for (let s of [-1, 1]) {
    surface(
      N,
      7,
      (u, t) => {
        let [a, v] = roundPerimeter(w * 0.5 - 0.051, d * 0.5 - 0.051, cr - 0.051, u)
        let sag = (0.011 + 0.006 * sin(a * 24)) * (1 - t * t)
        return frame(a * t, v * t, s * (h * 0.5 + sag))
      },
      vinylOld,
      c,
    )
    splineTube(
      Array.from({ length: N }, (_, j) => edge(j / N, s === 1 ? 0.19 : 0.81)),
      0.0037,
      0x8b6546,
      oiledSeat,
      N,
      5,
      true,
    )
  }
  if (back)
    for (let j = -2; j <= 2; j++) {
      let v = j * 0.069
      splineTube(
        Array.from({ length: 13 }, (_, k) =>
          frame(-0.212 + (0.424 * k) / 12, v, -h / 2 - 0.007 - 0.008 * sin((k * PI) / 12)),
        ),
        0.0032,
        0x41271f,
        vinylOld,
        13,
        4,
      )
    }
}
function barberSeat(f, x, z, yaw, color = 0x642b20, cape = false) {
  let b = Fwd(f, x, z, yaw),
    y = 0.282
  // Hydraulic stand, forked pump pedal and floor ring.
  lathe(
    b,
    0,
    y,
    0,
    [
      [0.006, 0.002],
      [0.328, 0.003],
      [0.352, 0.022],
      [0.343, 0.043],
      [0.291, 0.075],
      [0.186, 0.102],
      [0.137, 0.154],
      [0.095, 0.226],
      [0.093, 0.286],
    ],
    hairIvory,
    milkPaint,
    32,
  )
  wheelRing(b, 0, y + 0.024, 0, 0.344, 0.013, 0x44382a, rubberMat, 38, 6)
  wheelRing(b, 0, y + 0.049, 0, 0.321, 0.006, hairMetal, bicycleChrome, 38, 6)
  cap(b, 0, y + 0.231, 0, 0, y + 0.407, 0, 0.076, 0.067, hairMetal, bicycleChrome, 23)
  cap(b, 0, y + 0.258, 0, 0, y + 0.271, 0, 0.098, 0.098, 0x563521, metal, 20)
  for (let s of [-1, 1]) {
    bentRack(
      b,
      [
        [s * 0.067, y + 0.172, 0.001],
        [s * 0.11, y + 0.16, 0.12],
        [s * 0.113, y + 0.083, 0.298],
        [s * 0.107, y + 0.064, 0.374],
      ],
      0.011,
      hairMetal,
      bicycleChrome,
      9,
      7,
    )
    bar(b, s * 0.111, y + 0.067, 0.382, s * 0.02, y + 0.067, 0.382, 0.023, 0x31312c, rubberMat, 9)
  }
  pressed(b, 0, y + 0.387, 0, 0.554, 0.092, 0.513, 0.043, 0xb9ad8e, milkPaint, 2)
  cushion(b, 0, y + 0.495, 0, 0.532, 0.159, 0.541, 0.103, color)
  // The back faces +Z. Exposed chromed hinge, frame, adjustable head rest.
  cushion(b, 0, y + 0.791, 0.262, 0.549, 0.108, 0.477, 0.099, color, true)
  for (let s of [-1, 1]) {
    let u = s * 0.291
    bentRack(
      b,
      [
        [s * 0.234, y + 0.389, -0.212],
        [u, y + 0.479, -0.181],
        [u, y + 0.681, -0.166],
        [u, y + 0.704, -0.144],
        [u, y + 0.698, 0.171],
        [u, y + 0.627, 0.211],
        [u, y + 0.503, 0.213],
        [s * 0.199, y + 0.411, 0.171],
      ],
      0.022,
      hairMetal,
      bicycleChrome,
      19,
      8,
    )
    pressed(b, u, y + 0.731, 0.014, 0.085, 0.062, 0.398, 0.025, 0x38271a, vinylOld)
    bar(b, s * 0.201, y + 0.416, 0.204, s * 0.201, y + 0.615, 0.327, 0.026, 0xd2c2a7, metal, 9)
    bar(b, s * 0.268, y + 0.447, 0.202, s * 0.318, y + 0.447, 0.202, 0.042, 0xb09b71, bicycleChrome, 13)
    bar(b, s * 0.312, y + 0.447, 0.202, s * 0.327, y + 0.447, 0.202, 0.016, 0x574533, metal, 6)
    bentRack(
      b,
      [
        [s * 0.241, y + 0.394, -0.172],
        [s * 0.218, y + 0.368, -0.304],
        [s * 0.195, y + 0.168, -0.447],
        [s * 0.195, y + 0.162, -0.597],
      ],
      0.017,
      hairMetal,
      bicycleChrome,
      14,
      7,
    )
  }
  for (let s of [-1, 1]) {
    bar(b, s * 0.183, y + 0.573, 0.326, s * 0.183, y + 0.996, 0.28, 0.019, hairIvory, milkPaint, 7)
    cap(b, s * 0.183, y + 0.701, 0.301, s * 0.183, y + 0.701, 0.339, 0.022, 0.019, 0x806d58, metal, 8)
  }
  bx(b, 0, y + 0.919, 0.314, 0.056, 0.39, 0.018, hairMetal, bicycleChrome)
  for (let i = 0; i < 4; i++) bx(b, 0, y + 0.955 + i * 0.031, 0.323, 0.016, 0.012, 0.008, 0x423423, roadRail)
  pressed(b, 0, y + 1.119, 0.249, 0.284, 0.144, 0.112, 0.051, color, vinylOld)
  pressed(b, 0, y + 0.165, -0.528, 0.447, 0.038, 0.218, 0.018, 0xa5a49a, bicycleChrome)
  for (let n = -5; n <= 5; n++) bx(b, n * 0.035, y + 0.188, -0.526, 0.017, 0.009, 0.181, 0x312e2b, rubberMat)
  // A striped cotton towel falls over one arm and the chair back.
  if (cape) {
    const fabric = (u, v, delta = 0) => {
      let a = v * PI,
        loose = clamp((v - 0.23) * 1.46)
      let z = 0.309 - 0.067 * sin(v * PI) + 0.153 * sm((v - 0.127) / 0.276) + 0.035 * loose * cos(u * 18)
      return b(
        -0.254 + 0.212 * u + 0.026 * sin(v * 4.713),
        y + 1.041 + 0.012 * sin(u * 17) - 0.631 * loose ** 1.433 - 0.014 * cos(u * 8),
        z - 0.109 * (1 - sm(v / 0.211)) + delta,
      )
    }
    surface(16, 22, fabric, curtain, 0xe3dcca)
    for (let n of [0.872, 0.894, 0.907])
      surface(16, 2, (u, v) => fabric(u, n + 0.007 * v, 0.003), curtain, 0x365b62)
  }
  contact(b(0, y + 0.006, 0), 1.088, 1.228, yaw, 0.516)
  let p = b(0, 0, 0)
  block(p.x, p.z, 0.349)
  exclude(b, 0.519, 0.317, 0, -0.492)
}
function stripedLamp(f, x, z, y) {
  let g = Fwd(f, x, z),
    R = 0.119
  bx(g, 0, y, -0.022, 0.18, 1.1, 0.052, 0x54534b, metal)
  for (let s of [-1, 1]) {
    let h = y + s * 0.434
    bar(g, 0, h, 0, 0, h, 0.338, 0.023, 0xabafac, bicycleChrome)
    bx(g, 0, h, 0.011, 0.121, 0.171, 0.039, 0x6d5a40, sheet)
    for (let j of [-1, 1])
      cap(g, 0, h + j * 0.064, 0.015, 0, h + j * 0.064, 0.04, 0.013, 0.012, 0x575248, metal, 6)
  }
  let l = Fwd(g, 0, 0.326)
  const done = mechanize(l(0, y, 0), up, -1.295)
  surface(48, 2, (u, v) => l(R * sin(u * tau), y + (v - 0.5) * 0.823, R * cos(tau * u)), poleStripe, white)
  done()
  for (let s of [-1, 1]) {
    lathe(
      l,
      0,
      y,
      0,
      [
        [0.119, 0.394],
        [0.131, 0.401],
        [0.141, 0.417],
        [0.142, 0.442],
        [0.134, 0.453],
        [0.125, 0.469],
        [0.091, 0.494],
        [0.032, 0.519],
        [0.02, 0.538],
        [0.003, 0.539],
      ].map(([x, a]) => [x, s * a]),
      hairMetal,
      bicycleChrome,
      28,
    )
    wheelRing(l, 0, y + s * 0.396, 0, 0.127, 0.006, 0x635239, metal, 32, 6)
    wheelRing(l, 0, y + s * 0.437, 0, 0.142, 0.006, 0x593c2a, metal, 32, 5)
    wheelRing(l, 0, y + s * 0.389, 0, 0.123, 0.006, 0xb19661, metal, 29, 5)
  }
  bentRack(
    g,
    [
      [-0.013, y + 0.523, 0],
      [0.062, y + 0.584, 0],
      [0.093, y + 0.571, 0.031],
      [0.074, y + 0.466, 0.018],
      [0.124, 3.184, 0.016],
      [0.186, 3.412, 0.027],
    ],
    0.005,
    0x3d342c,
    rubberMat,
  )
  source(l(-0.107, y, 0.061), 0xffb084, 0.57, 1.927, 'tube')
}
function balmBottle(f, x, y, z, style = 0, sz = 1) {
  let col = [0x375e40, 0xd6d3b7, 0x7f3118, 0x3d6659, 0xead9a2, 0xd19d9b][style % 6]
  let h = [0.214, 0.159, 0.097, 0.191, 0.273, 0.235][style % 6] * sz,
    R = [0.038, 0.041, 0.066, 0.043, 0.039, 0.033][style % 6] * sz
  lathe(
    f,
    x,
    y,
    z,
    [
      [0, 0],
      [R * 0.87, 0],
      [R, 0.011],
      [R, h * 0.736],
      [R * 0.91, h * 0.837],
      [R * 0.49, h * 0.902],
      [R * 0.45, h],
    ],
    col,
    oldEnamel,
    16,
  )
  cap(
    f,
    x,
    y + h * 0.93,
    z,
    x,
    y + h * 1.053,
    z,
    R * 0.53,
    R * 0.54,
    style % 2 ? 0x3e4036 : hairBrass,
    milkPaint,
    13,
  )
  cap(
    f,
    x,
    y + 0.022,
    z,
    x,
    y + h * 0.671,
    z,
    R * 1.004,
    R * 1.004,
    style % 2 ? 0xaa4836 : 0xe3cb96,
    curtain,
    18,
  )
  if (style % 4 === 0) {
    cap(f, x, y + h, z, x, y + h + 0.037, z, 0.008, 0.008, hairIvory, milkPaint, 9)
    bx(f, x + 0.017, y + h + 0.038, z, 0.061, 0.013, 0.021, hairIvory, milkPaint, true)
  }
  if (style % 3 !== 2)
    face(
      f,
      x,
      y + h * 0.381,
      z + R * 1.017,
      R * 1.421,
      h * 0.225,
      textSign(
        style % 2 ? '发 蜡' : '发 乳',
        style % 2 ? '#9f3923' : '#dbca93',
        style % 2 ? '#e8d29e' : '#5c4129',
        'Swatow Kai',
        'plain',
      ),
    )
}
function foldedTowels(f, x, y, z, n = 3) {
  for (let j = 0; j < n; j++) {
    let g = Fwd(f, x + 0.024 * sin(j * 2), z + 0.011 * cos(j * 2), 0.033 * sin(j))
    pressed(
      g,
      0,
      y + 0.021 + j * 0.046,
      0,
      0.308,
      0.046,
      0.192,
      0.019,
      j % 2 ? 0xe0e0d2 : 0xbdcfc5,
      curtain,
      2,
    )
    for (let u of [-0.117, -0.109])
      bx(g, u, y + 0.026 + j * 0.046, 0.096, 0.0039, 0.023, 0.0022, j % 2 ? 0x9b382a : 0x336e75, curtain)
    bx(g, 0.013, y + 0.023 + j * 0.046, 0.096, 0.201, 0.004, 0.0011, 0x9e896b, curtain)
  }
}
function groomingTray(f, x, y, z) {
  let g = Fwd(f, x, z, -0.12)
  pressed(g, 0, y + 0.013, 0, 0.357, 0.022, 0.196, 0.009, 0x7d847e, metal)
  bx(g, 0.014, y + 0.023, 0.044, 0.189, 0.007, 0.017, 0x3c2821, vinylOld)
  for (let i = 0; i < 28; i++)
    bx(g, -0.083 + 0.0067 * i, y + 0.024, 0.064, 0.0023, 0.0048, 0.036, 0x534334, milkPaint)
  for (let s of [-1, 1]) {
    let ox = -0.079,
      oz = -0.043 + 0.017 * s
    wheelRing(g, ox, y + 0.027, oz, 0.013, 0.003, 0xdeceb2, bicycleChrome, 14, 4)
    cap(g, ox + 0.009, y + 0.027, oz, 0.019, y + 0.032, -0.043, 0.0032, 0.0062, 0xe0d3b7, bicycleChrome, 5)
    cap(
      g,
      0.019,
      y + 0.032,
      -0.043,
      0.122,
      y + 0.037,
      -0.043 - 0.012 * s,
      0.0062,
      0.0018,
      0xb1aca2,
      bicycleChrome,
      6,
    )
  }
  cap(g, 0.022, y + 0.026, -0.044, 0.022, y + 0.039, -0.044, 0.004, 0.004, 0x534630, metal, 7)
}
function blowDryer(f, x, y, z) {
  let g = Fwd(f, x, z, 0.116)
  cap(g, -0.148, y, 0, -0.087, y, 0, 0.037, 0.066, 0xc3b599, milkPaint, 16)
  cap(g, -0.087, y, 0, 0.041, y, 0, 0.066, 0.084, 0xe1d6b7, milkPaint, 18)
  ell(g(0.049, y, 0), 0.048, 0.084, 0.084, 0x803c31, milkPaint, g.a)
  bar(g, -0.142, y, 0, -0.154, y, 0, 0.033, 0x383632, roadRail, 14)
  for (let s of [-1, 1]) bar(g, 0.027, y, 0.082 * s, 0.031, y, 0.085 * s, 0.037, 0xaa4429, bikeLacquer, 13)
  for (let k = -3; k <= 3; k++)
    bar(
      g,
      0.019 + 0.008 * k,
      y - 0.014,
      0.084,
      0.017 + 0.008 * k,
      y + 0.015,
      0.084,
      0.002,
      0x48332a,
      metal,
      5,
    )
  cap(g, 0.036, y - 0.026, 0, 0.072, y - 0.213, 0, 0.031, 0.021, 0xe5d2aa, milkPaint, 12)
  bx(g, 0.041, y - 0.124, 0.022, 0.022, 0.063, 0.014, 0xb53324, milkPaint, true)
  bentRack(
    g,
    [
      [0.068, y - 0.178, 0],
      [0.078, y - 0.289, 0.005],
      [0.147, y - 0.492, 0.006],
      [0.274, y - 0.563, -0.016],
      [0.34, y - 0.294, -0.025],
      [0.284, y - 0.176, -0.058],
    ],
    0.0068,
    0x35362d,
    rubberMat,
    24,
    5,
  )
  bar(g, 0.041, y - 0.076, -0.171, 0.041, y - 0.076, 0.004, 0.013, hairMetal, bicycleChrome, 8)
}

function washing(f, x, z, A) {
  let g = Fwd(f, x, z, A),
    y = 0.974
  lathe(
    g,
    0,
    0.283,
    0,
    [
      [0.188, 0],
      [0.162, 0.011],
      [0.117, 0.087],
      [0.088, 0.41],
      [0.143, 0.499],
      [0.166, 0.571],
    ],
    0xe4ddc1,
    porcelain,
    24,
  )
  let curve = [
    [0.031, -0.074],
    [0.22, -0.074],
    [0.301, -0.021],
    [0.34, 0.068],
    [0.358, 0.169],
    [0.371, 0.191],
    [0.368, 0.196],
    [0.342, 0.199],
    [0.319, 0.174],
    [0.276, 0.063],
    [0.205, 0.001],
    [0.157, -0.018],
    [0.033, -0.046],
  ]
  surface(
    44,
    curve.length - 1,
    (u, v) => {
      let [r, h] = curve[Math.round(v * (curve.length - 1))],
        a = u * tau
      return g(
        r * sin(a),
        y + h - 0.067 * clamp((h - 0.011) / 0.15) * exp(-17 * (1 - cos(a))),
        r * 0.767 * cos(a),
      )
    },
    porcelain,
    0xe3e2d3,
  )
  cap(g, 0, y - 0.062, 0, 0, y - 0.046, 0, 0.034, 0.034, 0x796f59, metal, 14)
  for (let u of [-0.042, 0, 0.045])
    bar(g, u - 0.051, y - 0.041, -0.017, u + 0.043, y - 0.041, -0.017, 0.003, 0xb5b496, metal, 5)
  for (let s of [-1, 1])
    cap(g, 0.169 * s, y, 0.0, 0.169 * s, y + 0.242, -0.237, 0.016, 0.012, hairMetal, bicycleChrome, 8)
  for (let s of [-1, 1]) {
    bar(g, 0.171 * s, y + 0.254, -0.235, 0.171 * s, y + 0.279, -0.235, 0.025, hairMetal, bicycleChrome, 12)
    bar(g, 0.135 * s, y + 0.269, -0.235, 0.206 * s, y + 0.269, -0.235, 0.008, 0xf3d3ac, bicycleChrome, 7)
  }
  bentRack(
    g,
    [
      [0, y + 0.181, -0.267],
      [0, y + 0.348, -0.268],
      [0.002, y + 0.386, -0.181],
      [0.004, y + 0.365, -0.088],
      [0.004, y + 0.327, -0.079],
    ],
    0.015,
    hairMetal,
    bicycleChrome,
    15,
    8,
  )
  bentRack(
    g,
    [
      [0.21, y + 0.176, -0.223],
      [0.295, y + 0.198, -0.157],
      [0.443, y + 0.101, 0.036],
      [0.37, y - 0.213, 0.046],
      [0.352, y - 0.226, -0.149],
      [0.377, y + 0.184, -0.206],
      [0.269, y + 0.283, -0.221],
    ],
    0.01,
    0xb4ab86,
    rubberMat,
    27,
    6,
  )
  cap(g, 0.261, y + 0.248, -0.234, 0.192, y + 0.397, -0.204, 0.017, 0.023, hairIvory, milkPaint, 12)
  cap(g, 0.192, y + 0.397, -0.204, 0.191, y + 0.374, -0.174, 0.038, 0.041, hairIvory, milkPaint, 13)
  bentRack(
    g,
    [
      [-0.091, 0.331, -0.017],
      [-0.111, 0.323, -0.241],
      [-0.102, 0.412, -0.414],
      [-0.102, 0.742, -0.456],
    ],
    0.029,
    0x93907e,
    metal,
    13,
    6,
  )
  contact(g(0, 0.285, 0), 0.816, 0.79, 0, 0.435)
  exclude(g, 0.872, 0.694)
}
function splitAir(f, x, y, z) {
  let g = Fwd(f, x, z)
  pressed(g, 0, y, 0.121, 1.137, 0.327, 0.287, 0.062, 0xddd1ab, milkPaint)
  pressed(g, 0.003, y + 0.038, 0.209, 1.109, 0.229, 0.132, 0.051, 0xd6c8a3, milkPaint)
  bx(g, -0.033, y - 0.093, 0.264, 0.869, 0.084, 0.031, 0x434239, roadRail)
  for (let i = 0; i < 22; i++)
    bx(g, -0.442 + i * 0.039, y - 0.094, 0.281, 0.004, 0.066, 0.031, 0x716e5b, milkPaint)
  for (let j = 0; j < 3; j++)
    bx(g, -0.036, y - 0.067 - 0.025 * j, 0.294, 0.875, 0.004, 0.039, 0xb9af98, milkPaint)
  for (let j = 0; j < 5; j++) {
    bx(g, -0.027, y + 0.051 + 0.014 * j, 0.274, 0.893, 0.006, 0.012, 0x817864, milkPaint)
    bx(g, -0.027, y + 0.054 + 0.014 * j, 0.279, 0.891, 0.004, 0.014, 0xe7dcb9, milkPaint)
  }
  bx(g, 0.46, y - 0.073, 0.265, 0.089, 0.046, 0.012, 0x363927, metal, true)
  for (let j = 0; j < 3; j++)
    ball(
      g,
      0.439 + j * 0.019,
      y - 0.066,
      0.274,
      0.006,
      j === 0 ? 0x7eab4c : 0x685434,
      j === 0 ? lit : milkPaint,
    )
  face(g, 0, y - 0.009, 0.278, 0.13, 0.035, textSign('春　风', '#cabf99', '#685949', 'Swatow Kai', 'plain'))
  bentRack(
    g,
    [
      [0.531, y - 0.072, 0.124],
      [0.59, y - 0.063, 0.12],
      [0.659, y - 0.076, 0.041],
      [0.754, y + 0.093, 0.042],
      [0.897, y + 0.258, 0.042],
    ],
    0.025,
    0xc1ac83,
    milkPaint,
    16,
    7,
  )
  bentRack(
    g,
    [
      [-0.532, y - 0.104, 0.136],
      [-0.597, y - 0.16, 0.083],
      [-0.691, y - 0.286, 0.088],
      [-0.758, y - 0.147, 0.041],
      [-0.824, y - 0.037, 0.044],
    ],
    0.007,
    0x605438,
    rubberMat,
    15,
    5,
  )
  bx(g, -0.831, y - 0.025, 0.022, 0.117, 0.087, 0.043, 0xe4d7b3, milkPaint, true)
}
function wallClock(f, x, y, z) {
  let g = Fwd(f, x, z)
  cap(g, 0, y, 0, 0, y, 0.069, 0.209, 0.215, 0x652a24, oldEnamel, 30)
  cap(g, 0, y, 0.069, 0, y, 0.074, 0.192, 0.192, 0xefe7cd, porcelain, 38)
  circularStrip(g, 0, y, 0.079, 0.185, 0.185, 0.006, 0xb9a46d, metal, 36, 5)
  for (let k = 0; k < 60; k++) {
    let a = (k * tau) / 60,
      r = k % 5 ? 0.161 : 0.145
    bar(
      g,
      r * sin(a),
      y + r * cos(a),
      0.076,
      0.169 * sin(a),
      y + 0.169 * cos(a),
      0.076,
      k % 5 ? 0.0013 : 0.0036,
      0x4d3724,
      metal,
      4,
    )
  }
  for (let [a, d, C, R] of [
    [5.03, 0.114, 0x332a21, 0.006],
    [3.82, 0.154, 0x352e24, 0.004],
  ]) {
    bar(g, 0, y, 0.082, d * sin(a), y + d * cos(a), 0.082, R, C, metal, 6)
  }
  let stop = mechanize(g(0, y, 0), g(0, y, 1).sub(g(0, y, 0)), -tau / 60)
  bar(g, 0, y - 0.026, 0.087, 0, y + 0.157, 0.087, 0.0024, 0x9e2718, oldEnamel, 4)
  stop()
  ball(g, 0, y, 0.09, 0.014, hairBrass, metal)
}
function barberStation(f, x, j) {
  let g = Fwd(f, x, salonBack),
    W = 1.482,
    h = 1.849
  bx(g, 0, h, -0.049, W, 1.473, 0.072, 0x493522, wood)
  face(g, 0, h, 0, W - 0.086, 1.385, silverWall)
  for (let s of [-1, 1]) {
    bx(g, s * (W * 0.5 - 0.026), h, 0.007, 0.061, 1.483, 0.072, 0x613b22, wood)
    bx(g, s * (W * 0.5 - 0.058), h, 0.022, 0.009, 1.384, 0.016, 0xb18f5d, metal)
    bx(g, 0, h + s * 0.714, 0.017, W, 0.059, 0.129, 0x63391d, wood)
    bx(g, 0, h + s * 0.68, 0.026, W, 0.007, 0.066, hairBrass, metal)
  }
  tube(g, 0.003, 2.651, 0.133, 1.253, 0, 4.837)
  pressed(g, 0, 1.073, 0.126, W + 0.074, 0.059, 0.436, 0.026, 0xe7daba, stone)
  bx(g, 0, 0.934, 0.083, W + 0.037, 0.225, 0.332, hairMint, milkPaint)
  for (let u of [-0.443, 0.034, 0.494]) {
    bx(g, u, 0.946, 0.258, 0.434, 0.142, 0.031, j ? 0x70a697 : 0x64998d, oldEnamel)
    bentRack(
      g,
      [
        [u - 0.066, 0.948, 0.272],
        [u - 0.059, 0.942, 0.308],
        [u + 0.059, 0.942, 0.308],
        [u + 0.066, 0.948, 0.272],
      ],
      0.009,
      hairMetal,
      bicycleChrome,
      9,
      6,
    )
  }
  for (let d of [-1, 1]) bx(g, d * 0.698, 0.574, 0.083, 0.065, 0.609, 0.296, 0x715338, wood)
  let y = 1.104
  if (j) {
    foldedTowels(g, 0.46, y, 0.158, 3)
    groomingTray(g, -0.21, y, 0.228)
    for (let i = 0; i < 4; i++) balmBottle(g, -0.618 + 0.117 * i, y, 0.096 + (i % 2) * 0.026, i + 2)
    blowDryer(g, 0.777, 1.601, 0.243)
  } else {
    groomingTray(g, 0.118, y, 0.216)
    for (let i = 0; i < 7; i++) {
      let k = i < 4 ? i : 7 - i
      balmBottle(
        g,
        (i < 4 ? 0.236 : -0.211) + (i < 4 ? 0.113 : -0.134) * k,
        y,
        0.082 + (i % 3) * 0.046,
        i,
        i === 2 ? 0.69 : 0.89,
      )
    }
    enamel(g, -0.23, y, 0.197, 0.061, 0.112, 0xe4c88c)
    for (let i = 0; i < 4; i++)
      bar(
        g,
        -0.214 - i * 0.011,
        y + 0.029,
        0.196,
        -0.207 - i * 0.017,
        y + 0.18 + 0.043 * sin(i * 4),
        0.192,
        0.006,
        0x3b3028,
        wood,
        5,
      )
  }
  exclude(g, W + 0.078, 0.433, 0.002, 0.135)
}
function waitingBench(f, x, z, dir) {
  let g = Fwd(f, x, z, dir)
  for (let v of [-1, 1]) {
    for (let u of [-1, 1])
      bar(g, u * 0.647, 0.283, v * 0.144, u * 0.621, 0.693, v * 0.136, 0.022, 0x725338, wood, 7)
    bx(g, v * 0.631, 0.822, -0.182, 0.044, 0.649, 0.041, 0x6c4730, wood)
  }
  for (let j = 0; j < 6; j++) bx(g, 0, 0.701, -0.186 + 0.071 * j, 1.484, 0.049, 0.064, 0x8c6438, wood, true)
  for (let j = 0; j < 3; j++) bx(g, 0, 0.88 + 0.114 * j, -0.177, 1.453, 0.098, 0.041, 0x795132, wood, true)
  let a = Fwd(g, 0.381, 0.048, 0.14)
  for (let k = 0; k < 3; k++)
    bx(a, 0, 0.732 + k * 0.016, -0.046, 0.351, 0.014, 0.241, k === 2 ? 0xc3b393 : 0x927b53, curtain)
  for (let j = -5; j <= 4; j++)
    for (let k = 0; k < 3; k++)
      bx(a, (k - 1) * 0.111, 0.773, -0.023 + 0.013 * j, 0.091, 0.0011, 0.0037, 0x86745b, curtain)
  exclude(g, 1.484, 0.45)
}
const diamondPave = getMaterial('barber-tile')
function salon(f, w) {
  let last = [phase, section],
    q = w * 0.5 - 0.171,
    S = salonBack
  bankID(401, 'hairdressing')
  bx(f, 0, 0.12, -3.146, w, 0.317, 4.986, 0xcebe9c, stone)
  floorMesh(f, 0, -3.216, w - 0.282, 5.014, 0.282, diamondPave, 0xf2e6bf, 1.271)
  bx(f, 0, 3.859, -3.16, w, 0.587, 5.616, 0xcdcabe, grain)
  bx(f, 0, 1.951, S - 0.21, w, 3.725, 0.215, 0xe9dfbf, agedWall)
  exclude(f, w, 0.227, 0, S - 0.215)
  bx(f, 0, 0.872, S - 0.086, w - 0.31, 1.189, 0.055, 0x86b3a1, saltglaze)
  for (let j of [-1, 1]) {
    bx(f, j * q, 1.967, -3.18, 0.246, 3.618, 4.778, 0xe8dfc6, agedWall)
    bx(f, j * (q - 0.138), 0.954, -3.216, 0.059, 1.325, 4.686, 0x8cb5a3, saltglaze)
    bx(f, j * (q - 0.17), 1.61, -3.219, 0.041, 0.059, 4.716, 0x474a38, oldEnamel)
    bx(f, j * (q - 0.167), 0.323, -3.171, 0.069, 0.103, 4.665, 0x503829, stone)
    exclude(f, 0.302, 4.862, q * j, -3.198)
    bx(f, j * (q - 0.201), 1.856, -0.787, 0.208, 3.27, 0.283, 0x423627, wood)
    bx(f, j * (q - 0.347), 1.824, -0.772, 0.077, 3.134, 0.294, 0xa49a7e, metal)
    let u = j * (q * 0.5 + 0.524),
      W = q - 1.317
    bx(f, u, 0.613, -0.83, W, 0.672, 0.132, 0x4e7464, milkPaint)
    for (let a of [-1, 1]) bx(f, u + a * (W / 2 - 0.022), 1.887, -0.778, 0.044, 3.191, 0.103, 0xaeaaa1, metal)
    for (let Y of [0.323, 0.945, 2.406, 2.959]) bx(f, u, Y, -0.772, W, 0.053, 0.11, hairMetal, metal)
    bx(f, u, 2.127, -0.763, 0.067, 1.859, 0.078, hairMetal, metal)
    bx(f, u, 1.571, -0.762, W, 0.044, 0.074, hairMetal, metal)
    exclude(f, W, 0.181, u, -0.847)
    board(
      f,
      u,
      0.609,
      -0.74,
      W - 0.142,
      0.382,
      j < 0 ? '剪发　洗发' : '电发　染发',
      '#d8d0a2',
      '#8f3024',
      'Swatow Hei',
      'plain',
    )
    let wall = Fwd(f, j * (q - 0.195), -2.268, -j * PI * 0.5)
    if (j < 0) {
      splitAir(wall, 0.22, 2.907, 0.024)
      notice(
        wall,
        0.256,
        1.965,
        0.089,
        0.867,
        0.628,
        '服 务 项 目',
        '理发　修面　洗头\n吹风　烫发　染发',
        false,
      )
      waitingBench(f, -1.974, -1.966, PI / 2)
      washing(f, -1.948, -3.879, PI / 2)
      // A short towel rail and shampoo shelf at the basin.
      bx(wall, 1.629, 1.614, 0.157, 0.796, 0.036, 0.258, 0xc8bda0, stone)
      for (let i = 0; i < 4; i++)
        balmBottle(wall, 1.45 + 0.131 * i, 1.633, 0.121 + 0.022 * (i % 2), i + 3, 0.84)
    } else {
      fans(wall, -0.512, 2.491, 0.071, 0.28, 2)
      notice(wall, 0.575, 1.771, 0.046, 0.587, 0.911, '二〇〇〇年', '六 月\n十 五', true)
      let a = Fwd(f, 1.991, -1.363, -PI * 0.5)
      bx(a, 0, 0.702, 0, 1.015, 0.83, 0.562, 0x916145, wood)
      bx(a, 0, 1.14, 0, 1.071, 0.051, 0.618, 0xb28650, wood)
      foldedTowels(a, 0.261, 1.169, 0.048, 5)
      enamel(a, -0.196, 1.166, 0.012, 0.095, 0.163, 0xb0b6a7)
      balmBottle(a, -0.354, 1.166, 0.073, 2)
      exclude(a, 1.113, 0.622)
      // Conduit with clamped bends and discoloured outlets.
      bentRack(
        wall,
        [
          [-2.762, 0.58, 0.057],
          [-2.723, 1.364, 0.051],
          [-2.668, 1.461, 0.04],
          [-2.018, 1.472, 0.041],
          [-1.939, 1.587, 0.056],
          [-1.953, 3.413, 0.033],
        ],
        0.0131,
        0xc9baa1,
        milkPaint,
        19,
        7,
      )
      bx(wall, -2.071, 1.471, 0.049, 0.161, 0.096, 0.063, hairIvory, milkPaint, true)
      for (let v of [-0.036, 0.036])
        for (let u of [-0.015, 0.015])
          bx(wall, -2.071 + u + v, 1.471, 0.082, 0.007, 0.012, 0.007, 0x41382d, roadRail)
    }
  }
  // Two workstations; the mirrors are rendered by a second reflected camera.
  barberStation(f, -1.019, 0)
  barberStation(f, 0.952, 1)
  barberSeat(f, -0.894, -3.961, PI * 0.058, 0x773425, true)
  barberSeat(f, 1.013, -3.658, -PI * 0.126, 0x293c3a, false)
  wallClock(f, -0.035, 2.239, S + 0.01)
  fans(f, 1.978, 2.337, S + 0.03, 0.259, 0)
  bx(f, -1.978, 1.829, S - 0.046, 0.52, 2.085, 0.127, 0x574127, wood)
  for (let j = 0; j < 5; j++) {
    let y = 0.898 + j * 0.369
    bx(f, -1.976, y, S + 0.105, 0.477, 0.031, 0.257, 0x95775a, wood)
    if (j % 2 === 0) foldedTowels(f, -1.983, y + 0.018, S + 0.111, 4)
    else for (let k = 0; k < 3; k++) balmBottle(f, -2.129 + k * 0.121, y + 0.018, S + 0.105, j + k, 0.96)
  }
  tube(f, -0.279, 3.135, -2.014, 1.295, 0, 4.317)
  tube(f, -0.139, 3.247, -4.063, 1.389, 0, 3.133)
  bx(f, 0, 3.27, -0.838, w - 0.333, 0.517, 0.189, 0xaf9a70, wood)
  board(
    f,
    0,
    3.214,
    -0.736,
    w - 0.646,
    0.419,
    '男女理发　洗剪吹　电发',
    '#356355',
    '#e7d9ac',
    'Swatow Hei',
    'plain',
  )
  board(f, 0, 4.011, 3.491, w - 0.252, 0.824, '金凤理发店', '#824032', '#efcf93', 'Swatow Kai', 'shop')
  stripedLamp(f, 2.297, 2.801, 2.126)
  // A raised terrazzo threshold with a worn bronze strip.
  bx(f, 0, 0.211, -0.603, 2.079, 0.139, 0.441, 0x87725a, stone)
  bx(f, 0, 0.276, -0.411, 2.004, 0.015, 0.045, 0x856d4c, metal)
  for (let j of [-1, 1]) bx(f, j * (q - 0.783), 0.206, -0.639, 1.503, 0.121, 0.217, 0x84745f, stone)
  bankID(...last)
}

export { cushion, diamondPave, hairMetal, pressed, roundPerimeter, salon, silverWall, vinylOld, wallClock }
