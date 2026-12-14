import { edits } from './timeline.mjs'
import { expose } from './lens.mjs'
const [mode, height, samples, frames] = process.argv.slice(2)
if (mode === 'cuts') console.log(JSON.stringify(edits))
else {
  const order = frames.split(',').map(Number)
  const result = order.map((frame, i) => {
    const one = expose(frame, Number(height), Number(samples))
    if (frame !== order[i - 1] + 1) one.cut = true
    return one
  })
  console.log(JSON.stringify(result))
}
