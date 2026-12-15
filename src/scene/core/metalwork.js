import { splineTube } from './lettering.js'
import { rubberMat } from './signs.js'

function bentRack(f, points, R, C, M, steps = 14, n = 6) {
  splineTube(
    points.map((v) => f(...v)),
    R,
    C,
    M,
    steps,
    n,
  )
}
// A cab-over mini truck of the turn of the century. Lofted sections share
// press lines and tangents across the jambs, eaves, front cowl and wheel arches.
function scratchLine(n, pt, d, C = 0x3a3932, m = rubberMat, k = 5, loop = false) {
  let a = Array.from({ length: n + (loop ? 0 : 1) }, (_, j) => pt(j / n))
  return splineTube(a, d, C, m, n, k, loop)
}
export { bentRack, scratchLine }
