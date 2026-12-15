import { Fwd, PI, bx, cap, frame, grain, metal, stone } from '../core/geometry.js'
import { zinc } from '../../materials/roofscape.js'
import { oldLime } from './window-frame.js'

// Low relief is still geometry on both visible sides at rooftop height.
// Keep the skyline behind the side streets and away from Guoping's shop.
const shade = (n) => {
  const t = Math.sin(196.841 * n + 23.2518) * 4678.672
  return t - Math.floor(t)
}
export function apartment(f, depth, w, h, paint, cornice, k) {
  const levels = Math.max(3, Math.round(h / 3.33)),
    pitch = h / levels
  bx(f, 0, h * 0.5, -depth * 0.5, w, h, depth, paint, oldLime)
  const patina = [0x6b6c5a, 0x565954, 0x5d5046, 0x343d42, 0x737365]
  const head = Fwd(f, 0, -depth * 0.5)
  for (let side = 0; side < 4; side++) {
    const g = Fwd(head, 0, 0, side * PI * 0.5)
    const W = side % 2 ? depth : w,
      Z = (side % 2 ? w : depth) * 0.5
    if (side === 2) continue
    const bays = Math.max(2, Math.floor(W / 2.53))
    for (let r = 0; r < levels; r++) {
      const Y = h - (r + 0.505) * pitch
      if ((side === 0 || (side === 1 && k % 2)) && r % 2 === 0)
        bx(g, 0, Y - 1.077, Z, W + 0.12, 0.191, 0.611, 0x96907e, grain)
      for (let j = 0; j < bays; j++) {
        const x = W * ((j + 0.5) / bays - 0.5)
        const size = (W / bays) * 0.532
        const tint = patina[Math.floor(shade(k * 86 + j + 11 * r) * 5)]
        bx(g, x, Y, Z, size, 1.71, 0.158, tint, metal)
        if (side === 0) {
          bx(g, x, Y + 0.06, Z + 0.082, 0.069, 1.709, 0.049, 0x9c947f, grain)
          if ((j + r + k) % 4 === 1)
            bx(g, x, Y + 0.883, Z + 0.211, size + 0.416, 0.124, 0.639, 0x676e67, metal)
        }
      }
    }
    bx(g, 0, h + 0.187, Z, W + 0.095, 0.514, 0.211, cornice, grain)
    bx(g, 0, h + 0.476, Z, W + 0.175, 0.084, 0.291, 0x9a967c, stone)
  }
  const side = shade(k + 915) > 0.5 ? 1 : -1
  const rise = 1.915 + 0.976 * shade(k + 1753)
  bx(head, w * 0.192 * side, h + 0.5 * rise, -0.53, 3.754, rise, 3.484, paint, oldLime)
  bx(head, w * 0.192 * side, h + rise, -0.53, 4.11, 0.152, 3.776, 0xa9a189, stone)
  if (k % 3 === 0)
    cap(head, -side * 2, h, 1.191, -side * 2, h + 1.769, 1.191, 0.792, 0.792, 0x86847c, zinc, 13)
}
export function recedingBlock(j, a, d, h, col, capstone) {
  // The irregular building line is well inside the atmospheric falloff.
  const R = d + 2.7 + shade(j) * 12.7
  const f = frame(
    Math.sin(a) * R,
    Math.cos(a) * R,
    Math.round(a / 1.5708) * PI * 0.5 + PI + (shade(j + 5) - 0.5) * 0.27,
  )
  apartment(f, 8.2 + 3.8 * shade(j + 77), 11.3 + 3.216 * shade(j + 81), h * 0.663, col, capstone, j)
}
export function horizon() {
  const p = [0xbeb29c, 0xa3a091, 0xb3aa99, 0xbdb6a5, 0xc4b395]
  for (let j = 0; j < 68; j++) {
    let t = ((j + 0.573) * PI) / 34
    let r = 116 + shade(j + 719) * 23.69
    const x = Math.sin(t) * r,
      z = Math.cos(t) * r
    // Separate authored districts have their own surroundings.
    if ((x > 80 && z > -44 && z < 99) || (x < -37 && z > 90) || (z < -94 && Math.abs(x) < 23)) continue
    const f = frame(x, z, Math.round((t * 2) / PI) * PI * 0.5 + PI + 0.117)
    apartment(
      f,
      10.247,
      12.3 + 3.318 * shade(j + 774),
      12 + shade(j + 71) * 13.24,
      p[j % 5],
      0xd4c8b5,
      j + 173,
    )
  }
}
