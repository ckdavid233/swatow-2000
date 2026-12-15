import { exposure } from '../lens.mjs'
import { edits, locate, compose } from '../../../src/cinema/edit.js'
const [mode, h, n, frames, w] = process.argv.slice(2)
if (mode === 'cuts') console.log(JSON.stringify(edits))
else {
  const aspect = +w / +h
  const take = (key, f) => compose(key, f, aspect < 1)
  const result = frames
    .split(',')
    .map(Number)
    .map((frame, i, all) => {
      const sample = exposure(frame, +h, +n, locate(frame), take, aspect)
      if (frame !== all[i - 1] + 1) sample.cut = true
      return sample
    })
  console.log(JSON.stringify(result))
}
