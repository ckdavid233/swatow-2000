import { Fwd, PI, bar, bx, cap, metal, stone } from '../core/geometry.js'
import { whiteTile, board } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { septemberTwelve } from '../props/calendar.js'
import { lathe } from '../props/utensils.js'
import { WALK_DEPTH } from '../../shared/arcade-plan.js'

// Local +Z faces into the shop. The tiled return follows the angle of the
// neighbour, even on a bend where the two party walls are not parallel.
function returnFrame(f, { bay, left, right }, sign) {
  const joint = sign < 0 ? left : right
  const angle = sign * Math.atan(joint?.slope || 0)
  const wall = Fwd(f, (sign * bay.width) / 2, WALK_DEPTH, angle)
  return Fwd(wall, -sign * (joint ? 0.139 : 0.181), -(WALK_DEPTH + 1.574) / Math.cos(angle), (-sign * PI) / 2)
}

function cookingTools(wall) {
  bx(wall, 0, 2.397, 0.022, 1.133, 0.089, 0.041, 0x67452a, wood)
  for (const [i, x] of [-0.408, -0.195, 0.051, 0.393].entries()) {
    bar(wall, x, 2.393, 0.017, x, 2.397, 0.102, 0.008, 0x544532, metal)
    bar(wall, x, 2.397, 0.102, x, 2.444, 0.115, 0.008, 0x544532, metal)
    const y = 2.04 - 0.033 * i
    const col = i === 1 ? 0xa46e36 : 0x868178
    bar(wall, x, 2.392, 0.092, x, y, 0.139, 0.01, col, i === 1 ? wood : metal)
    cap(wall, x, 2.385, 0.094, x, 2.205, 0.122, 0.019, 0.015, i === 1 ? 0x765133 : 0x50311e, wood, 12)
    if (i === 2) {
      bx(wall, x, y, 0.139, 0.105, 0.133, 0.013, 0xb3aea2, metal, true)
    } else {
      const r = i === 3 ? 0.159 : 0.061
      lathe(
        wall,
        x,
        y - 0.042,
        0.142,
        [
          [0.01, 0],
          [r * 0.79, 0.018],
          [r, 0.05],
          [r * 0.962, 0.055],
          [r * 0.786, 0.025],
          [0.01, 0.006],
        ],
        i === 3 ? 0x413226 : col,
        i === 1 ? wood : metal,
        28,
      )
    }
  }
}

export function tileReturns(f, profile) {
  for (const sign of [-1, 1]) {
    const g = returnFrame(f, profile, sign)
    // The grout sits just behind the glaze to keep sub-pixel seams grey at
    // a distance rather than exposing a shadowed gap in the backing.
    bx(g, 0, 0.926, -0.002, 2.059, 1.466, 0.026, 0x9a9582, stone)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 12; i++) {
        const variation = (i * 17 + j * 5 + i * j + profile.bay.id) % 6
        bx(
          g,
          (i - 5.5) * 0.171,
          0.329 + j * 0.17,
          0.012,
          0.166,
          0.165,
          0.006,
          [0x9ea898, 0xb4b59a, 0xbcb9a0, 0xbbbaa0, 0xb9b99e, 0xc3c3aa][variation],
          whiteTile,
        )
      }
    bx(g, 0, 1.652, 0.016, 2.071, 0.059, 0.035, 0x3d7365, whiteTile)
    bx(g, 0, 0.228, 0.014, 2.064, 0.131, 0.036, 0x736b5a, stone)
    if (sign === -1) {
      if (profile.bay.id === 100) septemberTwelve(g, -0.367, 2.178, 0.023)
      else board(g, 0, 2.194, 0.04, 1.105, 0.318, '随到随煎', '#d9b87b', '#84281a')
    } else cookingTools(g)
  }
}
