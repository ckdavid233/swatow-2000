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

export const defaults = {
  weather: 0,
  wind: 0.74,
  shade: 1,
  mist: 1,
  flightTime: 0,
  glow: 0.49,
  exposure: 1.13,
  stage: 0,
  wet: 1,
  lights: 1,
  bloom: 1,
  rainOverride: 0,
  manualSun: null,
  azimuth: null,
  changeSky: 0,
  arrivalSky: 3,
  moon: 0,
  focus: 0,
  iris: 0,
  cinema: 1,
  grow: 0,
  tone: 0,
  liftBottom: 0,
  liftHeight: 0,
  liftTop: 0,
  liftLit: 0,
  liftCall: 0,
  cityPrint: 0,
  vignette: 1,
  tray: 0,
  toy: 0,
  pan: 0,
  cook: 0,
  noodles: 0,
  drain: 0,
  pickup: 0,
  pinch: 0,
  reach: 0,
  dunk: 0,
  condiment: 0,
  drip: 0,
}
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
