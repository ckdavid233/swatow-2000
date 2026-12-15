import { Fwd, bar, bx, cap, metal, grain, stone, rod, range, pick, surface } from '../core/geometry.js'
import { pantile, screed, tin, zinc } from '../../materials/roofscape.js'
import { roadRail } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { oldLime } from './window-frame.js'

// Register complete roofs at the same time as the facade. Dressing is done
// after the last street, with an independent seed, to leave shop stock intact.
export const terraces = []
const clay = [0x766e63, 0x706f69, 0x817873, 0x726557, 0x6a685e, 0x655f59, 0x8e6d55, 0x95867a, 0x755147]
const mortar = [0xb2a997, 0xa69780, 0xafa48c, 0x978d7a, 0xac9e85, 0xbdb4a3, 0x948e80]
const sheet = [0x687777, 0x736b5c, 0x967b64, 0x536869, 0x817b6b, 0x817263]
const iron = 0x524c40,
  edge = 0x958975
export function terrace(f, x, h, z, w, d, close = true) {
  surface(
    close ? 5 : 1,
    close ? 8 : 1,
    (u, v) => f(x + (u - 0.5) * w, h, z + (0.5 - v) * d),
    screed,
    pick(mortar),
    true,
    (u, v) => [w * u, d * v],
  )
}
// Ridge along x with two independently lit pitches and full-height end pieces.
export function gable(f, x, y, z, w, d, lift, close = false, paint = 0xc1b59c) {
  const c = pick(clay),
    h = y + lift
  const roof = Fwd(f, x, z)
  for (let s of [-1, 1]) {
    const len = Math.hypot(d * 0.5, lift)
    surface(
      close ? 6 : 1,
      close ? 5 : 1,
      (u, v) => roof(s * (u - 0.5) * (w + 0.096), y + 0.029 + v * lift, s * (1 - v) * (d * 0.5 + 0.111)),
      pantile,
      c,
      true,
      (u, v) => [w * u, v * len],
    )
    surface(
      2,
      1,
      (u, v) =>
        roof(
          s * (w * 0.5 - 0.009),
          y - 0.02 + v * (0.04 + lift * (1 - 2 * Math.abs(u - 0.5))),
          (u - 0.5) * d,
        ),
      oldLime,
      paint,
    )
    bx(roof, 0, y - 0.016, (s * d) / 2, w + 0.112, 0.097, 0.164, edge, grain)
    for (let t of [-1, 1]) {
      const X = s * (w * 0.5 - 0.039)
      bar(roof, X, h + 0.035, 0, X, y + 0.031, t * (d * 0.5 + 0.069), 0.068, edge, stone, 6)
    }
    if (close) {
      const count = Math.floor(w / 0.174)
      for (let i = 0; i < count; i++) {
        const a = i * 0.174 - w * 0.5 + 0.073
        // Round clay drip tile in front of the load bearing wall.
        bar(
          roof,
          a,
          y + 0.048,
          s * (d / 2 + 0.12),
          a,
          y + 0.145,
          s * (d / 2 - 0.179),
          0.043,
          0x675748,
          stone,
          7,
        )
      }
    }
  }
  bx(roof, 0, h + 0.054, 0, w + 0.165, 0.149, 0.167, 0x605246, stone)
  bar(roof, -w * 0.5 - 0.118, h + 0.149, 0, w * 0.5 + 0.118, h + 0.149, 0, 0.063, edge, grain, 8)
}
function battery(f, x, h, z, bend) {
  const t = Fwd(f, x, z, bend)
  const mast = 2.69 + range(0.03, 0.94)
  bar(t, 0, h - 0.09, 0, 0, h + mast + 0.064, 0, 0.0224, 0x695f53, metal, 7)
  bar(t, 0, h + mast - 0.041, -0.798, 0, h + mast - 0.041, 0.987, 0.0179, 0x8d8c81, zinc, 6)
  for (let k = 0; k < 9; k++) {
    const Z = k * 0.206 - 0.751,
      width = 0.436 - 0.023 * k
    bar(t, -width, h + mast, Z, width, h + mast, Z, 0.0112, 0xa39c8d, zinc, 5)
  }
  for (let u of [-0.26, 0.26]) bar(t, u, h + 0.016, 0.15, 0, h + 0.627, 0, 0.0131, iron, roadRail, 6)
  for (let i = 0; i < 10; i++) {
    const path = (t0) => t(Math.sin(t0 * 6.28) * 0.027, h + (1 - t0) * (mast - 0.08), -0.48 * t0 ** 2)
    rod(path(i / 10), path((i + 1) / 10), 0.006, 0x2f2924, roadRail, 1, 5)
  }
}
function cistern(f, x, y, z) {
  const g = Fwd(f, x, z),
    R = range(0.488, 0.668)
  const H = 1.48 + range(-0.291, 0.279)
  const low = y + 0.424
  for (let s of [-1, 1]) {
    bx(g, s * R * 0.59, y + 0.204, 0, 0.152, 0.413, 1.921 * R, 0x766e62, stone)
    bx(g, 0, y + 0.404, s * R * 0.541, 2.104 * R, 0.065, 0.104, iron, roadRail)
  }
  const top = low + H
  const patina = pick([0xb6b2a7, 0x979589, 0xb8b5a9, 0x9fa096])
  cap(g, 0, low, 0, 0, top, 0, R, R, patina, zinc, 22)
  cap(g, 0, top - 0.004, 0, 0, top + 0.093, 0, R + 0.014, R * 0.679, patina, zinc, 22)
  cap(g, 0, top + 0.077, 0, 0, top + 0.147, 0, R * 0.406, R * 0.405, iron, metal, 18)
  for (let i = 0; i < 6; i++) {
    let h = low + (H * i) / 5
    cap(g, 0, h - 0.014, 0, 0, h + 0.014, 0, R + 0.018, R + 0.018, 0x908f84, zinc, 22)
  }
  const pipe = (x, y, z, X, Y, Z, r = 0.027) => bar(g, x, y, z, X, Y, Z, r, 0x6d766a, metal, 8)
  pipe(R - 0.134, top + 0.176, 0, R + 0.173, top + 0.176, 0)
  pipe(R - 0.134, top - 0.023, 0, R - 0.134, top + 0.176, 0)
  pipe(R + 0.173, y + 0.064, 0, R + 0.173, top + 0.176, 0)
  pipe(R + 0.173, y + 0.064, 0, R + 0.173, y + 0.064, 0.879)
  pipe(R + 0.173, y - 0.042, 0.879, R + 0.173, y + 0.064, 0.879)
}
function roofDoor(t, x, y, z, w, d) {
  const g = Fwd(t, x, z),
    H = range(1.961, 2.471),
    capTone = pick(mortar)
  bx(g, 0, y + 0.5 * H, 0, w, H, d, pick([0xd6c8ad, 0xb7af98, 0xb9a583, 0x9a9276]), oldLime)
  const front = d * 0.5
  bx(g, -0.168, y + 0.911, front, 0.85, 1.822, 0.073, 0x4b392b, wood)
  for (let i = 0; i < 5; i++)
    bx(g, -0.168 + 0.143 * (i - 2), y + 0.85, front + 0.034, 0.135, 1.571, 0.034, 0x71533b, wood)
  for (let i = 0; i < 4; i++)
    bx(g, -0.168, y + 1.713 + 0.065 * i, front + 0.044, 0.763, 0.034, 0.035, 0x483f35, metal)
  bx(g, 0, y + H + 0.012, 0, w + 0.207, 0.129, d + 0.216, capTone, grain)
  terrace(g, 0, y + H + 0.082, 0, w + 0.19, d + 0.183, false)
}
function leanTo(f, x, y, z, w, d) {
  const tint = pick(sheet),
    rise = d * range(0.176, 0.299)
  surface(
    6,
    3,
    (u, v) => f(x + w * (u - 0.5), y + v * rise, z + d * (0.5 - v)),
    tin,
    tint,
    true,
    (u, v) => [u * w, v * d],
  )
  for (let s of [-1, 1]) {
    let X = x + s * (w * 0.5 - 0.143)
    bar(f, X, y + rise - 0.05, z - d * 0.5, X, y - 0.058, z + d * 0.5, 0.036, 0x594735, wood, 6)
    for (let t of [-1, 1]) {
      const Z = z + t * (d * 0.5 - 0.159),
        L = y + (t < 0 ? rise - 0.068 : -0.016)
      bar(f, X, L, Z, X, y - 2.17, Z, 0.034, iron, metal, 7)
    }
  }
  bx(f, x, y - 0.049, z + d * 0.5, w + 0.018, 0.097, 0.059, 0x695746, metal)
}
function aperture(f, x, y, z, w, d) {
  const g = Fwd(f, x, z)
  bx(g, 0, y + 0.093, 0, w, 0.219, d, 0x796b55, stone)
  bx(g, 0, y + 0.207, 0, w - 0.119, 0.019, d - 0.129, 0x434742, metal)
  for (let i = 0; i < 4; i++) {
    bx(g, 0, y + 0.224, (d - 0.091) * (i / 3 - 0.5), w - 0.038, 0.036, 0.042, 0x9a8a70, metal)
  }
  bx(g, 0, y + 0.23, 0, 0.034, 0.041, d - 0.04, 0x796146, metal)
}
export function dressTerraces() {
  for (const { f, w, y } of terraces) {
    const { x, z } = f(0, 0, -2)
    const near = Math.hypot(x, z) < 53.5
    const small = w < 3.52
    const tint = pick(mortar),
      W = w - 0.139
    const H = y + 0.014
    // Party walls split contiguous bays and hide the actual steps in roof levels.
    terrace(f, 0, H + range(0, 0.009), -2, w - 0.015, 9.762, near)
    const parapet = range(0.389, 0.719)
    for (let s of [-1, 1]) {
      bx(f, s * (w / 2 - 0.071), y + parapet / 2, -2.008, 0.141, parapet, 9.621, tint, oldLime)
      bx(f, s * (w / 2 - 0.071), y + parapet, -2.008, 0.172, 0.069, 9.689, edge, grain)
    }
    bx(f, 0, y + 0.309, -6.921, w, 0.643, 0.152, tint, oldLime)
    bx(f, 0, y + 0.627, -6.921, w + 0.055, 0.072, 0.209, edge, grain)
    if (small) continue
    const kind = range(0, 1)
    if (kind < 0.29) {
      gable(f, 0, H + 0.038, -2.054, W - 0.208, range(5.784, 8.111), range(0.854, 1.426), near, tint)
    } else {
      const side = range(0, 1) > 0.5 ? -1 : 1,
        offset = side * Math.min(w * 0.202, 1.706)
      const hut = kind < 0.718,
        roofY = H + 0.013
      if (hut) roofDoor(f, offset, H, -4.627, Math.min(W * 0.509, 2.573), range(2.202, 3.169))
      if (near && range(0, 1) < 0.347) cistern(f, -offset, roofY, range(-5.441, -3.346))
      if (near && kind >= 0.773) {
        leanTo(f, 0, H + 2.099, -4.582, Math.min(4.672, W - 0.39), range(2.652, 3.514))
      }
      if (near && range(0, 1) < 0.307) battery(f, offset, H, 1.195, range(-1.63, 1.63))
      if (range(0, 1) < 0.438) aperture(f, -offset, H, -0.616, 1.19, 1.794)
    }
  }
}
