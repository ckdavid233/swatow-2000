import {
  Fwd,
  PI,
  abs,
  ball,
  bankID,
  bar,
  bx,
  cap,
  cos,
  ell,
  frame,
  geometrySeed,
  grain,
  green,
  max,
  metal,
  mix,
  pick,
  pow,
  rod,
  sin,
  source,
  sqrt,
  stone,
  surface,
  turn,
} from '../core/geometry.js'
import { oldLime, shutter } from './relief.js'
import { roadRail } from '../core/signs.js'
import {
  bronzeWords,
  circularStrip,
  hangingPearl,
  pilasterCap,
  solidType,
  splineTube,
  windowDark,
} from '../core/lettering.js'
import { wood } from '../shops/assignments.js'
import { silk } from './verandahs.js'
import { arcH, arcade, banister } from './arcades.js'
import { bearings } from '../../shared/geography.js'

// 安平路南生公司，取商业街尚未整体修缮时的分格。窗、铁花及弧形题字均能侧视。
const nsWhite = 0xe2d5bb,
  nsAsh = 0xbfb29a,
  nsSand = 0xd6bfa0,
  nsWall = 0xe3d4b7
const nsIron = 0x443e33
function oldBalcony(f, y, z, w, height = 0.923, ornament = true) {
  const iron = 0x47483f
  let x = w * 0.5
  bx(f, 0, y - 0.066, z - 0.239, w + 0.218, 0.164, 0.845, nsAsh, stone)
  bx(f, 0, y - 0.156, z - 0.251, w + 0.112, 0.058, 0.776, nsWhite, oldLime)
  for (let s of [-1, 1]) {
    bx(f, x * s, y + 0.5 * height, z, 0.044, height + 0.156, 0.054, iron, roadRail)
    for (let e of [0.067, 0.213, 0.811, 0.988])
      bx(f, x * s, y + e * height, z - 0.312, 0.036, 0.031, 0.644, iron, roadRail)
    for (let d = 0; d < 3; d++)
      bx(f, x * s, y + 0.52 * height, z - 0.164 * (d + 1), 0.019, height, 0.021, iron, roadRail)
    if (ornament) {
      let points = [
        [0.11, -0.176],
        [0.087, -0.399],
        [0.162, -0.479],
        [0.247, -0.438],
        [0.212, -0.362],
        [0.154, -0.399],
        [0.249, -0.503],
        [0.556, -0.745],
        [0.604, -0.83],
        [0.663, -0.797],
        [0.645, -0.716],
      ]
      splineTube(
        points.map(([u, v]) => f(x * s * 0.924, y + v, z + 0.212 - u)),
        0.026,
        0x423829,
        roadRail,
        21,
        6,
      )
    }
  }
  for (let h of [0.053, 0.23, 0.82, 0.963])
    bar(
      f,
      -x - 0.025,
      y + height * h,
      z,
      x + 0.025,
      y + height * h,
      z,
      h > 0.91 ? 0.026 : 0.0135,
      iron,
      roadRail,
      6,
    )
  let n = Math.ceil(w / 0.226)
  for (let k = 0; k <= n; k++)
    bx(f, w * (k / n - 0.5), y + height * 0.5, z, 0.0184, height, 0.024, iron, roadRail)
  if (ornament) {
    const n = Math.max(2, Math.round(w / 0.761))
    for (let j = 0; j < n; j++) {
      let X = w * ((j + 0.5) / n - 0.5)
      let b = (w / n) * 0.451
      for (let s of [-1, 1]) {
        let u = [
          [0, 0.291],
          [0.65, 0.493],
          [0.925, 0.657],
          [0.768, 0.786],
          [0.319, 0.716],
          [0.299, 0.591],
          [0.499, 0.573],
          [0.528, 0.646],
        ]
        splineTube(
          u.map(([u, v]) => f(X + b * s * u, y + height * v, z + 0.035)),
          0.0123,
          nsIron,
          roadRail,
          16,
          5,
        )
      }
      bar(f, X, y + height * 0.211, z + 0.049, X, y + height * 0.839, z + 0.049, 0.0169, 0x5a4a31, metal, 6)
    }
  }
}
function deptWindow(f, x, y, z, W, H, m, j, lower = false, plain = false) {
  const roof = y + H,
    rail = 0x785139,
    oakTint = pick([0x70442b, 0x623e29, 0x845238, 0x6f4632, 0x6d4630])
  bx(f, x, y + H * 0.5, z - 0.075, W, H, 0.152, 0x2b2219, wood)
  let litUp = (j * 3 + m * 11) % 7 === 2 || (j === 4 && m === 1)
  // Recessed masonry returns. Vary which wooden sash stands open.
  for (let s of [-1, 1]) {
    bx(f, x + s * (W * 0.5 + 0.106), y + 0.5 * H, z + 0.068, 0.208, H + 0.307, 0.317, nsSand, oldLime)
    bx(f, x + s * (W * 0.5 + 0.076), y + 0.5 * H, z + 0.229, 0.144, H + 0.255, 0.079, nsWhite, oldLime)
    bx(f, x + s * (W * 0.5 + 0.139), y + 0.5 * H, z + 0.287, 0.041, H + 0.374, 0.073, 0xe5d7bd, oldLime)
    bx(f, x + s * (W * 0.5 - 0.022), y + 0.5 * H, z + 0.045, 0.081, H + 0.069, 0.084, oakTint, shutter)
    if (!lower) {
      bx(f, x + s * (W * 0.5 - 0.007), roof - 0.053, z + 0.193, 0.165, 0.181, 0.134, nsWhite, grain)
      cap(
        f,
        x + s * (W * 0.5 - 0.043),
        roof - 0.112,
        z + 0.119,
        x + s * (W * 0.5 - 0.043),
        roof - 0.112,
        z + 0.282,
        0.059,
        0.044,
        nsAsh,
        stone,
        10,
      )
    }
  }
  for (let [t, cs, d, ww, h] of [
    [y - 0.139, nsAsh, 0.159, 0.56, 0.161],
    [y - 0.049, nsWhite, 0.282, 0.432, 0.086],
    [roof + 0.091, nsWhite, 0.174, 0.49, 0.16],
    [roof + 0.203, nsAsh, 0.228, 0.428, 0.058],
  ]) {
    bx(f, x, t, z + d * 0.5, W + ww, h, d + 0.113, cs, grain)
  }
  let panels = lower ? 3 : plain ? 2 : 4,
    dp = (W - 0.126) / panels
  let top = lower ? H * 0.773 : H - 0.052
  for (let u = 0; u < panels; u++) {
    let X = x - 0.5 * W + 0.063 + (u + 0.5) * dp,
      open =
        !plain &&
        ((m === 1 && j === 3 && u > 0 && u < 3) ||
          (m === 2 && j === 6 && u === 1) ||
          (m === 1 && j === 0) ||
          (lower && u === 0 && j % 3 == 1))
    let k = Fwd(f, X, z + 0.097),
      r = 0
    if (open) {
      r = (u % 2 ? 1 : -1) * (0.421 + 0.491 * (((j + 1) * 0.117) % 1))
      let hinge = Fwd(k, -Math.sign(r) * dp * 0.459, 0, -r)
      k = Fwd(hinge, Math.sign(r) * dp * 0.459, 0, 0)
    }
    bx(
      k,
      0,
      y + top * 0.495,
      0,
      dp - 0.038,
      top - 0.097,
      0.024,
      litUp ? 0xc89551 : pick([0x384647, 0x212e33, 0x30383b, 0x313a36]),
      litUp ? silk : windowDark,
    )
    for (let s of [-1, 1]) {
      bx(k, s * (dp * 0.5 - 0.023), y + 0.5 * top, 0.021, 0.046, top, 0.069, oakTint, shutter)
      bx(k, 0, y + top * (s > 0 ? 0.979 : 0.025), 0.021, dp, 0.087, 0.069, oakTint, shutter)
    }
    if (!plain && !lower)
      for (let m = 0; m < 4; m++)
        bx(k, 0, y + 0.169 + 0.052 * m, 0.027, dp - 0.061, 0.038, 0.056, oakTint, shutter)
    if (lower || plain) {
      let n = lower ? 3 : 2
      for (let L = 1; L < n; L++)
        bx(k, dp * (L / n - 0.5), y + top * 0.497, 0.045, 0.024, top - 0.07, 0.042, rail, shutter)
      for (let L = 1; L < 5; L++) bx(k, 0, y + (top * L) / 5, 0.045, dp - 0.038, 0.027, 0.043, rail, shutter)
    } else {
      for (let h of [0.293, 0.816]) bx(k, 0, y + h * top, 0.041, dp, 0.052, 0.058, rail, shutter)
      for (let s of [-1, 1])
        bx(k, s * (dp * 0.5 - 0.091), y + 0.54 * top, 0.042, 0.026, 0.531 * top, 0.029, rail, shutter)
      circularStrip(k, 0, y + top * 0.865, 0.053, dp * 0.173, dp * 0.175, 0.0148, 0x75432e, shutter, 12, 4)
    }
    if (lower) {
      let t = top + (H - top) * 0.5
      bx(f, X, y + t, z + 0.039, dp, H - top, 0.164, 0x343f40, windowDark)
      for (let j = 0; j < 4; j++)
        bx(f, X + (j / 3 - 0.5) * dp, y + t, z + 0.139, 0.026, H - top, 0.061, oakTint, shutter)
      for (let j = 0; j < 3; j++)
        bx(f, X, y + top + (j * (H - top)) / 2, z + 0.139, dp, 0.045, 0.053, oakTint, shutter)
    }
  }
}
function corniceRails(f, y, w, z, dentil = true) {
  for (let [Y, d, h, col] of [
    [-0.162, 0.432, 0.127, 0xb5a58c],
    [-0.066, 0.549, 0.094, nsSand],
    [0.047, 0.657, 0.117, nsWhite],
    [0.136, 0.532, 0.051, nsAsh],
  ]) {
    bx(f, 0, y + Y, z + 0.079, w + 0.099, h, d, col, oldLime)
  }
  if (dentil) {
    let n = Math.ceil(w / 0.239)
    for (let j = 0; j < n; j++) {
      let x = w * ((j + 0.5) / n - 0.5)
      bx(f, x, y - 0.217, z + 0.207, 0.125, 0.241, 0.299, nsAsh, stone)
      bx(f, x, y - 0.258, z + 0.14, 0.094, 0.242, 0.236, nsWhite, oldLime)
    }
  }
}
function insignia(f, y, z) {
  // Five-point relief above the main window. Cloth swags were often mistaken for a clock face.
  bx(f, 0, y, z, 3.823, 1.057, 0.401, 0xcfbda0, oldLime)
  for (let h of [-0.546, 0.551]) bx(f, 0, y + h, z + 0.037, 3.947, 0.107, 0.479, nsWhite, oldLime)
  for (let t of [-1, 1]) {
    bx(f, 1.748 * t, y, z + 0.166, 0.31, 1.04, 0.242, nsAsh, grain)
    bx(f, 0.644 * t, y, z + 0.218, 0.235, 1.069, 0.179, 0xbcaa91, grain)
    for (let j = 0; j < 5; j++) {
      let points = Array.from({ length: 12 }, (_, k) => {
        let u = k / 11,
          A = 0.151 + j * 0.101
        return f(
          t * (0.637 + 1.047 * u),
          y + 0.458 - 0.038 * j - 0.677 * pow(sin(u * PI), 0.768) * (0.227 + j * 0.164) - 0.047 * u,
          z + 0.236 + 0.181 * sin(PI * u) + j * 0.016,
        )
      })
      splineTube(points, 0.065, j % 2 ? 0x9e7554 : 0xb78f69, stone, 16, 7)
    }
    for (let x of [0.576, 1.68]) {
      ell(f(t * x, y + 0.346, z + 0.351), 0.09, 0.084, 0.123, 0xb88760, stone, f.a)
      for (let k = -1; k <= 1; k++)
        cap(
          f,
          t * x,
          y + 0.28,
          z + 0.36,
          t * x + k * 0.067,
          y - 0.309,
          z + 0.28,
          0.041,
          0.056,
          0xa5785c,
          oldLime,
          7,
        )
      cap(f, t * x, y - 0.289, z + 0.306, t * x, y - 0.453, z + 0.266, 0.055, 0.114, 0x946244, oldLime, 7)
    }
  }
  cap(f, 0, y, z + 0.236, 0, y, z + 0.407, 0.596, 0.591, 0xc9b697, grain, 44)
  circularStrip(f, 0, y, z + 0.414, 0.579, 0.579, 0.047, 0x997559, stone, 48, 7)
  circularStrip(f, 0, y, z + 0.448, 0.51, 0.51, 0.026, 0xd3aa71, stone, 48, 7)
  function point(j) {
    let a = PI / 2 - (j * PI) / 5,
      r = j % 2 ? 0.209 : 0.479
    return f(r * cos(a), y + r * sin(a), z + (j % 2 ? 0.428 : 0.469))
  }
  for (let j = 0; j < 10; j++) {
    let a = point(j),
      b = point(j + 1),
      c = f(0, y, z + 0.714)
    surface(1, 1, (u, v) => a.clone().lerp(b, u).lerp(c, v), stone, j % 2 ? 0xc6a57a : 0xa18059)
  }
}
function famousFront(f, w) {
  const col = 0xe8d8c1
  bx(f, 0, 10.356, 0.268, w - 0.53, 3.897, 0.798, 0xd7bfa2, oldLime)
  const eye = 10.092
  // Oval masonry return surrounding a real gridded rose window.
  for (let [rw, rh, d, v, c] of [
    [1.456, 1.034, 0.107, 0.688, nsAsh],
    [1.341, 0.951, 0.058, 0.791, 0xe5d5ba],
    [1.271, 0.853, 0.042, 0.824, 0x9c825f],
    [1.233, 0.798, 0.028, 0.826, 0x825433],
  ]) {
    circularStrip(f, 0, eye, v, rw, rh, d, c, oldLime, 72, 8)
  }
  for (let a = -4; a <= 4; a++)
    for (let b = -3; b <= 3; b++) {
      let X = a * 0.276,
        Y = b * 0.238
      if ((X / 1.267) ** 2 + (Y / 0.864) ** 2 > 1.08) continue
      let edge = Math.abs(a) > 2 || abs(b) > 2
      let color = edge ? pick([0x642c27, 0x355178, 0x364950, 0x475d66]) : pick([0x1e2522, 0x202a2c, 0x354341])
      surface(
        2,
        2,
        (u, v) => {
          let x = X + (u - 0.5) * 0.288,
            y = Y + (v - 0.5) * 0.246,
            p = Math.max(1, Math.hypot(x / 1.237, y / 0.829))
          return f(x / p, eye + y / p, 0.722)
        },
        windowDark,
        color,
      )
    }
  for (let x = -4.5; x <= 4.5; x++) {
    let k = x * 0.266,
      hh = 0.829 * sqrt(max(0.0001, 1 - (k / 1.245) ** 2))
    bar(f, k, eye - hh, 0.791, k, eye + hh, 0.791, 0.0157, 0x92613e, shutter, 6)
  }
  for (let j = -3.5; j <= 3.5; j++) {
    let k = j * 0.233,
      ww = 1.247 * sqrt(max(0.0001, 1 - (k / 0.832) ** 2))
    bar(f, -ww, eye + k, 0.791, ww, eye + k, 0.791, 0.0147, 0x895838, shutter, 6)
  }
  // Waved projecting cornice and curved lettering set perpendicular to its baseline.
  const shape = (x) => 12.094 + 0.716 * (0.5 + 0.5 * cos((PI * x) / (0.499 * w)))
  const P = (x, d, v) => f(x, shape(x) + d, v)
  for (let [d1, d2, z1, z2, c] of [
    [-1.143, -0.108, 0.829, 0.829, 0xd8c4a7],
    [-1.115, -1.066, 0.823, 0.918, nsWhite],
    [-0.115, -0.034, 0.801, 1.374, nsAsh],
    [-0.039, 0.118, 1.34, 1.346, nsWhite],
    [0.113, 0.196, 1.335, 1.178, nsAsh],
    [0.188, 0.239, 1.155, 0.364, nsWhite],
  ]) {
    surface(36, 3, (u, v) => P((u - 0.5) * w, mix(d1, d2, v), mix(z1, z2, v)), oldLime, c)
  }
  for (let s of [-1, 1]) {
    let x = (w * 0.5 - 0.261) * s
    cap(f, x, 4.352, 0.572, x, 11.788, 0.572, 0.231, 0.203, col, oldLime, 19)
    pilasterCap(f, x, 11.664, 0.571, 0.554, col)
    for (let y of [8.54, 4.621]) cap(f, x, y, 0.571, x, y + 0.196, 0.571, 0.284, 0.269, nsAsh, stone, 19)
    hangingPearl(f, x, 11.411, 0.752)
  }
  for (let j = 0; j < 21; j++) {
    let x = w * ((j + 0.5) / 21 - 0.5)
    bx(f, x, shape(x) - 0.19, 1.051, 0.144, 0.247, 0.439, nsAsh, oldLime)
  }
  for (let [j, g] of [...'南生貿易公司'].entries()) {
    let x = (j - 2.5) * 0.658,
      angle = -0.34 * sin((PI * x) / 2.449)
    solidType(f, g, x, shape(x) - 0.691, 0.843, 0.497, 0x392918, 'kai', 0.106, angle, 1.02, roadRail, 0.007)
  }
  oldBalcony(f, 8.694, 0.986, 3.381, 0.48, false)
  deptWindow(f, 0, 4.844, 0.152, 2.394, 3.417, 0, 6, true)
  deptWindow(f, 0, 13.083, 0.148, 2.813, 3.039, 2, 5, false)
  for (let s of [-1, 1]) {
    cap(f, s * 1.703, 12.641, 0.279, s * 1.703, 16.285, 0.279, 0.143, 0.146, col, oldLime, 12)
    pilasterCap(f, s * 1.703, 16.173, 0.273, 0.397, col)
  }
  bankID(105, 'crest')
  bx(f, 0, 4.191, 0.576, 4.132, 1.168, 0.527, 0xe3d6bd, oldLime)
  bx(f, 0, 3.589, 0.644, 4.263, 0.107, 0.649, nsAsh, stone)
  bx(f, 0, 4.795, 0.563, 4.331, 0.126, 0.598, col, grain)
  bronzeWords(f, '百货大楼', 0, 4.196, 0.853, 3.762, 0.793, 'kai', 0x493022, 0.112)
  for (let s of [-1, 1]) {
    bx(f, s * 1.289, 4.851, 0.963, 0.234, 0.134, 0.183, 0x453525, roadRail)
    source(
      f(s * 1.128, 4.623, 1.776),
      0xffdfae,
      2.54,
      3.32,
      'niche',
      f(-s * 0.26, -0.487, -0.788)
        .sub(f(0, 0, 0))
        .normalize(),
    )
  }
}

function turretFace(f, top, w, depth, c, row) {
  bx(f, 0, top + 0.5 * w, 0, w, w, depth, c, oldLime)
  for (let s of [-1, 1]) {
    bx(f, s * (w * 0.5 - 0.109), top + 0.479 * w, depth * 0.492, 0.199, 0.981 * w, 0.251, nsWhite, oldLime)
    pilasterCap(f, s * (w * 0.5 - 0.121), top + w - 0.297, depth * 0.5, 0.279, nsWhite)
  }
  deptWindow(f, 0, top + w * 0.24, depth * 0.5, w * 0.445, w * 0.572, 3, row, false, true)
}
function cladTower(f) {
  const t = Fwd(f, 0, -0.779),
    width = 3.763,
    span = 3.661
  turretFace(t, 16.533, width, span, nsWhite, 3)
  for (let j of [0, 1, 2, 3]) {
    let g = Fwd(t, 0, 0, j * PI * 0.5)
    if (j === 1 || j === 3) deptWindow(g, 0, 17.814, 1.931, 1.166, 1.604, 4, j, false, true)
    let m = Fwd(g, 0, 1.871)
    corniceRails(m, 20.167, 3.884, 0, false)
  }
  bankID(104, 'crest')
  insignia(f, 16.786, 1.317)
  const k = turn(f.a)
  for (let j = 0; j < 8; j++) {
    let R = 1.829,
      face = j % 2 === 0,
      near = Fwd(t, 0, 0, (j * PI) / 4)
    let d = face ? R : 2.127,
      w = face ? 2.435 : 0.921
    let s = Fwd(near, 0, d)
    bx(s, 0, 21.716, -0.406, w + 0.034, 2.831, 0.822, nsWall, oldLime)
    if (face) {
      deptWindow(s, 0, 20.898, 0.027, 1.639, 1.939, 4, j, false, true)
      for (let a of [-1, 1]) {
        bx(s, a * 1.132, 21.42, 0.16, 0.149, 2.342, 0.157, nsWhite, oldLime)
        pilasterCap(s, a * 1.133, 22.68, 0.186, 0.233, nsSand)
      }
      banister(s, 0, 20.24, 0.316, w, 8, nsSand)
      bx(s, 0, 20.739, 0.32, 0.634, 1.063, 0.39, 0xbaa990, oldLime)
      bx(s, 0, 20.755, 0.534, 0.433, 0.832, 0.071, 0xd1c2a7, grain)
    } else {
      for (let r of [-1, 1]) {
        cap(s, r * 0.292, 20.919, 0.046, r * 0.292, 22.915, 0.046, 0.073, 0.086, nsAsh, oldLime, 10)
        pilasterCap(s, r * 0.274, 22.719, 0.186, 0.227, nsWhite)
      }
      bx(s, 0, 20.759, 0.106, w + 0.173, 1.136, 0.484, nsSand, oldLime)
    }
    corniceRails(s, 23.139, w + 0.37, 0.227, true)
  }
  bx(t, 0, 21.812, 0, 2.811, 3.046, 2.871, 0xb39a7e, oldLime)
  // Hip roof with bevelled corners, seam battens and the old roof finial.
  function octpt(j, h, rad) {
    let u = (j * PI) / 4,
      a = (Math.floor((j + 1) / 2) * PI) / 2
    let D = rad * (j % 2 ? 1.193 : 1)
    return t(sin(u) * D, h, cos(u) * D)
  }
  for (let j = 0; j < 8; j++) {
    let p = (u, v) =>
      octpt(j, 23.262 + v * 2.138, mix(2.342, 0.462, v)).lerp(
        octpt(j + 1, 23.262 + v * 2.138, mix(2.342, 0.462, v)),
        u,
      )
    surface(4, 5, p, green, 0x786550)
    for (let a = 0; a < 5; a++) rod(p(a / 5, 0), p(a / 5, 1), a ? 0.012 : 0.036, 0x6e5c49, roadRail, 1, 5)
  }
  cap(t, 0, 25.291, 0, 0, 25.506, 0, 0.696, 0.375, 0x615447, stone, 8)
  cap(t, 0, 25.501, 0, 0, 25.864, 0, 0.244, 0.158, 0x665d4c, stone, 8)
  ball(t, 0, 25.893, 0, 0.12, 0xb99c66, metal)
  bar(t, 0, 25.916, 0, 0, 27.153, 0, 0.023, 0x584d3b, metal, 6)
}
function waterTower(f) {
  let t = Fwd(f, 0, -2.019)
  bx(t, 0, 19.934, 0, 3.29, 6.815, 3.3, nsSand, oldLime)
  for (let j = 0; j < 4; j++) {
    let s = Fwd(t, 0, 0, (j * PI) / 2)
    for (let k = 0; k < 2; k++) {
      let y = 16.961 + k * 3.026
      if (!k) deptWindow(s, 0, y, 1.664, 1.979, 2.257, 5, j, false, true)
      else {
        bx(s, 0, y + 1.405, 1.668, 2.676, 2.381, 0.28, nsWhite, oldLime)
        bx(s, 0, y + 1.405, 1.789, 2.414, 2.067, 0.101, nsSand, grain)
        bx(s, 0, y + 1.217, 1.849, 1.221, 0.86, 0.101, nsAsh, oldLime)
        for (let side of [-1, 1])
          bar(s, 0, y + 2.127, 1.916, 1.02 * side, y + 1.793, 1.916, 0.061, nsWhite, stone, 6)
      }
      for (let k of [-1, 1]) bx(s, 1.372 * k, y + 1.214, 1.703, 0.151, 2.861, 0.293, nsWhite, grain)
    }
    corniceRails(s, 19.889, 3.464, 1.679, false)
    corniceRails(s, 23.269, 3.497, 1.679, true)
    let col = Fwd(s, -1.196, 1.196)
    cap(col, 0, 23.193, 0, 0, 26.514, 0, 0.172, 0.146, nsWhite, oldLime, 14)
    pilasterCap(col, 0, 26.239, 0, 0.38, nsWhite)
  }
  for (let y of [23.359, 26.576, 26.946]) bx(t, 0, y, 0, 3.573, 0.207, 3.573, nsSand, oldLime)
  bx(t, 0, 26.803, 0, 3.22, 0.239, 3.22, 0xccbba2, oldLime)
  for (let s of [-1, 1])
    for (let k of [-1, 1]) bx(t, s * 1.346, 27.119, k * 1.346, 0.174, 0.29, 0.189, 0xada28c, stone)
}
function departmentEntrance(F, w, j) {
  for (let s of [-1, 1]) {
    let g = Fwd(F, s * w * 0.223, -3.927)
    let ww = j === 5 ? 2.04 : 1.841,
      h = 2.599
    for (let k of [-1, 1]) bx(g, k * ww * 0.5, 1.417, 0, 0.11, 2.549, 0.179, nsWhite, stone)
    let arch = (u, v) => g((ww * 0.5 + 0.134 * v) * cos(PI * u), h + (0.664 + 0.136 * v) * sin(PI * u), 0.089)
    surface(22, 1, arch, oldLime, nsWhite)
    for (let h0 of [h, h + 0.083]) bx(g, 0, h0, 0.062, ww, 0.055, 0.107, 0x574535, wood)
    for (let k = -4; k <= 4; k++) {
      let X = k * ww * 0.1,
        H = h + sqrt(1 - (k * 0.2) ** 2) * 0.618
      bar(g, X, h, 0.063, X, H, 0.063, 0.0194, 0x715e43, shutter, 6)
    }
    for (let k = 0; k < 10; k++) rod(arch(k / 10, 0), arch((k + 1) / 10, 0), 0.032, 0x835b3a, shutter, 1, 7)
  }
}
function nansheng() {
  let saved = geometrySeed.seed
  geometrySeed.seed = 38364
  const radius = 24.8,
    delta = 0.199,
    origin = 1.146,
    arch = origin + 5.5 * delta
  let cx = bearings.anping.x - radius * sin(arch),
    cz = bearings.anping.z - radius * cos(arch)
  let F = (a) => frame(cx + sin(a) * radius, cz + cos(a) * radius, a),
    w = 2 * radius * Math.tan(delta / 2)
  for (let j = 0; j < 7; j++) {
    let no = j < 4 ? j : j === 4 ? 5 : j === 5 ? 6 : 7
    let f = F(origin + (j + 0.5) * delta),
      nf = Fwd(f, 0, -3),
      h = arcH + 3 * 4.018
    arcade(nf, w, no, true, 0.002)
    bankID(103, 'department')
    bx(
      f,
      0,
      (h + arcH) / 2,
      -5.04,
      w + 0.005,
      h - arcH,
      9.99,
      pick([0xddcba8, 0xd8c5a5, 0xe1ccae, 0xd8c8ab]),
      oldLime,
    )
    if (j !== 1 && j !== 6) departmentEntrance(f, w, j)
    for (let m = 0; m < 4; m++) {
      let y = arcH + m * 4.018
      if (!(j === 5 && (m === 2 || m === 3))) corniceRails(f, y, w, 0, m >= 2)
      if (m < 3) {
        if (j !== 5) {
          let W = m ? 2.552 : 2.736
          deptWindow(f, 0, y + (m ? 0.692 : 0.638), -0.043, W, m ? 2.981 : 2.669, m, j, m === 0)
          if (m) oldBalcony(f, y + 0.308, 0.871, 3.129, 0.863)
        }
        let x = w * 0.5
        bx(f, x, y + 1.983, 0.039, 0.281, 3.784, 0.34, nsWhite, oldLime)
        for (let t of [0.316, 3.48, 3.581]) bx(f, x, y + t, 0.182, 0.416, 0.089, 0.264, nsSand, grain)
        if (m <= 1) {
          hangingPearl(f, x, y + 3.402, 0.327)
          if (m === 0 && j % 2 === 0) source(f(x, y + 2.842, 0.815), 0xffd8aa, 2.414, 5.257, 'globe')
        } else {
          for (let s of [-1, 1]) bx(f, x + s * 0.102, y + 2.856, 0.218, 0.039, 1.512, 0.107, 0xa59373, stone)
          pilasterCap(f, x, y + 3.421, 0.173, 0.417, nsWhite)
        }
      }
    }
    bankID(104, 'crest')
    if (j !== 5) banister(f, 0, h + 0.067, 0.113, w, 16, nsWhite)
    if (j >= 1 && j <= 5) {
      let y = h + 0.078
      for (let m = 0; m < 2; m++) {
        let z = -1.733 - m * 1.027,
          hh = y + m * 3.316
        bx(f, 0, hh + 1.629, z - 4.766, w - 0.081, 3.357, 9.454, m ? nsWhite : nsSand, oldLime)
        for (let s of [-1, 1]) {
          let x = s * 1.064
          deptWindow(f, x, hh + 0.612, z, 1.445, 2.012, m + 3, j + 2, false, true)
          let xx = s * 2.149
          bx(f, xx, hh + 1.533, z + 0.161, 0.219, 2.927, 0.196, nsWhite, oldLime)
          pilasterCap(f, xx, hh + 2.698, z + 0.127, 0.288, nsWhite)
        }
        corniceRails(f, hh + 3.297, w - 0.345, z, true)
        banister(f, 0, hh + 3.398, z + 0.047, w - 0.31, 14, nsWhite)
      }
      if (j === 2) {
        bar(f, 0.05, h + 6.778, -3.879, 0.151, h + 11.224, -3.843, 0.035, 0x635544, metal, 7)
        for (let x of [-0.764, 0.764])
          bar(f, x, h + 6.603, -3.36, 0.137, h + 8.723, -3.816, 0.0084, 0x46433c, roadRail, 4)
      }
    }
    if (j === 5) {
      famousFront(f, w)
      cladTower(f)
    }
    if (j === 0) waterTower(f)
  }
  geometrySeed.seed = saved
}

export function buildDepartmentExterior() {
  nansheng()
}
