import { glide, line, picture, ramp, sun, afterRain } from '../shots/optics.mjs'
const day = { ...sun, manualSun: 25.7, azimuth: 115, exposure: 1.178, wet: 1.076, lights: 1.218 }
const night = { ...afterRain, moon: 0.643, lights: 1.194, bloom: 1.057, exposure: 1.194 }
function crane(theta, d, h, at, f) {
  const [x, y, z] = at
  return [Math.sin(theta) * d, h, -Math.cos(theta) * d, x, y, z, f]
}
// One camera, one uninterrupted descent. The outward front that colours the
// buildings is anchored in the same space as the plaster cutaway.
export function fiveStreets(t) {
  const s = 0.871 * t + 0.129 * ramp(0, 1, t)
  const a = -1.037 + 2.056 * s
  const height = 54.84 - 46.13 * s
  const radius = 15.72 + 5.66 * s + 13.81 * Math.sin(Math.PI * s)
  const aim = line([-1.08, 0.35, 0.675], [-2.62, 6.714, 3.029], s)
  const pose = crane(a, radius, height, aim, 60.12 - 9.84 * s)
  const step = 0.112 + 1.101 * t
  const grow = step < 1 ? step : 0
  const tone = grow ? Math.max(0.001, 1 - ramp(0.431, 0.671, grow)) : 0
  return picture(
    pose,
    {
      ...day,
      grow,
      tone,
      cityPrint: 1,
      flightTime: 1.715,
      manualSun: 27.3,
      azimuth: 118,
      mist: 0.684 + 0.217 * s,
      vignette: 0.624,
      exposure: 1.181,
      bloom: 1.086,
    },
    0.025,
  )
}
export function colonnade(t) {
  const s = glide(t)
  return picture(
    line(
      [-33.022, 1.468, -14.018, -30.976, 2.91, -21.946, 56.471],
      [-23.442, 1.826, -14.933, -20.714, 2.728, -21.65, 53.17],
      s,
    ),
    { ...day, manualSun: 18.43, azimuth: 106, exposure: 1.241, lights: 1.636, mist: 0.843 },
    0.041,
  )
}
export function outgoingMail(t) {
  const s = glide(t)
  return picture(
    line(
      [32.114, 6.876, 282.353, 16.385, 5.82, 260.884, 49.66],
      [21.711, 2.525, 282.315, 16.52, 5.479, 260.43, 49.812],
      s,
    ),
    { ...day, manualSun: 19.856, azimuth: 168.69, mist: 0.756, wet: 1.129, exposure: 1.18 },
    0.034,
  )
}
export function underEaves(t) {
  const s = glide(t)
  return picture(
    line(
      [1.749, 1.878, 10.941, -17.979, 10.947, 25.81, 53.392],
      [-5.251, 1.54, 10.964, -19.925, 10.845, 25.372, 62.308],
      s,
    ),
    {
      ...day,
      weather: 0,
      arrivalSky: 3,
      changeSky: 0.335,
      manualSun: 17.61,
      azimuth: 101,
      lights: 1.565,
      mist: 0.918,
      wet: 1.074,
      exposure: 1.178,
    },
    0.047,
  )
}
export function nightfall(t) {
  const s = glide(t) + 0.623 * t ** 7 * (1 - t)
  const pose = crane(
    0.265 + 0.864 * s,
    17.963 + 14.432 * s,
    1.225 + 32.63 * s * s,
    [-1.737 * s, 5.179 + 0.664 * s, 2.612 * s],
    55.219 - 1.525 * s,
  )
  return picture(
    pose,
    { ...night, rainOverride: 0.238, mist: 0.536, wet: 1.193, vignette: 0.634, exposure: 1.236 },
    0.05,
  )
}
