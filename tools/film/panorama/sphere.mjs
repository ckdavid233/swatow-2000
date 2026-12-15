// Six yaw/pitch cameras at one optical centre, with overscan for edge blending.
// Sphere angles use 0=looking down world -Z. No synthetic ground or sky caps.
import { platePose } from '../../../src/shared/piaoxiang.js'
import { defaults } from '../timeline.mjs'
import { glide, line, ramp } from '../shots/optics.mjs'
import { exposure } from '../lens.mjs'
import { hallPose, STORE } from '../../../src/shared/department.js'

export const fps = 30,
  duration = 30,
  edge = 1.18,
  faces = 6
const day = {
  weather: 0,
  manualSun: 26.48,
  azimuth: 121,
  mist: 0.846,
  exposure: 1.111,
  lights: 1.15,
  wet: 0.96,
}
const street = { ...day, manualSun: 17.85, azimuth: 113, lights: 1.47, exposure: 1.156 }
const blue = {
  weather: 3,
  exposure: 1.126,
  rainOverride: 0.179,
  moon: 0.695,
  lights: 1.166,
  bloom: 1.032,
  wet: 1.092,
  mist: 0.749,
}
const indoors = { ...blue, rainOverride: 0, exposure: 1.037, lights: 1.119, bloom: 0.906 }
const sq = (x, y, z, tx = 0, tz = 0) => [x, y, z, tx, 0, tz]
const hall = (...a) => hallPose(...a).slice(0, 6)
// Keep an upright horizon. There is no animated rotation taking control
// away from the viewer. Centres dolly along short, level, unobstructed paths.
export const stops = [
  [0, 'rooftops', sq(10.51, 15.326, -15.224, -1.7, 2.7), sq(10.241, 12.962, -13.225, -1.7, 2.7), day],
  [153, 'eaves', sq(0.254, 2.598, -1.112, -19.2, 22.7), sq(-0.484, 2.617, -0.137, -19.2, 22.7), day],
  [
    261,
    'shops',
    sq(-34.39, 1.649, -15.366, -31.92, -21.85),
    sq(-31.191, 1.649, -15.366, -28.73, -21.85),
    street,
  ],
  [
    388,
    'kueh',
    platePose(0.029, 1.395, 0.282, -0.026, 0.99, -0.018).slice(0, 6),
    platePose(0.009, 1.297, 0.178, -0.046, 0.984, -0.122).slice(0, 6),
    {
      weather: 0,
      arrivalSky: 3,
      changeSky: 0.46,
      lights: 1.16,
      rainOverride: 0,
      exposure: 1.022,
      bloom: 0.92,
    },
  ],
  [
    517,
    'emporium',
    hall(0.51, 1.788, -5.603, -1.261, 2.262, -13.731),
    hall(0.34, 1.788, -7.391, -1.431, 2.262, -15.519),
    indoors,
  ],
  [
    636,
    'landing',
    hall(5.744, 4.692, -12.254, 4.982, 3.75, -16.058),
    hall(4.583, 3.057, -15.083, 3.821, 3.61, -18.887),
    indoors,
  ],
  [765, 'lanterns', sq(5.671, 1.839, -16.928, -0.653, 0.621), sq(4.49, 2.216, -15.702, -1.834, 1.847), blue],
].map(([first, name, start, end, values], i, a) => ({
  first,
  last: a[i + 1]?.[0] ?? fps * duration,
  name,
  start,
  end,
  values,
}))
export function sight(shot, frame, face) {
  const t = Math.max(0, Math.min(1, (frame - shot.first) / (shot.last - 1 - shot.first)))
  const s = glide(t)
  const [a, y, b] = line(shot.start, shot.end, s)
  // Stay near the centre of the descending flight until clear of the
  // newel and the real lantern. Turn towards the glass on the flat part.
  const side = shot.name === 'landing' ? 0.338 * Math.sin(Math.PI * s) ** 2 : 0
  const x = a + Math.cos(STORE.yaw) * side
  const z = b - Math.sin(STORE.yaw) * side
  const base = Math.atan2(shot.start[3] - shot.start[0], shot.start[2] - shot.start[5])
  const yaw = base + (face < 4 ? face : 0) * Math.PI * 0.5
  const slope = face < 4 ? 1 : 0.000002
  const tilt = face < 4 ? 0 : face === 4 ? 1 : -1
  const fov = (Math.atan((0.84 + 0.16 / 1.15) * edge) * 360) / Math.PI
  const pose = [x, y, z, x + Math.sin(yaw) * slope, y + tilt, z - Math.cos(yaw) * slope, fov]
  const values = {
    ...defaults,
    stamp: 0,
    inked: 0,
    mail: 0,
    lid: 0,
    ring: 0,
    ...shot.values,
    vignette: 0,
    glow: 0.04,
    focus: 6,
    iris: 0,
  }
  if (shot.name === 'emporium') {
    values.liftCall = 1
    values.liftLit = 1
    values.liftBottom = ramp(0.211, 0.488, t)
  }
  return { pose, values, aperture: 0, clock: 10.233 + frame / fps }
}
export function facesFor(frame, side, samples) {
  const index = Math.floor(frame / 6),
    face = frame % 6
  const found = stops.find((s) => index >= s.first && index < s.last)
  if (!found) throw new RangeError('Missing sphere frame')
  const key = { inPoint: frame, angle: 132, samples: 16 }
  // Exposure time belongs to a spherical frame. Six faces share it exactly.
  const one = exposure(frame, side, samples, key, (_, sub) => sight(found, index + sub - frame, face), 1)
  one.cut = true
  return one
}
