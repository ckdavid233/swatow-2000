import { GPUCache } from './device.js'
import { eye } from '../camera/views.js'
import { drawState } from '../runtime/state.js'
import { Frustum } from './math-adapter.js'

const frustum = new Frustum()
let timed = { steps: 0, faces: 0, calls: 0, shadows: 0 }
function drawCells(p, mode, matrix) {
  frustum.setFromProjectionMatrix(matrix)
  p.setVertexBuffer(0, GPUCache.v)
  p.setIndexBuffer(GPUCache.ix, 'uint32')
  let lo = -1,
    num = 0,
    pg = 0
  function flush() {
    if (num > 0) {
      const base = GPUCache.regions?.[pg]?.first || 0
      p.drawIndexed(num, 1, lo, -base, base)
      timed.calls++
      timed.faces += num / 3
      num = 0
      lo = -1
    }
  }
  for (let c of GPUCache.chunks) {
    if ((mode === 3) !== c.mode >= 4 || !frustum.intersectsBox(c.box)) continue
    let lod = c.mode % 2 === 1,
      near = (c.x - eye.x) ** 2 + (c.z - eye.z) ** 2
    if (mode !== 2 && lod && near > (mode === 1 ? 1056 : drawState.vidQuality > 1 ? 4600 : 2424)) continue
    if (mode === 1 && c.box.max.y < 0.07) continue
    if (near > 8100 && mode > 0 && lod) continue
    if (lo + num !== c.first || pg !== c.page) flush()
    if (pg !== c.page) {
      pg = c.page
      p.setVertexBuffer(0, GPUCache.regions[pg].b)
    }
    if (num === 0) lo = c.first
    num += c.n
  }
  flush()
}

export { timed, drawCells }
