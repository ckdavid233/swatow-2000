import { Fwd, bx, cap, surface } from '../core/geometry.js'
import { STAIR as d } from '../../shared/department.js'
import { blossom } from '../../materials/blossom.js'
import { oldLime } from '../architecture/window-frame.js'

// Glazed strip on the stationary landing and both sloping flights. Keep the
// square transfers vertical, even where the cuts follow the staircase.
export function wallFrieze(g, s, edge, u, length) {
  const datum = d.high + 0.002,
    pitch = 0.162,
    thick = 0.0187
  const strip = (w, start, count, position, col, flip = 1) => {
    surface(
      Math.max(6, Math.ceil(w / 0.126)),
      5,
      (q, v) => position(flip < 0 ? 1 - q : q, v),
      blossom,
      col,
      true,
      (q, v) => [(start + w * (flip < 0 ? 1 - q : q)) / (2 * pitch), v * count * 0.5],
    )
  }
  const h = 2 * pitch,
    lo = 4 * pitch + 0.0018
  const band = (v) => datum + lo + (h - 0.004) * v
  const size = d.half - edge
  strip(size, 0, 2, (q, v) => g(s * (edge + q * size), band(v), 0.0806), 0xfceece, s)
  strip(length, size, 2, (q, v) => g(u - s * thick, band(v), 0.078 + length * q), 0xeeddbc, s)
  const run = d.foot - d.landing
  const point = (q, v) => {
    const f = s < 0 ? q : q * Math.min(1, (4.532 - band(v)) / d.rise)
    return g(u - s * thick, band(v) + s * d.rise * f, d.landing - d.mirrorZ + f * run)
  }
  // Horizontal grout under the flowers and a narrow bullnose bead below it.
  for (const [h0, dy, dep, c] of [
    [0.641, 0.018, 0.046, 0x426456],
    [0.63, 0.009, 0.049, 0xdfcfac],
  ]) {
    bx(g, s * (edge + size * 0.5), datum + h0, 0.061, size, dy, dep, c, oldLime)
    bx(g, u, datum + h0, 0.078 + length / 2, dep, dy, length, c, oldLime)
    surface(
      18,
      1,
      (q, v) => {
        const y = datum + h0 + dy * (v - 0.5)
        const k = s < 0 ? q : q * Math.min(1, (4.53 - y) / d.rise)
        return g(u - s * dep * 0.5, y + s * d.rise * k, d.landing - d.mirrorZ + k * run)
      },
      oldLime,
      c,
    )
  }
  surface(
    32,
    8,
    (q, v) => point(s < 0 ? 1 - q : q, v),
    blossom,
    0xf4e6ca,
    true,
    (q, v, p) => {
      const [, z] = g.local(p.x, p.z)
      return [(size + z - 0.078) / (2 * pitch), v]
    },
  )
}

// Shallow relief rather than a flat ornament. Each leaf lifts out of the
// plaster on a curved section and catches the light from the shop windows.
export function plasterwork(f, w, y) {
  const tint = 0xe1d3b6,
    shadow = 0xaea082
  const leaf = (g, x, h, angle, L, breadth, bow, bulge) => {
    const ax = Math.cos(angle),
      ay = Math.sin(angle)
    surface(
      6,
      4,
      (q, k) => {
        const scale = Math.max(0.003, Math.sin(Math.PI * q))
        const v = 2 * k - 1,
          t = breadth * v * scale + bow * scale
        const z = 0.124 + bulge * scale ** 0.62 * (1 - 0.76 * Math.abs(v)) + 0.005 * scale
        return g(x + q * L * ax - t * ay, h + q * L * ay + t * ax, z)
      },
      oldLime,
      tint,
    )
  }
  for (let side of [0, Math.PI]) {
    const g = Fwd(f, 0, 0, side)
    for (const v of [0.045, 0.204]) bx(g, 0, y - v, 0.132, w - 0.06, 0.012, 0.016, shadow, oldLime)
    const center = y - 0.124
    const offsets = w > 6 ? [0, -0.29 * w, 0.29 * w] : [0]
    for (const x of offsets) {
      for (let j = 0; j < 8; j++) leaf(g, x, center, (Math.PI * j) / 4, 0.078, 0.014, 0.012, 0.027)
      cap(g, x, center, 0.129, x, center, 0.164, 0.038, 0.022, tint, oldLime, 14)
      for (let s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const a = s > 0 ? 0 : Math.PI
          leaf(g, x + s * (0.068 + 0.109 * k), center - 0.009, a + s * 0.19, 0.164, 0.022, s * 0.033, 0.022)
          leaf(g, x + s * (0.128 + 0.102 * k), center + 0.001, a - s * 0.26, 0.128, 0.018, -s * 0.026, 0.021)
        }
        cap(g, x + s * 0.509, center, 0.126, x + s * 0.509, center, 0.149, 0.025, 0.015, tint, oldLime, 8)
      }
    }
    for (const t of [-1, 1]) {
      const x = t * (w * 0.5 - 0.578)
      for (const s of [-1, 1])
        leaf(g, x, center, s * 0.17 + (t > 0 ? Math.PI : 0), 0.257, 0.026, s * 0.028, 0.019)
    }
  }
}
