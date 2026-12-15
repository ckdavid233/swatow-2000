import { cap, bx, solid, metal, grain } from '../core/geometry.js'

export function tin(f, x, y, z, h, r0, c, brand = false) {
  cap(f, x, y, z, x, y + h, z, r0, r0, c, solid, 12)
  for (let t of [0.01, h - 0.015])
    cap(f, x, y + t, z, x, y + t + 0.014, z, r0 + 0.004, r0 + 0.004, 0xd2ac71, metal, 12)
  if (brand) bx(f, x, y + h * 0.536, z + r0, 0.089, 0.103, 0.006, 0xe9c587, grain)
}
