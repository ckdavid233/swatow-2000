import { glide, mix, line, ramp, picture, sun, afterRain } from './optics.mjs'
import { poseHere } from '../../../src/shared/geography.js'

// The first shot traces the curb while looking straight down onto the
// octagon. Ease out of the plan view as the granite landing surfaces.
export function blueprint(t) {
  const s = glide(t)
  const a = -0.628 + 0.492 * s
  const radius = mix(5.771, 17.141, s)
  const height = mix(30.335, 15.819, s)
  const grow = mix(0.055, 0.273, s)
  const pose = [
    Math.sin(a) * radius,
    height,
    -Math.cos(a) * radius,
    0,
    mix(0.111, 3.684, s),
    0,
    mix(51.17, 58.042, s),
  ]
  return picture(pose, { ...sun, grow, tone: 1.0, exposure: 1.134, manualSun: 37, azimuth: 133 })
}
export function assembly(t) {
  const s = glide(t)
  const a = -0.224 + 0.599 * s,
    r = mix(22.681, 18.239, s)
  const pose = [
    r * Math.sin(a),
    mix(6.019, 1.414, s),
    -r * Math.cos(a),
    0,
    6.46 + 0.427 * Math.sin(s * Math.PI) - 0.411 * s,
    0,
    mix(57.49, 60.87, s),
  ]
  const grow = mix(0.278, 0.99995, s)
  const tone = 1 - ramp(0.431, 0.795, s)
  return picture(pose, {
    ...sun,
    manualSun: 26,
    azimuth: 132,
    grow,
    tone,
    wet: 0.954,
    bloom: 1.037,
    exposure: 1.159,
  })
}
export function emporium(t) {
  const s = glide(t)
  const pose = poseHere(
    'anping',
    ...line(
      [-1.501, 2.591, 27.189, -0.848, 11.112, 0.784, 65.81],
      [2.622, 1.615, 22.508, 0.036, 10.214, 0.726, 70.5],
      s,
    ),
  )
  return picture(pose, { ...sun, manualSun: 24.61, azimuth: 116, lights: 1.619, exposure: 1.141 }, 0.038)
}
export function rain(t) {
  const s = glide(t)
  const a = mix(0.234, 0.438, s),
    r = mix(17.659, 24.181, s)
  const pose = [
    r * Math.sin(a),
    mix(2.607, 0.809, s),
    -r * Math.cos(a),
    0,
    mix(6.431, 5.772, s),
    0,
    mix(57.946, 53.421, s),
  ]
  return picture(pose, { ...afterRain, rainOverride: 0.27, moon: 0.47 }, 0.052, 0.89)
}
