import {platePose} from '../../../src/shared/piaoxiang.js'
import { glide, mix, line, picture, ramp, shop, food, afterRain } from '../shots/optics.mjs'
import { hallPose } from '../../../src/shared/department.js'
import { atTable, stallPose } from '../../../src/shared/food-streets.js'
import { serveAt } from '../../../src/gameplay/dining.js'
import { flipAt } from '../../../src/gameplay/cooking.js'
export function piaoxiang(t) {
  const s = glide(t)
  const pose = line(
    [-1.363, 1.673, -78.787, 4.018, 2.425, -79.391, 55.92],
    [1.521, 1.527, -79.22, 6.96, 1.85, -79.218, 62.16],
    s,
  )
  return picture(pose, { ...food, lights: 1.16, changeSky: 0.386, exposure: 1.168 }, 0.024)
}
export function peach(t) {
 const s=.273*t+.727*ramp(0,.955,t)
 const p=platePose(...line([-.042,1.274,.145,-.009,.984,-.023,31.15],[.034,1.082,.283,-.018,.981,.055,27.64],s))
 return picture(p,{...food,exposure:1.041,lights:1.112,changeSky:.53,bloom:.881},.0038,1-.137*ramp(.429,1,s))
}
export function griddle(t) {
  const s = glide(t),
    action = flipAt(0.056 + 1.124 * t)
  const p = stallPose(
    'shangping',
    ...line(
      [0.317, 1.426, 0.098, 0.559, 1.109, -0.459, 38.13],
      [0.712, 1.384, 0.041, 0.552, 1.091, -0.502, 41.12],
      s,
    ),
  )
  p[4] += 0.137 * 4 * action.pan * (1 - action.pan)
  return picture(
    p,
    { ...shop, ...action, exposure: 1.197, lights: 1.238 },
    0.0064,
    0.973 - 0.317 * action.pan * (1 - action.pan),
  )
}
export function aixi(t) {
  const s = glide(t),
    action = serveAt('tasteNoodles', 1.203 + 1.789 * t)
  const p = atTable(
    'aixi',
    ...line(
      [-0.216, 0.284, 0.394, -0.031, 0.1, 0.027, 43.52],
      [-0.048, 0.253, 0.396, -0.033, 0.098, 0.046, 41.71],
      s,
    ),
  )
  p[4] += 0.024 * action.pickup
  return picture(
    p,
    { ...food, ...action, lights: 1.251, exposure: 1.147 },
    0.0041,
    0.96 - 0.011 * action.pickup,
  )
}
const inside = { ...shop, lights: 1.132, exposure: 1.076, bloom: 0.945 }
export function counters(t) {
  const s = glide(t)
  const p = hallPose(
    ...line(
      [-0.119, 1.743, -2.031, -0.664, 2.683, -11.481, 65.817],
      [0.782, 1.641, -7.024, 0.367, 2.389, -14.129, 67.812],
      s,
    ),
  )
  return picture(
    p,
    { ...inside, liftLit: 1, liftBottom: ramp(0.277, 0.847, t), liftCall: 1, focus: mix(4.82, 7.64, s) },
    0.016,
  )
}
export function paperCarp(t) {
  const s = glide(t)
  const p = hallPose(
    ...line(
      [5.761, 5.986, -10.114, 4.513, 3.622, -15.845, 55.832],
      [5.392, 4.581, -12.792, 4.79, 3.921, -15.014, 50.738],
      s,
    ),
  )
  return picture(p, { ...inside, focus: mix(5.582, 1.281, s), liftHeight: 1 }, 0.011)
}
export function glass(t) {
  const s = glide(t)
  const p = hallPose(
    ...line(
      [4.921, 4.15, -14.278, 4.682, 3.896, -16.414, 45.28],
      [4.427, 2.974, -15.187, 4.628, 3.739, -16.421, 35.66],
      s,
    ),
  )
  return picture(p, { ...inside, liftHeight: 1 }, 0.0016)
}
export function windowLight(t) {
  const s = glide(t)
  const p = line(
    [25.151, 6.138, -1.227, 23.615, 6.257, -1.382, 39.93],
    [25.854, 6.158, -1.228, 23.666, 5.909, -2.065, 59.411],
    s,
  )
  return picture(
    p,
    {
      ...afterRain,
      moon: 0.918,
      lights: 1.115,
      rainOverride: 0.058,
      bloom: 1.032,
      exposure: 1.133,
      focus: mix(1.184, 2.733, s),
    },
    0.0067,
  )
}
