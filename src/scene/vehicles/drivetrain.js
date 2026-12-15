import {
  Fwd,
  PI,
  abs,
  bar,
  bx,
  cos,
  ell,
  face,
  getMaterial,
  metal,
  mix,
  pow,
  rod,
  sin,
  solid,
  surface,
  tau,
} from '../core/geometry.js'
import { curtain, roadRail, rubberMat, textSign } from '../core/signs.js'
import { glazePot } from '../architecture/window-dressing.js'
import { carcoat, lensRed, nickel, upholstery } from '../../materials/vehicles.js'

// Painted pressings, an inset radiator, ribbed lens covers and ageing black bumper rubber.
const lensCover = getMaterial('prism'),
  oldPlate = getMaterial('brightwork')
function carPress(g, X, Y, Z, w, h, d, r, style, col, m, lip = 0) {
  let len = w * 0.5 - r,
    hei = h * 0.5 - r
  function outline(u) {
    let a = u * tau,
      xx = Math.sign(cos(a)),
      yy = Math.sign(sin(a))
    return [len * xx + r * cos(a), hei * yy + r * sin(a)]
  }
  // Sample the straight segments and the round corners separately; join the depth with a rolled edge.
  let edges = []
  for (let j = 0; j < 4; j++) {
    let a = (j * PI) / 2,
      b = ((j + 1) * PI) / 2,
      U = Math.sign(cos(a + 0.54)),
      V = Math.sign(sin(a + 0.54))
    for (let k = 0; k <= 6; k++)
      edges.push([len * U + r * cos(mix(a, b, k / 6)), hei * V + r * sin(mix(a, b, k / 6))])
    for (let k = 1; k <= (j % 2 ? 5 : 17); k++) {
      let t = k / (j % 2 ? 6 : 18)
      let u = mix(U, Math.sign(cos(b + 0.54)), t),
        v = mix(V, Math.sign(sin(b + 0.54)), t)
      edges.push([len * u + r * cos(b), hei * v + r * sin(b)])
    }
  }
  let profile = [
    [1, 1, -d],
    [1, 1, -r * 0.14],
    [1 - (0.482 * r) / w, 1 - (0.382 * r) / h, r * 0.36],
    [1 - r / w, 1 - r / h, r * 0.5],
    [1 - r / w, 1 - r / h, r * 0.5],
    [0.677, 0.666, r * 0.61],
    [0.318, 0.318, r * 0.619],
    [0, 0, r * 0.62],
  ]
  function dot(u, v) {
    let [x, y] = edges[Math.round(u * edges.length) % edges.length]
    let [sx, sy, z] = profile[Math.round(v * (profile.length - 1))]
    let q = x * sx + X,
      p = y * sy + Y
    let offset = lip * pow(abs(q) / 0.827, 5)
    return g(q, p, Z + z - offset)
  }
  surface(edges.length, profile.length - 1, dot, m, col, true, (u, v) => {
    let a = dot(u, v),
      b = g.local(a.x, a.z)
    return [(b[0] - X) / w + 0.5, (a.y - Y) / h + 0.5]
  })
}
function fasciaCar(g, v, k, H, y0, W, body, frontZ) {
  const bright = 0xb2ab97,
    dark = 0x242525
  let lampY = H - (v ? 0.185 : 0.137),
    L = frontZ,
    u0 = W - 0.286,
    lip = 0.145
  const press = (x, y, z, w, h, d, r, c, m, b = 0) => carPress(g, x, y, z, w, h, d, r, 0, c, m, b)
  const curved = (x, y, z) => g(x, y, z - lip * pow(abs(x) / 0.827, 5))
  let w = W * 1.957,
    hgr = k > 0 ? 0.168 : 0.149
  press(0, (H + y0) / 2, -0.002, w, H - y0, 0.192, 0.044, body, carcoat, 0.126)
  press(0, lampY, 0.022, w - 0.014, hgr + 0.057, 0.096, 0.034, 0x222420, rubberMat, 0.146)
  press(0, lampY, 0.037, 0.741, hgr + 0.012, 0.052, 0.019, 0x191e1f, rubberMat, 0.072)
  if (k > 0) {
    for (let j = 0; j < 6; j++) {
      let y = lampY - 0.068 + j * 0.027
      bx(g, 0, y, 0.051, 0.754, 0.011, 0.013, 0x4e504c, metal)
      bx(g, 0, y + 0.004, 0.058, 0.756, 0.002, 0.012, 0x999a88, nickel)
    }
    for (let x of [-0.123, 0.123]) bx(g, x, lampY, 0.05, 0.009, 0.164, 0.018, 0x3a3834, metal)
    ell(g(0, lampY, 0.063), 0.038, 0.027, 0.014, 0x9fa099, nickel, g.a)
    ell(g(0, lampY, 0.077), 0.031, 0.02, 0.007, 0x2a3430, carcoat, g.a)
    for (let s of [-1, 1])
      bar(g, 0.021 * s, lampY + 0.014, 0.083, 0, lampY - 0.013, 0.083, 0.0033, bright, nickel, 5)
  } else {
    face(
      g,
      0,
      lampY,
      0.056,
      0.318,
      0.071,
      textSign(v ? '松 花 江' : '夏　利', '#292d2b', '#ccc6b1', 'Swatow Hei', 'plain'),
    )
    bar(g, -0.097, lampY + 0.063, 0.038, 0.097, lampY + 0.063, 0.038, 0.009, 0xb5aa8f, nickel)
    for (let x of [-0.236, 0.236]) bx(g, x, lampY - 0.011, 0.059, 0.087, 0.065, 0.017, 0x81624e, metal)
    if (v) {
      bx(g, 0, 1.13, 0.006, 0.039, 1.052, 0.052, body, carcoat)
      for (let X of [-0.591, 0.593]) bar(g, X, 0.679, 0.023, X, 1.642, 0.023, 0.014, 0x383834, metal)
    } else {
      face(
        g,
        0.537,
        H - 0.021,
        0.019,
        0.231,
        0.037,
        textSign('TJ 7100', '#35564b', '#d3c9b7', 'Swatow Hei', 'plain'),
      )
    }
  }
  let redTail = k < 0
  for (let s of [-1, 1]) {
    let x = s * (W - 0.291),
      wid = v ? 0.284 : 0.322
    let tint = k > 0 ? 0xd9decc : 0x9b2212
    press(x, lampY, 0.048, wid + 0.012, hgr + 0.018, 0.052, 0.018, 0x878272, oldPlate, lip)
    press(x - s * 0.022, lampY, 0.057, wid - 0.051, hgr - 0.008, 0.023, 0.014, tint, lensCover, lip)
    press(x + s * (wid * 0.5 - 0.02), lampY, 0.062, 0.069, hgr - 0.006, 0.04, 0.012, 0xdb6917, lensCover, lip)
    if (k < 0)
      press(x - s * 0.102, lampY - 0.039, 0.065, 0.057, 0.046, 0.025, 0.006, 0xf6c8a5, lensCover, lip)
    let y = H + 0.011
    let q = (j) => curved(0.365 * s + 0.354 * s * j, y - 0.035 * j * j, 0.011)
    for (let j = 0; j < 9; j++) rod(q(j / 9), q((j + 1) / 9), 0.007, 0x131712, roadRail, 1, 6)
  }
  let bump = y0 + (v ? 0.088 : 0.102)
  press(0, bump, 0.1, W * 2.013, v ? 0.19 : 0.192, 0.285, 0.06, 0x373b3a, rubberMat, 0.181)
  press(0, bump + 0.036, 0.127, W * 1.952, 0.024, 0.018, 0.007, 0x797d75, oldPlate, 0.181)
  press(0, bump - 0.034, 0.138, 0.476, 0.159, 0.059, 0.014, 0x313635, metal, 0.01)
  face(
    g,
    0,
    bump - 0.032,
    0.15,
    0.425,
    0.133,
    textSign(v ? '粤D·61397' : '粤D·24193', '#17366b', '#dfdfd3', 'Swatow Hei', 'plain'),
  )
  for (let a of [-1, 1]) {
    let u = (W - 0.288) * a
    press(u, bump - 0.031, 0.129, 0.199, 0.084, 0.018, 0.016, k > 0 ? 0x272421 : 0x661c12, solid, 0.163)
    press(u, bump - 0.027, 0.136, 0.157, 0.057, 0.016, 0.012, k > 0 ? 0xaa9b69 : 0x7f2513, lensCover, 0.165)
    let q = Fwd(g, a * 0.814, -0.091, a * 1.571)
    if (!v) bx(q, 0, bump - 0.008, -0.001, 0.321, 0.146, 0.031, 0x343837, rubberMat, true)
    for (let z of [-1, 1])
      bar(
        g,
        a * 0.164,
        bump - 0.032 + z * 0.049,
        0.148,
        a * 0.164,
        bump - 0.032 + z * 0.049,
        0.157,
        0.0075,
        0x9b9c8c,
        metal,
        8,
      )
  }
  // Black foam strip and narrow gap between the fascia and the pressed bonnet.
  let segments = 32,
    extent = W - 0.062
  let seam = (u) => curved((u - 0.5) * 2 * extent, H - 0.02 + 0.048 * sin(u * PI), 0.008)
  for (let j = 0; j < segments; j++)
    rod(seam(j / segments), seam((j + 1) / segments), 0.006, 0x19211e, rubberMat, 1, 5)
}
function dashboard(f, v, W, lo, hi, A, B, a, b, seatZ, dash) {
  // Fitted upholstery, seat covers, grab straps, vents and an old radio.
  for (let zz of seatZ)
    for (let s of [-1, 1]) {
      let u = s * 0.343,
        seat = Fwd(f, u, zz)
      let D = v ? 0.492 : 0.418,
        back = lo - 0.188
      let color = v ? 0x776c5c : 0x968066,
        cover = v ? 0x83806f : 0xdccca9
      bx(seat, 0, back, 0.196, 0.512, 0.129, D, color, upholstery, true)
      bx(seat, 0, back + 0.02, 0.172, 0.442, 0.112, D + 0.04, cover, upholstery, true)
      bx(seat, 0, lo - 0.018, 0, 0.511, 0.465, 0.156, color, upholstery, true)
      bx(seat, 0, lo + 0.117, 0.014, 0.477, 0.208, 0.158, cover, upholstery, true)
      for (let t of [-1, 1])
        bar(seat, t * 0.082, lo + 0.207, -0.01, t * 0.079, lo + 0.274, -0.018, 0.009, 0xb7b5a4, metal)
      bx(seat, 0, lo + 0.302, -0.026, 0.285, 0.142, 0.124, cover, upholstery, true)
      for (let j = -3; j <= 3; j++)
        bx(seat, j * 0.051, lo + 0.023, 0.094, 0.007, 0.278, 0.005, 0x756454, curtain)
      for (let t of [-1, 1])
        bar(seat, t * 0.231, lo + 0.079, 0.077, t * 0.227, lo + 0.211, 0.074, 0.008, 0x918877, upholstery, 6)
    }
  bx(f, 0, lo - 0.137, dash - 0.026, W * 1.69, 0.158, 0.274, 0x6e6153, rubberMat, true)
  for (let j of [-1, 1]) {
    let x = (W - 0.106) * j
    bx(f, x, lo - 0.104, (a + b) * 0.5, 0.081, 0.431, b - a, 0x615748, upholstery)
    for (let i = 0; i < 2; i++)
      bx(
        f,
        x - j * 0.045,
        lo - 0.15,
        a + ((i + 0.5) * (b - a)) / 2,
        0.056,
        0.081,
        0.441,
        0x3f3b32,
        upholstery,
        true,
      )
  }
  bx(f, -0.022, lo - 0.092, dash - 0.189, 0.276, 0.161, 0.044, 0x231f17, rubberMat, true)
  for (let j = 0; j < 5; j++)
    bx(f, -0.022, lo - 0.046 - 0.011 * j, dash - 0.216, 0.222, 0.004, 0.019, 0x8f8572, metal)
  for (let s of [-1, 1])
    bar(
      f,
      -0.024 + s * 0.094,
      lo - 0.135,
      dash - 0.217,
      -0.024 + s * 0.094,
      lo - 0.135,
      dash - 0.241,
      0.021,
      0x544936,
    )
  // Rear-view mirror tassel, road certificate and side marks.
  bar(f, 0.01, hi - 0.155, B + 0.068, 0.017, hi - 0.219, B + 0.064, 0.0029, 0x922221, curtain, 4)
  for (let y of [hi - 0.221, hi - 0.255]) ell(f(0.017, y, B + 0.064), 0.016, 0.016, 0.011, 0xaa3727, glazePot)
  for (let i = -3; i <= 3; i++)
    bar(
      f,
      0.016,
      hi - 0.258,
      B + 0.064,
      0.014 + i * 0.0051,
      hi - 0.343 + 0.003 * cos(i * 2),
      B + 0.058 + 0.003 * i,
      0.0028,
      0x8e2d20,
      curtain,
      4,
    )
  bx(f, -0.435, lo + 0.032, dash, 0.168, 0.009, 0.121, 0xdfd6a8, curtain)
  for (let s of [-1, 1]) {
    let q = Fwd(f, (W + 0.005) * s, v ? 1.417 : b + 0.248, s * 1.571)
    bx(q, 0, lo - 0.11, -0.009, 0.103, 0.052, 0.021, 0x44362b, rubberMat, true)
    bx(q, 0, lo - 0.106, 0.004, 0.091, 0.039, 0.021, 0xde7e0f, lensRed, true)
  }
}

export { carPress, dashboard, fasciaCar, lensCover, oldPlate }
