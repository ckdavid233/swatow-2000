import { stallPose, atTable } from '../../../src/shared/food-streets.js'
import { drainAt, flipAt } from '../../../src/gameplay/cooking.js'
import { serveAt } from '../../../src/gameplay/dining.js'
import { glide, line, mix, ramp, picture, sun, shop, food, afterRain } from './optics.mjs'
const counter = (...p) => stallPose('aixi', ...p)
const noodle = (...p) => atTable('aixi', ...p)
const wok = (...p) => stallPose('shangping', ...p)
const plate = (...p) => atTable('shangping', ...p)
export function guoping(t) {
  const s = glide(t)
  const pose = counter(
    ...line(
      [-1.821, 1.751, 9.288, 0.377, 2.568, 0.34, 73.754],
      [0.511, 1.426, 6.271, 0.72, 2.318, 0.23, 76.71],
      s,
    ),
  )
  return picture(pose, { ...sun, arrivalSky: 3, changeSky: 0.264, lights: 1.351, exposure: 1.218 }, 0.04)
}
export function skimmer(t) {
  const s = glide(t),
    action = drainAt(0.019 + 1.75 * t)
  const lift = action.noodles
  const pose = counter(
    ...line(
      [-1.889, 1.551, -0.52, -1.624, 1.101, -1.195, 45.883],
      [-1.621, 1.48, -0.733, -1.61, 1.128, -1.181, 49.26],
      s,
    ),
  )
  pose[4] += 0.169 * lift
  return picture(pose, { ...food, ...action }, 0.0075, 1 - 0.065 * lift)
}
export function stock(t) {
  const s = glide(t)
  const pose = noodle(
    ...line(
      [-0.309, 0.702, 0.11, -0.034, 0.055, 0.009, 48.94],
      [-0.218, 0.673, 0.076, -0.041, 0.062, 0.004, 47.514],
      s,
    ),
  )
  return picture(pose, { ...food, exposure: 1.216 }, 0.0031)
}
export function noodles(t) {
  const s = glide(t),
    dt = 1.172 + 1.721 * t,
    action = serveAt('tasteNoodles', dt),
    lift = action.pickup
  const pose = noodle(
    ...line(
      [-0.104, 0.301, 0.338, -0.074, 0.084, 0.052, 49.227],
      [-0.033, 0.239, 0.358, -0.034, 0.098, 0.055, 50.81],
      s,
    ),
  )
  pose[4] += 0.048 * lift
  return picture(pose, { ...food, ...action }, 0.00335, 0.971 - 0.069 * lift)
}
export function storefront(t) {
  const s = glide(t)
  const pose = wok(
    ...line(
      [1.937, 1.658, 10.31, -0.16, 2.404, 1.66, 72.521],
      [-0.551, 1.525, 7.345, 0.001, 2.325, 1.83, 82.83],
      s,
    ),
  )
  return picture(pose, { ...afterRain, rainOverride: 0.39, exposure: 1.199, lights: 1.184 }, 0.026)
}
export function turn(t) {
  const s = glide(t),
    dt = 0.093 + 0.98 * t,
    action = flipAt(dt)
  const lift = 4 * action.pan * (1 - action.pan)
  const pose = wok(
    ...line(
      [0.347, 1.403, -0.034, 0.554, 1.117, -0.509, 41.848],
      [0.668, 1.43, -0.083, 0.572, 1.108, -0.496, 42.162],
      s,
    ),
  )
  pose[4] += 0.122 * lift
  return picture(
    pose,
    { ...shop, ...action, exposure: 1.204, lights: 1.231, bloom: 0.983 },
    0.0072,
    0.996 - 0.089 * lift,
  )
}
export function dip(t) {
  const s = glide(t)
  const dt = 1.315 + 1.79 * t,
    action = serveAt('tasteCake', Math.min(dt, 2.939))
  // Hold while the last bead breaks, with no snap back before the cut.
  action.drip = ramp(2.758, 3.068, dt)
  if (dt > 2.936) action.pinch += (1 - action.pinch) * ramp(2.936, 3.048, dt)
  const { pinch, dunk } = action
  const coords = line(
    [-0.041, 0.225, 0.3, -0.019, 0.034, 0.006, 46.234],
    [0.144, 0.182, 0.347, -0.019, 0.043, 0.008, 46.129],
    s,
  )
  const follow = 0.721 * dunk + 0.279 * ramp(1.592, 2.364, dt)
  coords[3] += 0.154 * follow
  coords[4] += 0.104 * pinch - 0.025 * dunk
  coords[5] += 0.111 * follow
  const pose = plate(...coords)
  return picture(
    pose,
    { ...shop, ...action, exposure: 1.11, bloom: 0.84, lights: 1.175 },
    0.0028,
    1 - 0.019 * pinch,
  )
}
