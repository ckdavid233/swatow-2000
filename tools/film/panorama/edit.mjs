import { defaults } from '../timeline.mjs'
import { fiveStreets, colonnade, outgoingMail, underEaves, nightfall } from './square.mjs'
import { piaoxiang, peach, griddle, aixi, counters, paperCarp, glass, windowLight } from './interiors.mjs'

export const fps = 60,
  count = fps * 30
export const edits = [
  [0, fiveStreets, 28, 162],
  [390, colonnade, 32, 153],
  [472, outgoingMail, 30, 157],
  [562, piaoxiang, 30, 142],
  [635, peach, 52, 125],
  [736, griddle, 48, 132],
  [824, aixi, 44, 124],
  [922, underEaves, 32, 164],
  [1014, counters, 32, 149],
  [1156, paperCarp, 40, 137],
  [1297, glass, 48, 141],
  [1419, windowLight, 44, 132],
  [1585, nightfall, 36, 157],
].map(([inPoint, shot, samples, angle], i, list) => ({
  inPoint,
  end: list[i + 1]?.[0] ?? count,
  name: shot.name,
  shot,
  samples,
  angle,
}))
export function locate(frame) {
  const k = edits.find((e) => frame >= e.inPoint && frame < e.end)
  if (!k) throw new RangeError('Outside the landscape edit')
  return k
}
export function view(key, i) {
  const t = Math.max(0, Math.min(1, (i - key.inPoint) / (key.end - key.inPoint - 1)))
  const { pose, values, aperture } = key.shot(t)
  return {
    pose,
    aperture,
    values: { ...defaults, stamp: 0, inked: 0, mail: 0, ring: 0, lid: 0, vignette: 0.731, ...values },
    clock: 9.753 + i / fps,
  }
}
