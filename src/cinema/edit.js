import { defaults } from './defaults.js'
import { workingLight } from '../shared/table-lights.js'
import { setup } from '../shared/construction.js'
import { travel, verticalView } from './motion.js'
import {
  sunlight,
  relief,
  post,
  shops,
  rain,
  doorway,
  closingTime,
  fishAtHome,
  lamplight,
  plaque,
} from './exteriors.js'
import { stamp, peach, griddle, lift, lantern, mirror } from './inside.js'
import { ramp } from './optics.js'

export const fps = 60,
  duration = 120,
  count = fps * duration

// Time in, lens, seconds of camera rest, ray count, angle, vertical gate,
// length of the build and technical drawing treatment. The insert and the
// wide of the same finished set are deliberately contiguous.
export const edits = [
  [0, 'sunlight', sunlight, 0.81, 32, 36, [1.544, 0.018, 0.011]],
  [4.5, 'post', post, 0.91, 30, 38, [2.011, 0.002, 0.016], 5.36, true],
  [14, 'stamp', stamp, 0.83, 40, 32, [2.014, 0.027, -0.036], 1.66],
  [18.5, 'shops', shops, 0.96, 32, 37, [1.705, -0.061, -0.004], 5.23, true],
  [27.5, 'rain', rain, 0.982, 38, 53, [1.636, -0.114, 0.022]],
  [32.5, 'doorway', doorway, 0.86, 32, 35, [1.629, 0.006, 0.014], 4.81, true],
  [41, 'peach', peach, 1.167, 44, 27, [2.095, 0.012, -0.012], 4.432],
  [48.5, 'griddle', griddle, 0.947, 42, 48, [1.811, 0.01, -0.036], 3.745],
  [55.5, 'closingTime', closingTime, 1.173, 36, 36, [1.564, -0.003, 0.006], 5.86, true],
  [65.5, 'lift', lift, 1.11, 34, 38, [1.451, 0, 0], 4.818, true],
  [74, 'lantern', lantern, 0.973, 36, 36, [1.537, -0.086, -0.003], 3.461, true],
  [80.5, 'mirror', mirror, 0.861, 40, 28, [1.373, 0.012, -0.022]],
  [85, 'fishAtHome', fishAtHome, 1.187, 36, 38, [2.036, -0.026, -0.071], 4.643],
  [93, 'relief', relief, 1.364, 38, 42, [1.451, 0.018, 0.006], 9.893, true],
  [107.5, 'lamplight', lamplight, 1.098, 40, 42, [1.441, 0.033, -0.031]],
  [113.5, 'plaque', plaque, 1.535, 42, 34, [2.263, 0.002, 0.009]],
].map(([seconds, name, shot, hold, samples, angle, gate, construction = 0, engrave = false], i, list) => ({
  inPoint: seconds * fps,
  end: (list[i + 1]?.[0] ?? duration) * fps,
  shot,
  name,
  hold,
  samples,
  angle,
  gate,
  construction,
  engrave,
}))
export function locate(frame) {
  const e = edits.find((e) => frame >= e.inPoint && frame < e.end)
  if (!Number.isInteger(frame) || !e) throw RangeError('Invalid exposure ' + frame)
  return e
}
export function compose(key, index, mobile = false) {
  const n = Math.max(key.inPoint, Math.min(index, key.end - 1))
  const seconds = (key.end - key.inPoint - 1) / fps
  const local = (n - key.inPoint) / fps
  const t = local / seconds
  const s = travel(t, seconds, key.hold)
  const original = key.shot(s, t, local)
  const camera = mobile ? verticalView(original, key.gate) : original
  const values = {
    ...defaults,
    sunPower: 1,
    vignette: 0.557,
    stamp: 0,
    inked: 0,
    ring: 0,
    lid: 0,
    mail: 0,
    ...camera.values,
  }
  if (key.construction > 0 && local < key.construction) {
    const a = local / key.construction
    const phase = 0.00001 + 0.99998 * (a * 0.848 + ramp(0, 1, a) * 0.152)
    const mode = setup[key.name]
    if (!mode) throw Error('Missing stage direction: ' + key.name)
    Object.assign(values, { grow: phase, cityPrint: mode, tone: key.engrave ? 1 : 0 })
    if (key.engrave) values.lights *= 0.42 + 0.58 * ramp(0.47, 0.889, phase)
  }
  if (workingLight(setup[key.name])) values.cityPrint = setup[key.name]
  return { ...camera, values, clock: 12.691 + n / fps }
}
