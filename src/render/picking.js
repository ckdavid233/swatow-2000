import { eye } from '../camera/views.js'
import { drawState } from '../runtime/state.js'
import { UB, device } from './device.js'
import { backBuffer } from './pipeline.js'
import { clip } from '../shared/math.js'
import { Point } from './math-adapter.js'
import { invVP, vp } from './projection.js'

function pointOnScreen(p) {
  let pt = new Point(...p).applyMatrix4(vp)
  if (pt.z <= 0 || pt.z >= 1 || Math.abs(pt.x) > 1 || Math.abs(pt.y) > 1) return null
  return [(1 + pt.x) * 0.5 * innerWidth, (1 - pt.y) * 0.5 * innerHeight]
}
function halfFloat(h) {
  let s = h & 32768 ? -1 : 1,
    e = (h >> 10) & 31,
    v = h & 1023
  return !e ? s * v * 5.960464477539063e-8 : e === 31 ? Infinity : s * (1 + v / 1024) * 2 ** (e - 15)
}
async function visibleAt(x, y) {
  let d = new Point((x * 2) / innerWidth - 1, 1 - (y * 2) / innerHeight, 0.91).applyMatrix4(invVP)
  let c = new Point(eye.x, eye.y, eye.z)
  let b = device.createBuffer({ size: 256, usage: UB.COPY_DST | UB.MAP_READ })
  let read = device.createCommandEncoder()
  read.copyTextureToBuffer(
    {
      texture: backBuffer[(drawState.stepCount + 1) % 2],
      origin: [
        clip(Math.floor((x * drawState.screenWidth) / innerWidth), 0, drawState.screenWidth - 1),
        clip(Math.floor((y * drawState.screenHeight) / innerHeight), 0, drawState.screenHeight - 1),
      ],
    },
    { buffer: b, bytesPerRow: 256 },
    [1, 1, 1],
  )
  device.queue.submit([read.finish()])
  await b.mapAsync(GPUMapMode.READ)
  let n = halfFloat(new Uint16Array(b.getMappedRange())[3])
  b.unmap()
  b.destroy()
  if (n > 0.1 && n < 59) return c.addScaledVector(d.sub(c).normalize(), n).toArray()
  return null
}

export { pointOnScreen, visibleAt }
