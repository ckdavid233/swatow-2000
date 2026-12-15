// All coordinates below are in metres from the south arcade's street line.
// Compare a fixed field of view before and after a join or fixture change.
import { exposure } from '../film/lens.mjs'
import { picture } from '../film/shots/optics.mjs'
import { defaults } from '../film/timeline.mjs'

const [mode, h, n, order, w] = process.argv.slice(2)
const angle = Math.atan2(1, -6)
const point = (u, y, v) => [
  17 + u * Math.cos(angle) + v * Math.sin(angle),
  y,
  21.5 - u * Math.sin(angle) + v * Math.cos(angle),
]
const cameras = [
  [0, 1.739, -0.91, 0, 1.45, -4.5, 70, 4],
  [0, 1.72, 2.28, 0, 1.65, -3.7, 63, 1],
  [1.65, 1.735, -0.71, 0.07, 1.46, -3.845, 71, 4],
  [-1.53, 1.72, -0.91, -0.11, 1.594, -3.47, 66, 3],
  [0, 1.724, -1.381, 0, 1.425, -3.264, 77, 1],
  [0, 1.735, 2.92, 0, 2.625, -2.449, 61, 4],
]
if (mode === 'cuts') console.log(JSON.stringify([{ inPoint: 0, end: cameras.length, name: 'south-arcade' }]))
else
  console.log(
    JSON.stringify(
      order
        .split(',')
        .map(Number)
        .map((i) => {
          const [x, y, z, u, v, q, a, weather] = cameras[i]
          const pose = [...point(x, y, z), ...point(u, v, q), a]
          const view = () => ({
            ...picture(pose, {
              ...defaults,
              weather,
              lights: 1.14,
              exposure: 1.14,
              rainOverride: 0,
              wet: 0.31,
              moon: 0.75,
            }),
            clock: 17.6,
          })
          return exposure(i, +h, +n, { angle: 0, samples: 6, inPoint: i }, view, +w / +h)
        }),
    ),
  )
