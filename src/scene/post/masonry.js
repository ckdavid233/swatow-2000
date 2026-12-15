import { getMaterial, frame, Fwd, bx } from '../core/geometry.js'
import { bearings } from '../../shared/geography.js'
import { lathe } from '../props/utensils.js'
import { sculptedStone } from '../architecture/steps.js'
import { windowDark } from '../core/lettering.js'
import { wood } from '../../materials/arcade.js'
import { dimLight } from '../core/signs.js'

// Outer wall line based on the 26.56 m short face of OSM way 532956280.
// Column and stair sections reconstructed by proportion from the street elevation.
// A low wing turns the corner on the east side towards the rear yard.
const poBase = 0xb4ad99,
  poAsh = 0xddd6c6,
  poMould = 0xeee7d7,
  poBrown = 0x453226,
  poBlue = 0x374845
const poGranite = getMaterial('aggregate-stucco'),
  postStone = getMaterial('lime-quoins')
const office = frame(bearings.post.x, bearings.post.z, bearings.post.angle)
function flared(f, u, y, v, profile, tone = poAsh, M = postStone, N = 32) {
  return lathe(
    f,
    u,
    y,
    v,
    profile.map(([h, r]) => [r, h]),
    tone,
    M,
    N,
  )
}
function postWoodWindow(f, x, y, v, W, H, mode = 0, interior = false) {
  let b = Fwd(f, x, v),
    C = poBrown,
    M = wood,
    w = W * 0.5,
    h = H * 0.5
  let paint = mode === 2 ? 0x534237 : mode === 1 ? 0x493f33 : 0x3b3026
  bx(b, 0, y, -0.075, W + 0.071, H + 0.079, 0.137, interior ? 0x706551 : 0x241e19, poGranite)
  for (let s of [-1, 1]) {
    bx(b, s * (w + 0.128), y, 0, 0.195, H + 0.269, 0.19, poAsh, postStone)
    bx(b, s * (w + 0.006), y, 0.079, 0.112, H, 0.162, paint, M)
    bx(b, 0, y + h * s, 0.079, W + 0.104, 0.092, 0.153, paint, M)
    bx(b, 0, y + (h + 0.078) * s, 0.073, W + 0.472, 0.088, 0.264, poMould, postStone)
  }
  bx(b, 0, y - h - 0.139, 0.081, W + 0.504, 0.053, 0.356, poBase, postStone)
  bx(b, 0, y + h + 0.166, 0.067, W + 0.397, 0.082, 0.253, 0xbdb7a8, sculptedStone)
  for (let i of [-1, 1]) {
    let k = Fwd(b, i * w * 0.5, 0.047, mode === 2 ? i * 0.029 : 0)
    if (mode === 2) {
      for (let a = 0; a < 2; a++) {
        let Y = y + (a - 0.5) * (h - 0.031)
        bx(k, 0, Y, 0.02, w - 0.044, h - 0.049, 0.053, 0x46342b, wood)
        for (let l = 0; l < 17; l++)
          bx(
            k,
            0,
            Y + ((l - 8) * (h - 0.142)) / 17,
            0.071,
            w - 0.116,
            0.048,
            0.079,
            l % 5 ? 0x514135 : 0x685449,
            wood,
          )
        for (let s of [-1, 1]) bx(k, s * (w * 0.5 - 0.039), Y, 0.08, 0.083, h - 0.049, 0.116, 0x534539, wood)
      }
    } else {
      let rows = H > 2.4 ? 5 : H > 1.4 ? 3 : 2
      for (let j = 0; j < rows; j++)
        for (let l = 0; l < 2; l++) {
          bx(
            k,
            (l - 0.5) * w * 0.487,
            y + ((j + 0.5) / rows - 0.5) * (H - 0.099),
            -0.01,
            w * 0.48,
            (H - 0.119) / rows,
            0.013,
            interior ? 0x9ab0bc : 0x5a5f5e,
            interior ? dimLight : windowDark,
          )
        }
      for (let l = -1; l <= 1; l++)
        bx(k, l * (w - 0.039) * 0.5, y, 0.043, l === 0 ? 0.04 : 0.061, H, 0.086, C, M)
      for (let j = 1; j < rows; j++) bx(k, 0, y + H * (j / rows - 0.5), 0.046, w - 0.022, 0.047, 0.062, C, M)
    }
  }
  bx(b, 0, y, 0.119, 0.07, H, 0.08, 0x3c312c, M)
  if (H > 2) bx(b, 0, y, 0.12, W, 0.096, 0.08, 0x42342b, M)
}
export { flared, office, poAsh, poBase, poBrown, poGranite, poMould, postStone, postWoodWindow }
