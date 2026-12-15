import {
  getMaterial,
  Fwd,
  PI,
  T,
  bx,
  cos,
  sin,
  surface,
  V,
  abs,
  cap,
  grain,
  max,
  pow,
  rod,
} from '../core/geometry.js'
import { shutter, trace } from './window-frame.js'
import { curtain } from '../core/signs.js'

// Recessed second-storey loggias and lived-in shutters. The main masonry is set
// back by 1.34 m on these bays so the reveals and their indirect light survive side views.
const silk = getMaterial('window-chiffon'),
  stained = getMaterial('window-blue'),
  glazePot = getMaterial('greenware')
const sheltered = new Set([14, 21, 25, 29, 31, 40, 51, 54, 70, 76, 80, 94, 100, 103])
function livingPane(f, X, H, Y, sw, open, hot, col, m, v, dept) {
  let count = Math.round((2 * X) / sw),
    hi = Y + H * 0.5
  let gloss = hot ? silk : stained
  let sunColor = dept ? [0xffc271, 0xe6b579, 0xe7bc89] : [0xffc27c, 0xffe6ba, 0xffc389, 0xe0b277, 0xffb65a]
  let base = hot ? sunColor[v % sunColor.length] : [0x74958b, 0x647a76, 0x464e49, 0x7c8679][v % 4]
  const inner = Fwd(f, 0, 0.037)
  for (let j = 0; j < count; j++) {
    let x = (j + 0.5) * sw - X
    let c = new T.Color(base).multiplyScalar(0.83 + 0.25 * trace(v, j))
    bx(inner, x, Y + 0.008, 0.009, sw - 0.009, H - 0.024, 0.017, c, gloss)
    for (let k of [-1, 1])
      bx(inner, x + k * (sw / 2 - 0.018), Y, 0.034, 0.021, H + 0.004, 0.042, col, shutter)
    let height = H * (0.625 + 0.111 * trace(j, v))
    bx(inner, x, hi - height, 0.031, sw, 0.037, 0.029, col, shutter)
    if (open && trace(v, j) > 0.325) {
      // A puckered back curtain, gathered at its sides and displaced by the sash.
      for (let s of [-1, 1]) {
        let breadth = sw * (0.271 + 0.139 * trace(v, 21 + s))
        let warm = new T.Color(base).multiplyScalar(0.478 + 0.306 * trace(v + 22, j + 1))
        surface(
          15,
          6,
          (u, a) => {
            let gap = 0.684 + 0.356 * sin(PI * a * 1.385) + 0.191 * cos(a * 6.284)
            return inner(
              x + s * (0.498 * sw - breadth * u * gap),
              hi - 0.017 - a * H * 0.958 + 0.008 * sin(21 * u),
              0.025 + 0.008 * sin(u * 23 - 1.8 * a) + 0.0024 * cos(u * 34),
            )
          },
          gloss,
          warm,
        )
      }
    }
  }
}
function pottedFern(f, x, y, z, k, weight = 1) {
  let a = Fwd(f, x, z),
    w = weight * 0.125,
    h = weight * 0.212,
    c = [0x8b4a31, 0x524a32, 0x547362, 0x8d6c43, 0xae7050][(k + 4) % 5]
  cap(a, 0, y, 0, 0, y + h, 0, w * 0.702, w, c, glazePot, 12)
  cap(a, 0, y + h * 0.778, 0, 0, y + h * 0.92, 0, w * 1.048, w * 1.076, c, glazePot, 13)
  cap(a, 0, y + h, 0, 0, y + h + 0.007, 0, w * 0.875, w * 0.915, 0x362918, grain, 14)
  for (let i = 0; i < 13; i++) {
    let theta = i * 2.399963 + trace(k, 4),
      D = weight * (0.136 + 0.181 * trace(i, 4 + k)),
      H = weight * (0.127 + 0.251 * trace(i, k + 3))
    let start = a(0, y + h, 0)
    let c0 = [0x7d9446, 0x4a7939, 0x6d823c, 0x426d42, 0x627e36][(i + k) % 5]
    surface(
      6,
      2,
      (u, v) => {
        let q = theta + u * 0.112,
          t = (v - 0.5) * 0.053 * pow(max(0.006, sin(PI * u)), 0.75) * weight
        return start
          .clone()
          .add(
            V(
              cos(q) * u * D + sin(q) * t,
              -0.037 + sin(u * 1.944) * H - 0.084 * u * u + abs(t) * 0.43,
              sin(q) * u * D - cos(q) * t,
            ),
          )
      },
      curtain,
      c0,
    )
  }
}
function hangingVines(f, x, y, z, key, count = 6) {
  for (let i = 0; i < count; i++) {
    let L = 0.287 + 0.452 * trace(i, key),
      o = (i - count / 2) * 0.067
    function node(t) {
      return f(
        x + o + 0.041 * sin(t * 6 + 2 * i),
        y + 0.014 - L * t,
        z + 0.073 * sin(t * 1.87) + 0.041 * trace(key + 4, i),
      )
    }
    let prev = node(0)
    for (let j = 0; j < 7; j++) {
      let t = (j + 1) / 7,
        p = node(t)
      rod(prev, p, 0.0034, 0x5b6d30, curtain, 1, 4)
      prev = p
      let q = (j % 2 ? 1 : -1) * (0.532 + 0.447 * trace(i, j)),
        W = 0.044 + 0.042 * trace(key, j),
        plane = Fwd(f, x + o + 0.036 * sin(t * 6 + 2 * i), z + 0.044 * sin(t * 2.1), q * 0.69)
      surface(
        3,
        2,
        (u, v) =>
          plane(
            u * W * 1.571 * q + (v - 0.5) * W * sin(PI * u),
            p.y - u * W * 0.74 + (v - 0.5) * sin(PI * u) * W,
            0.015 + 0.04 * u + 0.024 * sin(PI * u) + 0.025 * abs(v - 0.5),
          ),
        curtain,
        [0x778638, 0x426b33, 0x738e3f, 0x406236][(key + i + j) % 4],
      )
    }
  }
}
export { glazePot, hangingVines, livingPane, pottedFern, sheltered, silk, stained }
