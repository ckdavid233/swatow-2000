import {
  Fwd,
  PI,
  T,
  V,
  abs,
  bar,
  bx,
  cap,
  cos,
  ell,
  geometrySeed,
  getMaterial,
  grain,
  max,
  metal,
  plinth,
  pow,
  rod,
  sin,
  source,
  stone,
  surface,
} from '../core/geometry.js'
import { oldLime, oldWindow, shutter, trace } from './relief.js'
import { curtain, roadRail } from '../core/signs.js'
import { agedWall, bulbMat } from '../../materials/arcade.js'
import { banister } from './arcades.js'
import { cottonPrint, littleOutfit } from '../props/clothes.js'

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
function blanket(f, x, top, front, w, h, key, mat) {
  let d = (u, v) =>
    f(
      x + (u - 0.5) * w + 0.026 * sin(v * 3.11 + u * 5.1),
      top + 0.017 * cos(8 * u) - v * h,
      front + 0.039 * cos(22 * u + 1.02 * sin(v * 4.3)) + 0.012 * sin(42 * u + v * 3.61) + 0.036 * v,
    )
  surface(22, 7, d, mat, 0xe4d9cc)
  for (let a of [0, 0.935])
    surface(22, 1, (u, v) => d(u, a + v * 0.031).add(V(0.001, 0, 0.0036)), curtain, 0xede0ba)
  for (let s of [0.081, 0.87]) {
    let p = d(s, 0)
    rod(
      p.clone().add(V(0, 0.051, 0.004)),
      p.clone().add(V(0.016, -0.052, 0.009)),
      0.013,
      0xc5a073,
      shutter,
      1,
      6,
    )
  }
}
function veranda(f, w, y, floors, k, idx, c) {
  let base = geometrySeed.seed
  geometrySeed.seed = 6871 + idx * 13189
  const inset = 1.34,
    side = w * 0.151,
    main = w - 2 * side,
    front = 3.02,
    stoneTone = [0xd7c6a5, 0xc9b691, 0xc3b197][idx % 3],
    h = 3.67
  bx(f, 0, y + h * floors * 0.5, -2 - inset * 0.5, w + 0.092, h * floors, 9.99 - inset, c, agedWall)
  for (let s of [-1, 1]) {
    let x = s * (w - side) * 0.5
    bx(f, x, y + h * floors * 0.5, front - inset * 0.51, side, h * floors, 1.373, stoneTone, agedWall)
    bx(f, x, y + h * floors * 0.5, front + 0.055, side * 0.626, h * floors, 0.148, c, oldLime)
    bx(f, x, y + h * floors * 0.5, front + 0.136, side * 0.362, h * floors, 0.034, 0x988b6f, oldLime)
  }
  for (let j = 0; j < floors; j++) {
    let yy = y + j * h,
      st = Fwd(f, 0, -inset)
    bx(f, 0, yy + 0.022, front - 0.628, w - 0.121, 0.208, 1.942, 0xb9a47f, stone)
    bx(f, 0, yy + h - 0.053, front - 0.615, w - 0.18, 0.232, 1.627, c, oldLime)
    // Twin high windows at the back of the covered balcony.
    oldWindow(st, w, h, yy, 3, idx, j, false)
    let arc = idx % 2 ? 0.338 : 0.126
    for (let s of [-1, 1]) {
      let u = s * (main * 0.5 + 0.092)
      bx(f, u, yy + 1.832, front + 0.049, 0.197, h - 0.119, 0.298, 0xd3c1a2, oldLime)
      for (let hh of [0.272, 0.391, 2.945, 3.021, 3.136])
        bx(f, u, yy + hh, front + 0.129, 0.229 + 0.119 * sin(24 * hh), 0.083, 0.334, 0xe5ddc1, grain)
      for (let l of [-1, 1])
        bx(f, u + 0.045 * l, yy + 1.716, front + 0.201, 0.019, 2.367, 0.037, 0x988670, oldLime)
      for (let a of [0, 1, 2])
        bx(
          f,
          (w - side) * 0.5 * s,
          yy + 0.518 + 1.181 * a,
          front + 0.147,
          side * 0.422,
          0.864,
          0.021,
          0xbfaf95,
          oldLime,
        )
    }
    for (let u = 0; u < 16; u++) {
      let p = (v) => f((v / 16 - 0.5) * main, yy + 2.97 + arc * sin((PI * v) / 16), front + 0.047)
      let a = p(u),
        b = p(u + 1)
      let x = ((u + 0.5 - 8) / 16) * main,
        band = yy + h - 0.017 - 0.5 * (a.y + b.y)
      bx(f, x, yy + h - 0.012 - band * 0.5, front - 0.124, main / 16 + 0.006, band, 0.373, stoneTone, oldLime)
      rod(a, b, 0.039, plinth, oldLime, 1, 7)
    }
    bx(f, 0, yy + 3.095 + arc, front + 0.082, 0.184, 0.241, 0.148, 0xb69970, grain)
    let length = main - 0.116
    if (idx === 29 || idx === 103) {
      for (let xp of [-1, 1])
        bx(f, xp * length * 0.496, yy + 0.589, front + 0.144, 0.072, 0.931, 0.109, 0x664332, shutter)
      for (let q = 0; q < 21; q++) {
        let x = (q / 20 - 0.5) * length
        for (let s of [-1, 1]) {
          let p = (t) =>
            f(
              x + s * 0.085 * sin(t * PI) * sin(2.96 * PI * t),
              yy + 0.221 + 0.718 * t,
              front + 0.137 + 0.05 * sin(PI * t),
            )
          for (let j = 0; j < 4; j++) rod(p(j / 4), p((j + 1) / 4), 0.012, 0x39372a, roadRail, 1, 5)
        }
      }
      for (let yy0 of [0.194, 0.274, 0.887, 1.011])
        bx(f, 0, yy + yy0, front + 0.148, main, 0.055, 0.067, 0x58372c, roadRail)
    } else banister(f, 0, yy + 0.177, front + 0.052, main + 0.026, Math.max(11, Math.floor(main * 3.42)), c)
    if (j === 0 || trace(idx, j) > 0.679) {
      let rail = yy + 1.123
      let x = length * 0.34 * ((idx + j) % 2 ? 1 : -1)
      pottedFern(f, x, yy + 0.147, front - 0.27, idx + j, 1.677)
      if (idx % 2 && j === 0) {
        pottedFern(f, x * 0.939, rail, front + 0.062, idx, 1.012)
        hangingVines(f, x * 0.923, rail + 0.097, front + 0.161, idx, 6)
      }
      if ((idx !== 25 && j === 0) || (j === 1 && idx % 2)) {
        let strut = yy + 2.316
        bar(f, -main * 0.5, strut, front - 0.328, main * 0.5, strut, front - 0.328, 0.017, 0x836747, shutter)
        blanket(f, -0.707, strut, front - 0.328, 0.767, 1.291, idx, cottonPrint((idx + 7) % 10))
        blanket(f, 0.059, strut, front - 0.328, 0.513, 0.895, idx + 1, curtain)
        if (idx % 3 === 1) littleOutfit(Fwd(f, 0.693, front - 0.334), strut, 2, 1.306, 1, true)
      }
    }
    if (j === 0 && idx % 3 !== 0) {
      let p = f(0.109, yy + 2.944, front - 0.684)
      rod(p, p.clone().add(V(0, 0.641, 0)), 0.01, 0x493e31, metal)
      ell(p, 0.055, 0.083, 0.055, 0xeecd93, bulbMat)
      source(p.clone().add(V(0, -0.127, 0)), 0xffc280, 1.171, 3.613, 'window')
    }
  }
  geometrySeed.seed = base
}

export { glazePot, livingPane, pottedFern, sheltered, silk, stained, veranda }
