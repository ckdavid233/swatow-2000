import { defaults } from '../../src/cinema/defaults.js'
export { defaults }
import { blueprint, assembly, emporium, rain } from './shots/square.mjs'
import { lobby, lift, landing, mirror, clockwork } from './shots/hall.mjs'
import { guoping, skimmer, stock, noodles, storefront, turn, dip } from './shots/kitchens.mjs'

export const fps = 30,
  count = 900
// In points in whole frames. Angle is relative to one output frame.
// The held food shots have a narrower shutter than a general camera movement.
export const edits = [
  [0, blueprint, 32, 104],
  [44, assembly, 36, 116],
  [171, emporium, 32, 132],
  [230, lobby, 36, 128],
  [280, lift, 32, 151],
  [321, landing, 36, 131],
  [356, mirror, 32, 117],
  [398, guoping, 32, 129],
  [440, skimmer, 48, 115],
  [493, stock, 44, 132],
  [528, noodles, 52, 134],
  [588, storefront, 34, 114],
  [628, turn, 52, 101],
  [674, dip, 52, 128],
  [749, clockwork, 40, 121],
  [823, rain, 40, 144],
].map(([inPoint, shot, samples, angle], i, list) => ({
  inPoint,
  end: list[i + 1]?.[0] ?? count,
  shot,
  samples,
  angle,
  name: shot.name,
}))

export function locate(i) {
  const key = edits.find((k) => i >= k.inPoint && i < k.end)
  if (!key) throw new RangeError('Frame outside edit')
  return key
}
export function view(key, i) {
  let t = (Math.min(key.end - 0.00001, Math.max(key.inPoint, i)) - key.inPoint) / (key.end - key.inPoint)
  const { pose, values, aperture } = key.shot(t)
  const clock = 5.81 + i / fps
  return { pose, values: { ...defaults, ...values }, clock, aperture }
}
