// Run with tools/film/capture.py to inspect both the set and the film lens.
import { poseHere } from '../../src/shared/geography.js'
import { exposure } from '../film/lens.mjs'
import { compose, locate } from '../../src/cinema/edit.js'

const angles = [
  [0, 1.78, -0.63, 0, 1.97, -3.34, 57],
  [-0.46, 1.51, -0.96, 0.59, 1.895, -3.34, 58],
  [0.46, 1.51, -0.96, -0.59, 1.895, -3.34, 58],
  [0, 1.07, -1.14, 0, 1.22, -3.34, 35],
]
const [mode, height, count, numbers, width] = process.argv.slice(2)
const scene = locate(2403)
function testFrame(n) {
  if (n === angles.length) return compose(scene, 2403, +width < +height)
  const q = compose(scene, 2403)
  const pose = poseHere('guoping', ...angles[n])
  return { ...q, aperture: 0.0022, pose, values: { ...q.values, focus: 2.5 } }
}
if (mode === 'cuts') console.log(JSON.stringify([{ ...scene, inPoint: 0, end: angles.length + 1 }]))
else {
  const shots = numbers.split(',').map((x) => {
    const take = exposure(+x, +height, +count, scene, () => testFrame(+x), +width / +height)
    return { ...take, cut: true }
  })
  console.log(JSON.stringify(shots))
}
