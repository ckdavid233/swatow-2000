// Compose directly in the 9:16 sensor gate. Each entry specifies the height
// of the new field, and a target offset in fractions of the original gate.
// Interpolation takes place in the original camera's right/up plane.
import { edits, view, locate } from './edit.mjs'
import { exposure } from '../lens.mjs'
import { mix, glide } from '../shots/optics.mjs'
const gate = {
  fiveStreets: [
    [1.45, 0, 0],
    [1.31, 0, 0],
  ],
  colonnade: [
    [1.67, -0.036, 0],
    [1.61, -0.117, 0],
  ],
  outgoingMail: [
    [1.86, 0.038, 0],
    [1.75, 0, 0],
  ],
  piaoxiang: [
    [1.77, -0.006, 0.054],
    [1.26, 0, 0.005],
  ],
  peach: [
    [2.32, 0.018, -0.068],
    [1.93, -0.045, -0.042],
  ],
  griddle: [
    [1.73, 0, 0.01],
    [1.55, 0, 0.043],
  ],
  aixi: [
    [1.69, -0.059, 0.009],
    [1.72, -0.063, 0.003],
  ],
  underEaves: [
    [1.44, 0, 0],
    [1.35, 0, 0],
  ],
  counters: [
    [1.48, 0.021, 0.025],
    [1.5, -0.069, 0.012],
  ],
  paperCarp: [
    [1.51, -0.036, 0.009],
    [1.59, -0.119, 0.003],
  ],
  glass: [
    [1.27, 0.03, -0.032],
    [1.49, -0.019, -0.015],
  ],
  windowLight: [
    [1.53, -0.148, -0.03],
    [1.94, -0.054, -0.164],
  ],
  nightfall: [
    [1.34, 0, 0],
    [1.55, 0, 0.013],
  ],
}
const radians = Math.PI / 180
export function vertical(key, i) {
  const take = view(key, i)
  const [a, b] = gate[key.name],
    s = glide(Math.min(1, Math.max(0, (i - key.inPoint) / (key.end - key.inPoint - 1))))
  const [factor, x, y] = a.map((v, j) => mix(v, b[j], s))
  const [u, v, w, U, V, W, f] = take.pose
  const dist = Math.hypot(U - u, V - v, W - w)
  const angle = Math.atan2(U - u, w - W)
  const ca = Math.cos(angle),
    sa = Math.sin(angle),
    st = (V - v) / dist,
    ct = Math.sqrt(1 - st * st)
  const tan = Math.tan(0.5 * f * radians)
  const dx = (dist * tan * 2 * x * 16) / 9,
    dy = dist * tan * 2 * y
  const compensation = 0.84 + (0.16 * (9 / 16)) / 1.15
  take.pose = [
    u,
    v,
    w,
    U + ca * dx - sa * st * dy,
    V + ct * dy,
    W + sa * dx + ca * st * dy,
    (2 * Math.atan(factor * compensation * tan)) / radians,
  ]
  return take
}
if (process.argv[1] && /portrait\.mjs$/i.test(process.argv[1])) {
  const [mode, height, samples, frames, width] = process.argv.slice(2)
  if (mode === 'cuts') console.log(JSON.stringify(edits))
  else {
    if (+width * 16 !== +height * 9) throw new RangeError('The mobile gate must be 9:16')
    const order = frames.split(',').map(Number)
    const list = order.map((frame, i) => {
      const take = exposure(frame, +height, +samples, locate(frame), vertical, +width / +height)
      if (frame !== order[i - 1] + 1) take.cut = true
      return take
    })
    console.log(JSON.stringify(list))
  }
}
