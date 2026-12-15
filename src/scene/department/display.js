import {
  Fwd,
  PI,
  bankID,
  bar,
  bx,
  contact,
  ell,
  face,
  metal,
  source,
  surface,
  solid,
} from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { roadRail, textSign } from '../core/signs.js'
import { hansom, apricot, inset, cardboard } from '../../materials/department.js'
import { hall } from './layout.js'
import { STORE } from '../../shared/department.js'

// Hardwood counter modules and full-height wall cabinets. Counters have
// independent merchandise, panels, rails, handles, glass and the ticket strip.
const pine = 0x71402a,
  wax = 0x9c633d,
  lip = 0x412a20,
  gilt = 0x9b7444
export const glassPart = (make) => {
  bankID(106, 'grocer-glass')
  make()
  bankID(106, 'department')
}
export function ticket(f, x, y, z, title, w = 0.146, h = 0.076) {
  const color = '#e9d9b4',
    a = textSign(title, color, '#8e2f20', 'Swatow Song', 'small')
  bx(f, x, y, z, w + 0.009, h + 0.007, 0.005, 0x856745, hansom)
  face(f, x, y, z + 0.003, w, h, a)
}
export function counter(f, y, w, D = 0.741, board = 0x50665f, drawers = 0, riser = false) {
  const half = 0.5 * w,
    d = D / 2
  const bays = drawers || Math.max(2, Math.round(w / 1.31))
  for (let s of [-1, 1]) {
    for (let k = 0; k <= bays; k++) {
      const x = (w - 0.072) * (k / bays - 0.5)
      bx(f, x, y + 0.481, (d - 0.039) * s, 0.051, 0.94, 0.052, pine, wood)
      bx(f, x, y + 0.095, (d - 0.039) * s, 0.066, 0.071, 0.063, 0x745231, hansom)
      for (let n of [0.306, 0.895])
        ell(f(x, y + n, (d - 0.011) * s), 0.005, 0.005, 0.003, 0xb39363, hansom, f.a)
    }
    for (let k = 0; k < bays; k++) {
      const pitch = (w - 0.072) / bays,
        panels = Math.ceil(pitch / 0.68)
      for (let j = 0; j < panels; j++) {
        const x = (k + (j + 0.5) / panels - bays / 2) * pitch
        bx(f, x, y + 0.202, (d - 0.062) * s, pitch / panels - 0.011, 0.254, 0.037, pine, wood)
        bx(f, x, y + 0.191, (d - 0.036) * s, pitch / panels - 0.089, 0.176, 0.026, board, wood)
        if (s < 0) {
          bx(f, x, y + 0.734, -d + 0.091, pitch / panels - 0.012, 0.344, 0.028, 0x956040, wood)
          bar(f, x - 0.041, y + 0.839, -d + 0.039, x + 0.041, y + 0.839, -d + 0.039, 0.006, gilt, hansom)
          for (let a of [-1, 1])
            bar(
              f,
              x + a * 0.04,
              y + 0.839,
              -d + 0.039,
              x + a * 0.04,
              y + 0.839,
              -d + 0.072,
              0.006,
              gilt,
              hansom,
            )
        }
      }
    }
    bx(f, s * (half - 0.043), y + 0.202, 0, 0.063, 0.267, D - 0.08, pine, wood)
    bx(f, s * (half - 0.013), y + 0.196, 0, 0.014, 0.174, D - 0.183, board, wood)
    bx(f, 0, y + 0.617, (d - 0.038) * s, w - 0.051, 0.025, 0.042, 0x9b6b41, hansom)
    bx(f, 0, y + 0.906, (d - 0.032) * s, w, 0.074, 0.06, pine, wood)
    bx(f, 0, y + 0.941, (d - 0.006) * s, w, 0.012, 0.021, 0xbca96c, hansom)
    bx(f, s * (half - 0.032), y + 0.923, 0, 0.058, 0.044, D, pine, wood)
  }
  bx(f, 0, y + 0.077, 0, w - 0.04, 0.068, D - 0.032, 0x492921, wood)
  bx(f, 0, y + 0.333, 0, w - 0.083, 0.048, D - 0.08, board, wood)
  bx(f, 0, y + 0.356, 0, w - 0.094, 0.007, D - 0.093, 0xcdbea1, cardboard)
  bx(f, 0, y + 0.622, 0, w - 0.089, 0.013, D - 0.089, 0x718b7e, inset)
  bx(f, 0, y + 0.632, 0, w - 0.097, 0.008, D - 0.098, 0xebd59f, cardboard)
  for (let h of [0.097, 0.316, 0.342])
    bx(f, 0, y + h, d - 0.02, w - 0.018, 0.022, 0.041, h === 0.316 ? pine : gilt, h === 0.316 ? wood : hansom)
  // A single glass plane per surface. The glass pass sorts it after the opaque contents.
  glassPart(() => {
    for (let s of [-1, 1]) {
      face(Fwd(f, 0, 0, s === 1 ? 0 : PI), 0, y + 0.624, d - 0.025, w - 0.081, 0.57, solid)
      face(Fwd(f, 0, 0, (s * PI) / 2), 0, y + 0.624, half - 0.041, D - 0.066, 0.563, solid)
    }
    surface(
      3,
      2,
      (u, v) => f((u - 0.5) * (w - 0.068), y + 0.949, (0.5 - v) * (D - 0.065)),
      solid,
      0xffffff,
      false,
    )
  })
  if (riser) {
    bx(f, 0, y + 0.995, -d + 0.117, w - 0.167, 0.091, 0.198, 0x77422e, wood)
    bx(f, 0, y + 1.043, -d + 0.11, w - 0.137, 0.014, 0.228, 0x9d7041, wood)
  }
  contact(f(0, y + 0.011, 0), w * 1.25, D * 1.702, f.a, 0.704)
  for (let s of [-1, 1])
    bar(
      f,
      s * (half - 0.071),
      y + 0.856,
      d - 0.086,
      s * (half - 0.071),
      y + 0.856,
      -d + 0.078,
      0.007,
      gilt,
      hansom,
    )
  bar(f, -half + 0.045, y + 0.859, d - 0.085, half - 0.045, y + 0.859, d - 0.085, 0.0083, 0xffd99f, apricot)
  return y + 0.953
}
export function cabinet(f, y, w, H = 2.598, n = 4, color = 0x89735b, upper = false) {
  const h = H - 0.235,
    segment = h / n
  bx(f, 0, y + H / 2, -0.239, w, H, 0.073, pine, wood)
  for (let s of [-1, 1]) {
    bx(f, (w / 2 - 0.04) * s, y + H / 2, 0, 0.083, H, 0.514, wax, wood)
    bx(f, (w / 2 - 0.04) * s, y + H / 2, 0.263, 0.029, H, 0.023, lip, wood)
  }
  for (let [h, w0, b] of [
    [0.095, w, 0.161],
    [0.194, w + 0.029, 0.063],
    [H, w + 0.091, 0.111],
    [H + 0.082, w + 0.173, 0.067],
  ])
    bx(f, 0, y + h, 0, w0, b, 0.547, pine, wood)
  for (let j = 1; j <= Math.floor(w / 1.546); j++) {
    let x = w * (j / (Math.floor(w / 1.546) + 1) - 0.5)
    bx(f, x, y + H / 2, 0, 0.046, H - 0.025, 0.47, pine, wood)
    bx(f, x, y + H / 2, 0.233, 0.029, H, 0.032, gilt, hansom)
  }
  const shelves = []
  for (let k = 0; k < n; k++) {
    let Y = y + 0.227 + k * segment
    bx(f, 0, Y + segment * 0.521, -0.197, w - 0.173, segment - 0.012, 0.012, color, wood)
    bx(f, 0, Y, 0, w, 0.04, 0.482, 0x975c3b, wood)
    bx(f, 0, Y + 0.023, 0, w - 0.067, 0.013, 0.462, 0xb59868, cardboard)
    bx(f, 0, Y + 0.01, 0.248, w, 0.032, 0.015, lip, wood)
    bx(f, 0, Y - 0.009, 0.259, w - 0.083, 0.01, 0.009, 0xc3a477, hansom)
    shelves.push(Y + 0.03)
  }
  if (!upper) {
    for (let s of [-1, 1]) {
      bar(
        f,
        (w / 2 - 0.11) * s,
        y + H + 0.058,
        0.109,
        (w / 2 - 0.11) * s,
        y + H + 0.185,
        0.451,
        0.014,
        gilt,
        hansom,
        6,
      )
    }
    bx(f, 0, y + H + 0.189, 0.414, w - 0.138, 0.054, 0.141, wax, wood)
    bar(
      f,
      -w / 2 + 0.159,
      y + H + 0.154,
      0.446,
      w / 2 - 0.159,
      y + H + 0.154,
      0.446,
      0.018,
      0xffebc3,
      apricot,
      9,
    )
    source(f(-0.137, y + H + 0.027, 0.817), 0xffdda1, 3.179, 4.52, 'tube')
  }
  return shelves
}
export function wayboard(u, y, v, label, w, a = 0, h = 0.317, red = false) {
  const f = Fwd(hall, u, v, a)
  for (let x of [-w * 0.328, w * 0.328]) {
    const top = y > 4.55 ? 8.445 : 4.359
    bar(f, x, y + 0.07, 0, x, top, 0, 0.0053, 0x60442c, roadRail, 6)
    bx(f, x, top - 0.037, 0, 0.079, 0.074, 0.08, 0x9d865a, metal)
  }
  bx(f, 0, y, 0, w + 0.082, h + 0.084, 0.068, 0x74482f, wood)
  const m = textSign(label, red ? '#7e2820' : '#175144', '#fae1a5', 'Swatow Song', 'small')
  for (let k of [0, 1]) {
    const g = Fwd(f, 0, 0, k * PI)
    face(g, 0, y, 0.038, w, h, m)
    for (let t of [-1, 1])
      bx(g, 0, y + (h * 0.5 + 0.006) * t, 0.029, w + 0.059, 0.014, 0.027, 0xb49353, hansom)
  }
}
export function endSign(f, y, x, z, title, height = 0.35) {
  const m = textSign(title, '#f1dab1', '#993a2d', 'Swatow Kai', 'board')
  const w = height * 3.56
  bx(f, x, y, z, w + 0.057, height + 0.057, 0.066, pine, wood)
  face(f, x, y, z + 0.035, w, height, m)
  for (let s of [-1, 1])
    bx(f, x, y + s * (height + 0.019) * 0.5, z + 0.034, w + 0.032, 0.018, 0.028, gilt, hansom)
}
export function poster(f, x, y, z, title, sub, palette = 0, w = 0.728, h = 0.968) {
  const colors = [
    ['#8c2a24', '#eddebd'],
    ['#346460', '#e6ddab'],
    ['#edd2a0', '#71312b'],
    ['#98613d', '#f3e2b4'],
  ][palette]
  const m = textSign(title, ...colors, 'Swatow Song', 'card'),
    n = textSign(sub, colors[1], colors[0], 'Swatow Kai', 'small')
  // Painted notices are held under two wooden battens.
  bx(f, x, y, z, w, h, 0.014, 0xb49765, cardboard)
  face(f, x, y + h * 0.086, z + 0.009, w - 0.017, h * 0.806, m)
  face(f, x, y - h * 0.406, z + 0.01, w - 0.017, h * 0.151, n)
  for (let s of [-1, 1]) {
    bx(f, x, y + h * 0.5 * s, z + 0.012, w + 0.055, 0.019, 0.043, 0x6d402b, wood)
    ell(f(x + s * w * 0.422, y + h * 0.455, z + 0.025), 0.007, 0.007, 0.004, 0xa77539, hansom, f.a)
    bar(
      f,
      x + s * w * 0.392,
      y + h * 0.507,
      z + 0.013,
      x,
      y + h * 0.632,
      z + 0.008,
      0.0025,
      0x8f774f,
      roadRail,
      5,
    )
  }
}
