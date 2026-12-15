import { edits, view, locate } from './edit.mjs'
import { exposure } from '../lens.mjs'
const [mode, height, samples, frames, width] = process.argv.slice(2)
if (mode === 'cuts') console.log(JSON.stringify(edits))
else {
  const order = frames.split(',').map(Number)
  const result = order.map((frame, i) => {
    const take = exposure(frame, +height, +samples, locate(frame), view, +width / +height)
    if (frame !== order[i - 1] + 1) take.cut = true
    return take
  })
  console.log(JSON.stringify(result))
}
