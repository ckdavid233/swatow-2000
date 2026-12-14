import { glide, line, mix, ramp, picture, shop } from './optics.mjs'
import { hallPose, TOY } from '../../../src/shared/department.js'
import { winding } from '../../../src/gameplay/counter-toys.js'
export function lobby(t) {
  const s = glide(t)
  const pose = hallPose(
    ...line(
      [0.14, 1.649, -1.661, -0.555, 2.648, -13.457, 75.84],
      [-0.81, 1.405, -7.997, -2.489, 1.827, -14.346, 68.497],
      s,
    ),
  )
  return picture(pose, { ...shop, liftLit: 1, focus: mix(2.49, 8.343, ramp(0, 0.23, t)) }, 0.0125)
}
export function lift(t) {
  const s = glide(t)
  const pose = hallPose(
    ...line(
      [-2.331, 1.34, -10.933, -2.72, 1.813, -15.64, 58.2],
      [-2.854, 1.593, -13.029, -2.77, 1.673, -16.292, 62.5],
      s,
    ),
  )
  return picture(pose, { ...shop, liftCall: 1, liftBottom: ramp(0.157, 0.899, s), liftLit: 1 }, 0.026)
}
export function landing(t) {
  const s = glide(t)
  const pose = hallPose(
    ...line(
      [-2.76, 5.792, -17.052, -2.765, 5.93, -12.813, 75.117],
      [-2.656, 5.889, -14.276, 1.317, 5.91, -8.12, 72.812],
      s,
    ),
  )
  return picture(
    pose,
    {
      ...shop,
      liftHeight: 1,
      liftCall: 1,
      liftTop: ramp(-0.03, 0.58, s),
      liftLit: 1,
      focus: mix(1.91, 8.61, ramp(0, 0.51, t)),
    },
    0.013,
  )
}
export function mirror(t) {
  const s = glide(t)
  const pose = hallPose(
    ...line(
      [3.667, 3.996, -13.428, 4.559, 3.944, -16.433, 74.113],
      [5.315, 3.733, -14.163, 4.714, 3.838, -16.369, 75.223],
      s,
    ),
  )
  return picture(pose, { ...shop, funhouse: 1.46 * s - 0.721 }, 0.011)
}
export function clockwork(t) {
  const s = glide(t),
    a = -0.423 + 0.127 * s
  const r = mix(1.263, 0.948, s)
  const pose = hallPose(
    TOY.x + r * Math.sin(a),
    mix(5.677, 5.621, s),
    TOY.z + r * Math.cos(a),
    TOY.x,
    mix(5.694, 5.788, s),
    TOY.z,
    mix(40.49, 41.69, s),
  )
  return picture(
    pose,
    {
      ...shop,
      toy: winding(0.141 + 2.687 * t),
      exposure: 1.162,
      focus: mix(0.689, r, ramp(0.153, 0.702, t)),
    },
    0.0095,
  )
}
