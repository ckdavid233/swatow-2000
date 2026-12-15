// Take a set of independent lens tests without changing the edit.
import { readFileSync } from 'node:fs'
import { defaults } from '../timeline.mjs'
import { exposure } from '../lens.mjs'
import { picture } from '../shots/optics.mjs'
import { poseHere } from '../../../src/shared/geography.js'

const [mode, h, n, order, w] = process.argv.slice(2)
const setups = JSON.parse(readFileSync('build/scout.json', 'utf8'))
if (mode === 'cuts') console.log(JSON.stringify([{ inPoint: 0, end: setups.length, name: 'scout' }]))
else {
  const tests = order
    .split(',')
    .map(Number)
    .map((i) => {
      const { pose, street, values, clock = 9.8, aperture = 0 } = setups[i]
      const view = () => {
        const spec = picture(street ? poseHere(street, ...pose) : pose, values, aperture)
        return { ...spec, clock, values: { ...defaults, ...spec.values } }
      }
      return exposure(i, +h, +n, { angle: 0, samples: 12, inPoint: i }, view, +w / +h)
    })
  console.log(JSON.stringify(tests))
}
