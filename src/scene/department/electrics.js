import { Fwd, PI, bar, bx, cap, cos, ell, face, mechanize, metal, sin } from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { textSign, roadRail, rubberMat } from '../core/signs.js'
import { splineTube, bicycleChrome, circularStrip } from '../core/lettering.js'
import { milkPaint, fanWheel, steelCage } from '../props/appliances.js'
import { bakelite, satin, cardboard, apricot, hansom, inset, prism } from '../../materials/department.js'
import { pressed } from '../core/rounded.js'

// Table radios, a twin cassette set and waist-height piano-key fans.
// Parts here can be re-used throughout the street, as with the fan rotor.
const bronze = 0xb49254,
  beige = 0xd6c4a0,
  slate = 0x394b47,
  black = 0x221d1a
function knob(f, x, y, z, r, tint) {
  cap(f, x, y, z, x, y, z + 0.011, r * 1.135, r * 1.063, 0x1d1f1c, rubberMat, 20)
  cap(f, x, y, z + 0.011, x, y, z + 0.026, r, r * 0.946, tint, satin, 22)
  cap(f, x, y, z + 0.026, x, y, z + 0.029, r * 0.875, r * 0.846, 0xcac0a6, hansom, 18)
  for (let j = 0; j < 9; j++) {
    let a = 0.75 * PI * (j / 4 - 1),
      X = x + sin(a) * r * 1.248,
      Y = y + cos(a) * r * 1.248
    bar(f, X, Y, z + 0.004, X + sin(a) * 0.0031, Y + cos(a) * 0.0031, z + 0.004, 0.00053, tint, satin, 4)
  }
  bar(f, x, y, z + 0.031, x + 0.27 * r, y + 0.776 * r, z + 0.031, 0.001, slate, rubberMat, 5)
}
function aerial(f, x, y, z, side) {
  for (let k = 0; k < 3; k++)
    cap(
      f,
      x + side * k * 0.084,
      y + k * 0.144,
      z,
      x + side * (k + 1) * 0.084,
      y + (k + 1) * 0.144,
      z,
      0.0036 - 0.00076 * k,
      0.0032 - 0.00076 * k,
      0xd8d9ba,
      bicycleChrome,
      7,
    )
  ell(f(x + side * 0.252, y + 0.432, z), 0.005, 0.007, 0.005, 0x4c4c3f, metal)
}
function tuning(f, x, y, z, w, lit) {
  bx(f, x, y, z, w, 0.043, 0.011, 0x3f4139, bakelite)
  bx(f, x, y, z + 0.008, w - 0.012, 0.034, 0.005, 0xaf8753, lit ? apricot : prism)
  for (let k = 0; k <= 35; k++) {
    let h = k % 5 ? 0.009 : 0.019
    bx(
      f,
      x + (k / 35 - 0.5) * (w - 0.023),
      y + 0.011 - h / 2,
      z + 0.012,
      0.0016,
      h,
      0.001,
      0x3a2a1c,
      bakelite,
    )
  }
  let m = lit ? mechanize(f(x, y, z), f(1, 0, 0).sub(f(0, 0, 0)), 0.47 * w, 24) : () => {}
  bx(f, x - 0.21 * w, y, z + 0.014, 0.0027, 0.036, 0.002, 0xb7201a, bakelite)
  m()
}
export function valveRadio(f, x, y, z, a = 0, on = false, tint = 0x7a422a) {
  const g = Fwd(f, x, z, a)
  for (let s of [-1, 1]) bx(g, s * 0.194, y + 0.013, 0, 0.049, 0.026, 0.148, 0x30231e, rubberMat)
  pressed(g, 0, y + 0.166, 0, 0.519, 0.298, 0.202, 0.019, tint, wood, 2)
  bx(g, 0, y + 0.166, 0.101, 0.486, 0.262, 0.008, 0x3e281d, bakelite)
  bx(g, 0, y + 0.16, 0.106, 0.471, 0.239, 0.009, 0xa67944, hansom)
  bx(g, -0.078, y + 0.183, 0.113, 0.287, 0.163, 0.012, 0x291f18, bakelite)
  for (let i = 0; i < 24; i++) {
    let xx = -0.214 + (0.273 * i) / 23
    bx(g, xx, y + 0.183, 0.122, 0.0042, 0.157, 0.006, 0xd8b67b, cardboard)
  }
  for (let k = 0; k < 5; k++) bx(g, -0.078, y + 0.118 + 0.032 * k, 0.127, 0.294, 0.007, 0.009, 0x996038, wood)
  tuning(g, -0.078, y + 0.071, 0.114, 0.292, on)
  for (let j of [-1, 1]) knob(g, 0.154, y + 0.165 + j * 0.062, 0.115, 0.036, beige)
  for (let k = -1; k <= 1; k++)
    bx(g, 0.094 + 0.055 * k, y + 0.054, 0.117, 0.042, 0.013, 0.021, k === 1 ? 0x87311e : 0xe0d0a1, bakelite)
  for (let x of [-0.226, 0.227])
    for (let j of [y + 0.035, y + 0.269]) ell(g(x, j, 0.116), 0.003, 0.003, 0.0025, bronze, hansom)
  if (!on) return
  // Fabric-covered twisted flex, loosely pooled behind the radio.
  splineTube(
    [
      g(-0.147, y + 0.082, -0.091),
      g(-0.163, y + 0.009, -0.134),
      g(-0.231, y + 0.004, -0.135),
      g(-0.321, y + 0.003, -0.09),
      g(-0.338, y + 0.016, -0.016),
      g(-0.42, y + 0.005, -0.013),
    ],
    0.0043,
    0x4a342a,
    roadRail,
    27,
    5,
  )
}
function cassette(f, x, y, z, n) {
  const g = Fwd(f, x, z)
  bx(g, 0, y, 0, 0.142, 0.093, 0.014, 0x282827, bakelite)
  bx(g, 0, y, 0.009, 0.127, 0.073, 0.005, 0x91856a, bakelite)
  bx(g, 0, y + 0.002, 0.013, 0.113, 0.046, 0.004, 0x282822, rubberMat)
  for (let s of [-1, 1]) {
    cap(g, s * 0.031, y + 0.003, 0.014, s * 0.031, y + 0.003, 0.019, 0.0184, 0.0184, 0x49413c, bakelite, 17)
    cap(g, s * 0.031, y + 0.003, 0.019, s * 0.031, y + 0.003, 0.021, 0.0098, 0.0098, beige, milkPaint, 13)
    cap(g, s * 0.031, y + 0.003, 0.021, s * 0.031, y + 0.003, 0.022, 0.0051, 0.0051, black, rubberMat, 9)
  }
  for (let k = 0; k < 3; k++)
    bx(g, 0, y - 0.029 - k * 0.003, 0.014, 0.108, 0.002, 0.002, [0xc3351a, 0xf29122, 0x295861][k], milkPaint)
  for (let k = -2; k < 3; k++)
    bx(g, k * 0.025, y - 0.061, 0.008, 0.019, 0.015, 0.024, k === 2 && n ? 0x932418 : beige, satin)
}
export function stereo(f, x, y, z, angle = 0, top = false, col = 0x292f2e) {
  const g = Fwd(f, x, z, angle)
  bx(g, 0, y + 0.14, 0, 0.724, 0.262, 0.186, col, bakelite, true)
  bx(g, 0, y + 0.14, 0.093, 0.713, 0.244, 0.018, 0x403930, bakelite)
  for (let s of [-1, 1]) {
    bx(g, s * 0.258, y + 0.013, 0, 0.077, 0.027, 0.146, 0x332c23, rubberMat)
    bx(g, s * 0.183, y + 0.318, -0.044, 0.016, 0.112, 0.028, col, bakelite)
    bar(g, s * 0.183, y + 0.272, -0.032, s * 0.183, y + 0.285, -0.071, 0.019, 0xb9bca8, satin, 10)
    let X = s * 0.257
    cap(g, X, y + 0.129, 0.099, X, y + 0.129, 0.112, 0.092, 0.096, 0x181e21, rubberMat, 27)
    cap(g, X, y + 0.129, 0.112, X, y + 0.129, 0.119, 0.082, 0.061, 0x373a33, bakelite, 26)
    circularStrip(g, X, y + 0.129, 0.126, 0.09, 0.09, 0.005, 0x918f78, inset, 27, 4)
    cap(g, X, y + 0.129, 0.119, X, y + 0.129, 0.127, 0.036, 0.025, 0x262927, bakelite, 17)
    for (let k = -8; k <= 8; k++) {
      let dx = Math.sqrt(0.087 * 0.087 - (0.00991 * k) ** 2)
      bx(g, X, y + 0.129 + 0.00991 * k, 0.131, 2 * dx, 0.0034, 0.004, 0x504d42, roadRail)
    }
    for (let k = 0; k < 3; k++)
      bx(
        g,
        X + k * 0.006,
        y + 0.235,
        0.108,
        0.106,
        0.0033,
        0.005,
        [0xb83a22, 0xbd9551, 0xdfd8b5][k],
        milkPaint,
      )
    cassette(g, s * 0.077, y + 0.119, 0.112, s > 0)
  }
  tuning(g, 0, y + 0.225, 0.109, 0.311, false)
  bx(g, 0, y + 0.37, -0.045, 0.375, 0.021, 0.032, col, bakelite, true)
  for (let k = -3; k < 4; k++)
    bx(g, 0.026 * k, y + 0.269, 0.058, 0.019, 0.021, 0.038, k === -3 ? 0xb63627 : 0xd3cead, satin)
  for (let k of [0, 1, 2])
    cap(
      g,
      0.254 + k * 0.032,
      y + 0.269,
      0.049,
      0.254 + 0.032 * k,
      y + 0.289,
      0.049,
      0.013,
      0.013,
      beige,
      satin,
      9,
    )
  if (top) aerial(g, -0.307, y + 0.273, -0.041, -1)
}
export function deskFan(f, x, y, z, a = 0, tall = false, moving = false, tint = 0x91b59a) {
  const g = Fwd(f, x, z, a),
    r = tall ? 0.218 : 0.172,
    y0 = y + (tall ? 1.193 : 0.379)
  const dark = tall ? 0x213d3b : 0x1b4945
  if (tall) {
    cap(g, 0, y, 0, 0, y + 0.034, 0, 0.217, 0.216, tint, milkPaint, 32)
    cap(g, 0, y + 0.034, 0, 0, y + 0.108, 0, 0.201, 0.055, tint, milkPaint, 26)
    cap(g, 0, y + 0.105, 0, 0, y + 0.72, 0, 0.038, 0.027, dark, milkPaint, 16)
    cap(g, 0, y + 0.708, 0, 0, y0 - 0.047, 0, 0.019, 0.018, 0xb7c1b7, satin, 16)
    bx(g, 0, y + 0.661, 0.028, 0.086, 0.246, 0.069, tint, milkPaint, true)
    for (let j = 0; j < 4; j++)
      bx(g, 0, y + 0.582 + 0.043 * j, 0.066, 0.044, 0.029, 0.02, j ? beige : 0x962d1e, bakelite)
  } else {
    bx(g, 0, y + 0.028, 0.027, 0.26, 0.048, 0.266, tint, milkPaint, true)
    ell(g(0, y + 0.049, 0.002), 0.117, 0.064, 0.123, tint, milkPaint, g.a)
    for (let k = -2; k <= 2; k++)
      bx(g, k * 0.024, y + 0.068, 0.114, 0.02, 0.032, 0.059, k === -2 ? 0xbc3729 : 0xe2d6af, bakelite)
    cap(g, 0, y + 0.066, -0.011, 0, y0 - 0.063, -0.054, 0.039, 0.029, tint, milkPaint, 16)
  }
  cap(g, 0, y0, -0.14, 0, y0, 0.025, 0.058, 0.063, tint, milkPaint, 19)
  for (let k = 0; k < 5; k++)
    cap(g, 0, y0, -0.119 + k * 0.011, 0, y0, -0.114 + k * 0.011, 0.061, 0.061, dark, milkPaint, 16)
  cap(g, 0, y0 + 0.05, -0.096, 0, y0 + 0.079, -0.096, 0.007, 0.012, beige, bakelite, 10)
  fanWheel(g, 0, y0, 0.057, r * 0.943, 3, dark, -267, 0, moving)
  steelCage(g, 0, y0, 0.065, r, moving ? 1 : 0)
  cap(g, 0, y0, 0.162, 0, y0, 0.189, 0.049, 0.043, dark, milkPaint, 22)
  cap(g, 0, y0, 0.189, 0, y0, 0.192, 0.026, 0.024, 0xb8a260, hansom, 19)
  face(g, 0, y0, 0.194, 0.042, 0.019, textSign('风华', '#bf9f66', '#4b3b1c', 'Swatow Kai', 'plain'))
}
