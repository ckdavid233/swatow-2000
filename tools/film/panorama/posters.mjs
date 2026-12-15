// Locked framing for the two poster formats. Use the same balcony, lamps,
// window glass and street as the film, with a stationary 64-ray pupil.
import { exposure } from '../lens.mjs'
import { picture } from '../shots/optics.mjs'
import { defaults } from '../timeline.mjs'

const frames = [
  [25.611, 5.912, -1.922, -0.2, 6.84, 2.82, 59.11],
  [26.172, 5.853, -2.431, -0.127, 7.588, 2.21, 45.71],
  [25.5, 5.95, -1.988, -0.2, 6.84, 2.82, 59.11],
  [25.96, 5.84, -2.49, -0.061, 7.466, 2.03, 47.52],
]
const [mode, h, n, order, w] = process.argv.slice(2)
if (mode === 'cuts') {
  console.log(JSON.stringify([{ inPoint: 0, end: frames.length, name: 'balcony' }]))
} else {
  const shots = order
    .split(',')
    .map(Number)
    .map((i) => {
      const pose = frames[i]
      const scene = () => ({
        ...picture(
          pose,
          {
            ...defaults,
            weather: 3,
            rainOverride: 0.075,
            lights: 1.227,
            wet: 1.13,
            wind: 0.61,
            moon: 0.694,
            mist: 0.603,
            bloom: 1.052,
            exposure: 1.197,
            vignette: 0.84,
            focus: pose[0] - 23.42,
          },
          0.0056,
        ),
        clock: 18.584,
      })
      return exposure(i, +h, +n, { angle: 0, samples: 64, inPoint: i }, scene, +w / +h)
    })
  console.log(JSON.stringify(shots))
}
