import { Fwd, PI, bar, bx, cap, cos, ell, face, mechanize, metal, range, sin, tau } from '../core/geometry.js'
import { hansom, bakelite, cardboard, satin } from '../../materials/department.js'
import { wood } from '../../materials/arcade.js'
import { textSign } from '../core/signs.js'
import { splineTube, circularStrip } from '../core/lettering.js'
import { counter, ticket, wayboard } from './display.js'
import { hall } from './layout.js'
import { STORE } from '../../shared/department.js'
import { oldEnamel, porcelain } from '../../materials/tableware.js'

const copper = 0xae8650,
  oak = 0x70442b,
  cream = 0xe6d8b8
export function bellClock(g, x, y, z, az, c = 0x85302a, moving = false) {
  const f = Fwd(g, x, z, az),
    R = 0.093,
    Y = y + 0.108
  for (let s of [-1, 1]) {
    cap(f, s * 0.036, Y - 0.072, -0.017, s * 0.064, y + 0.001, -0.017, 0.008, 0.005, copper, hansom, 9)
    cap(f, s * 0.04, Y + 0.074, 0, s * 0.062, Y + 0.116, 0, 0.003, 0.005, copper, hansom, 9)
    cap(f, s * 0.066, Y + 0.106, 0, s * 0.072, Y + 0.119, 0, 0.041, 0.037, c, oldEnamel, 16)
    ell(f(s * 0.075, Y + 0.121, 0), 0.037, 0.022, 0.036, c, oldEnamel, f.a)
    ell(f(s * 0.08, Y + 0.143, 0), 0.005, 0.008, 0.005, copper, hansom)
  }
  cap(f, 0, Y, -0.046, 0, Y, 0.041, R, R, c, oldEnamel, 28)
  cap(f, 0, Y, 0.04, 0, Y, 0.042, 0.084, 0.082, cream, porcelain, 26)
  circularStrip(f, 0, Y, 0.043, 0.084, 0.084, 0.004, copper, hansom, 25, 5)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    bar(
      f,
      0.064 * sin(a),
      Y + 0.064 * cos(a),
      0.043,
      0.074 * sin(a),
      Y + 0.074 * cos(a),
      0.043,
      0.0019,
      oak,
      wood,
      5,
    )
  }
  for (let [a, l, r] of [
    [1.165, 0.047, 0.0024],
    [-1.208, 0.062, 0.0017],
  ])
    bar(f, 0, Y, 0.046, l * sin(a), Y + l * cos(a), 0.046, r, 0x3c3022, metal, 7)
  const done = moving ? mechanize(f(0, Y, 0.047), f(0, 0, 1).sub(f(0, 0, 0)), -tau / 60) : () => {}
  bar(f, 0, Y - 0.022, 0.048, 0, Y + 0.063, 0.048, 0.00093, 0x923b27, oldEnamel, 5)
  done()
  cap(f, 0, Y, 0.045, 0, Y, 0.051, 0.006, 0.005, copper, hansom, 11)
  bar(f, 0, Y + 0.088, 0, 0, Y + 0.142, 0, 0.0032, copper, hansom)
  bar(f, -0.015, Y + 0.139, 0, 0.015, Y + 0.139, 0, 0.008, 0x746750, hansom)
  splineTube(
    [
      [-0.051, 0.126],
      [-0.045, 0.165],
      [0, 0.173],
      [0.045, 0.165],
      [0.051, 0.126],
    ].map(([U, H]) => f(U, Y + H, -0.014)),
    0.003,
    copper,
    hansom,
    14,
    4,
  )
}
function wristwatch(f, x, y, z, k) {
  const g = Fwd(f, x, z, -0.046),
    r = 0.0187
  bx(g, 0, y + 0.008, 0, 0.084, 0.016, 0.221, 0x5e3321, wood)
  bx(g, 0, y + 0.017, 0, 0.076, 0.009, 0.215, k % 2 ? 0x716347 : 0x343f39, cardboard)
  for (let s of [-1, 1]) {
    bx(g, 0, y + 0.024, s * 0.055, 0.019, 0.005, 0.084, k % 2 ? 0x502d1e : 0x231f1d, bakelite)
    if (k % 3 === 0)
      for (let i = 0; i < 8; i++)
        bx(g, 0, y + 0.028, s * (0.025 + i * 0.0097), 0.021, 0.005, 0.0081, 0xbeb598, satin)
  }
  cap(g, 0, y + 0.022, 0, 0, y + 0.033, 0, r, r, copper, hansom, 20)
  cap(g, 0, y + 0.034, 0, 0, y + 0.036, 0, r * 0.89, r * 0.89, cream, porcelain, 19)
  bar(g, 0.001, y + 0.037, 0, 0.009, y + 0.037, -0.009, 0.0008, 0x534734, bakelite, 4)
  bar(g, 0.001, y + 0.037, 0, -0.006, y + 0.037, -0.005, 0.0009, 0x534734, bakelite, 4)
}
export function watches() {
  const y = STORE.level1
  const f = Fwd(hall, -7.717, -16.561, 0.037),
    w = 3.763,
    t = counter(f, y, w, 0.746, 0x533f32)
  const colors = [0x3e6455, 0x843424, 0x395e68, 0x99452f, 0xaf8953, 0x225249]
  for (let i = 0; i < 5; i++) {
    bellClock(f, (i - 2) * 0.394, t, -0.01, range(-0.324, 0.219), colors[i], true)
    ticket(f, (i - 2) * 0.394, t + 0.041, 0.207, '闹 钟', 0.104, 0.049)
  }
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.398
    for (let k = -1; k < 2; k++) wristwatch(f, x + k * 0.103, y + 0.638, 0.102, (k + 5 * i) % 8)
    bx(f, x, y + 0.443, 0.022, 0.296, 0.154, 0.269, colors[i % 6], cardboard)
    face(
      f,
      x,
      y + 0.44,
      0.16,
      0.237,
      0.107,
      textSign('机 械 表', '#e0cd97', '#794334', 'Swatow Song', 'small'),
    )
  }
  for (let k of [-1, 1]) {
    bx(f, k * 1.421, t + 0.066, -0.028, 0.406, 0.13, 0.268, 0x532f1f, wood)
    for (let j = -1; j < 2; j++) wristwatch(f, k * 1.421 + j * 0.119, t + 0.132, -0.023, 3 + j)
  }
  wayboard(-7.752, 3.094, -16.619, '钟 表 专 柜', 1.633, 0.011)
}
