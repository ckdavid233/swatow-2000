import { stoneMix } from '../../materials/arcade.js'
import { surface } from '../core/geometry.js'

const groundMat = stoneMix('road', 0.89, 0.89),
  plazaMat = stoneMix('flag', 0.75, 0.87),
  tileOld = stoneMix('floor', 0.78, 0.68)
function floorMesh(f, x, z, w, d, h, m, c, sz = 3) {
  let obj = surface(
    Math.ceil(w / 0.62),
    Math.ceil(d / 0.62),
    (u, v) => f(x + (u - 0.5) * w, h, z + (v - 0.5) * d),
    m,
    c,
    false,
    (u, v) => [(w * u) / sz, (d * v) / sz],
  )
  return obj
}
export { floorMesh, groundMat, plazaMat, tileOld }
