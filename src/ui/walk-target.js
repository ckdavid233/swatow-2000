import { eye } from '../camera/views.js'
import { pointerState } from '../runtime/state.js'
import { player } from '../gameplay/walker.js'
import { toast } from './feedback.js'
import { visibleAt } from '../render/picking.js'
import { haltJourney, sendWalker } from '../gameplay/navigation.js'
import { groundLevel } from '../gameplay/motion.js'

async function tapGround(x, y) {
  let token = ++pointerState.requestStamp
  let p = await visibleAt(x, y)
  if (!p || token !== pointerState.requestStamp) return
  const [X, Y, Z] = p
  if (Math.hypot(X - player.x, Z - player.z) < 0.46 || Y > 9.47) return
  let isGround = Y - groundLevel(X, Z) < 0.299
  let u = p[0],
    v = p[2],
    back = isGround ? 0 : Y > 4.32 ? 4.32 : Y > 2.47 ? 2.82 : 1.131
  if (!isGround) {
    let dist = Math.hypot(u - eye.x, v - eye.z)
    if (dist <= back + 0.265) return
    u += ((eye.x - u) * back) / dist
    v += ((eye.z - v) * back) / dist
  }
  haltJourney(true)
  if (!sendWalker([u, v], isGround ? null : p) && typeof toast === 'function')
    toast('这里走不过去，试试旁边的路面。')
}

export { tapGround }
