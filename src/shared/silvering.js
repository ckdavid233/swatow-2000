// The half-landing and the recessed glass are attested. The dimensions
// and the exact rolled profile of the glass are a reconstruction in metres.
// Coordinates run across and up from the centre of one full-length sheet.
import { STAIR, STORE, fromHall } from './department.js'
export const glass = Object.freeze({
  center: fromHall(STAIR.x, STAIR.mirrorY, STAIR.mirrorZ),
  across: [Math.cos(STORE.yaw), 0, -Math.sin(STORE.yaw)],
  front: [Math.sin(STORE.yaw), 0, Math.cos(STORE.yaw)],
  width: STAIR.mirrorWidth,
  height: STAIR.mirrorHeight,
  wave: 0.044,
  freq: (2 * Math.PI) / STAIR.mirrorHeight,
  phase: -0.094,
  bow: 0.029,
  waist: 0.124,
  landing: STAIR.mirrorY - STAIR.high,
  flight: STAIR.landing + 0.299 - STAIR.mirrorZ,
  half: STAIR.half - 0.04,
})
export function silverDepth(x, y) {
  const g = glass,
    phase = g.freq * (y + g.phase)
  // A long convex zone above the waist and a concave one below.
  return g.wave * Math.sin(phase) + (g.waist * y - g.bow) * x * x
}
export function silverSlope(x, y) {
  const g = glass,
    phase = g.freq * (y + g.phase)
  return [2 * (g.waist * y - g.bow) * x, g.freq * g.wave * Math.cos(phase) + g.waist * x * x]
}

// The atlas is independent of screen edges. It looks back into the shop from
// the eye reflected in the mean plane. A tilted / off-centre observer uses
// an asymmetric frustum; the extra border contains bent rays near the rim.
export function boundsForGlass(u, y, v) {
  const d = Math.max(0.29, v - STAIR.mirrorZ)
  const cx = (STAIR.x - u) / d,
    cy = (STAIR.mirrorY - y) / d
  return [
    cx,
    cy,
    1 / (0.704 / d + 0.316 + 0.284 * Math.abs(cx)),
    1 / (1.053 / d + 0.355 + 0.251 * Math.abs(cy)),
  ]
}
export function projectionForGlass(eye, bounds) {
  const { across: right, front: depth, center } = glass,
    up = [0, 1, 0]
  const [x, y, w, h] = bounds
  const distance = depth[0] * (eye.x - center[0]) + depth[2] * (eye.z - center[2])
  const reflected = [eye.x - 2 * distance * depth[0], eye.y, eye.z - 2 * distance * depth[2]]
  function axis(basis, off, scale, add = 0) {
    const row = basis.map((c, i) => (c - off * depth[i]) * scale)
    return [...row, add - row.reduce((s, v, i) => s + v * reflected[i], 0)]
  }
  const a = 0.058,
    b = 84,
    k = b / (b - a)
  return [...axis(right, x, w), ...axis(up, y, h), ...axis(depth, 0, k, -k * a), ...axis(depth, 0, 1)]
}
