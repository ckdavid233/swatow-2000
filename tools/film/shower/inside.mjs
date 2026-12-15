import { poseHere } from '../../../src/shared/geography.js'
import { platePose } from '../../../src/shared/piaoxiang.js'
import { stallPose } from '../../../src/shared/food-streets.js'
import { hallPose } from '../../../src/shared/department.js'
import { flipAt } from '../../../src/gameplay/cooking.js'
import { line, picture, ramp } from '../shots/optics.mjs'

const shop = {
  weather: 2,
  lights: 1.114,
  wet: 1.02,
  rainOverride: 0.631,
  wind: 0.631,
  bloom: 0.876,
  exposure: 1.087,
}
const inside = {
  weather: 3,
  wet: 1.039,
  rainOverride: 0,
  lights: 1.141,
  exposure: 1.087,
  bloom: 0.866,
  mist: 0.486,
  wind: 0.387,
}

export function peach(s) {
  const p = platePose(
    ...line(
      [-0.026, 1.288, 0.153, -0.005, 0.984, 0.006, 39.877],
      [0.032, 1.16, 0.236, -0.003, 0.976, 0.03, 37.064],
      s,
    ),
  )
  return picture(p, { ...shop, lights: 1.049, exposure: 1.034, bloom: 0.764 }, 0.00143, 0.974)
}

export function griddle(s, t, local) {
  const action = flipAt((local - 3.853) * 0.884)
  const lift = 4 * action.pan * (1 - action.pan)
  const p = stallPose(
    'shangping',
    ...line(
      [0.338, 1.475, 0.104, 0.556, 1.093, -0.468, 42.311],
      [0.556, 1.456, 0.051, 0.559, 1.086, -0.48, 42.158],
      s,
    ),
  )
  p[4] += 0.088 * lift
  return picture(p, { ...shop, ...action, exposure: 1.131, lights: 1.184 }, 0.00246, 0.977 - 0.057 * lift)
}

export function lift(s, t) {
  const p = hallPose(
    ...line(
      [0.052, 1.732, -3.227, -0.265, 2.421, -12.562, 62.19],
      [0.379, 1.669, -6.28, 0.097, 2.301, -13.481, 61.265],
      s,
    ),
  )
  return picture(p, { ...inside, liftLit: 1, liftBottom: ramp(0.611, 0.82, t), liftCall: 1 }, 0.004)
}

export function lantern(s) {
  const p = hallPose(
    ...line(
      [5.766, 5.372, -10.991, 4.679, 3.762, -15.111, 51.732],
      [5.35, 4.622, -12.616, 4.738, 3.876, -14.956, 51.137],
      s,
    ),
  )
  return picture(p, { ...inside, liftHeight: 1, focus: 3.21 - 1.394 * s }, 0.00365)
}

export function mirror(s) {
  const p = hallPose(
    ...line(
      [4.876, 4.036, -14.354, 4.682, 3.892, -16.419, 45.999],
      [4.474, 3.105, -14.938, 4.636, 3.763, -16.423, 39.131],
      s,
    ),
  )
  return picture(p, { ...inside, liftHeight: 1 }, 0.00083)
}

export function stamp(s, t, local) {
  const press = ramp(2.13, 2.467, local) * (1 - ramp(2.603, 3.061, local))
  const p = poseHere(
    'post',
    ...line(
      [-0.198, 1.957, -6.788, -0.004, 1.644, -7.154, 39.86],
      [-0.091, 2.009, -6.901, -0.019, 1.621, -7.169, 35.615],
      s,
    ),
  )
  return picture(
    p,
    {
      weather: 0,
      wet: 0.02,
      manualSun: 27.625,
      azimuth: 56.89,
      stamp: press,
      inked: local >= 2.46 ? 1 : 0,
      lights: 0.797,
      exposure: 0.881,
      wind: 0.612,
      mist: 0.476,
      bloom: 0.72,
    },
    0.00197,
    1.058,
  )
}
