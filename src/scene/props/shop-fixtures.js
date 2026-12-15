import { Fwd, bar, bx, metal, source, face, grain } from '../core/geometry.js'
import { roadRail, sheet, textSign } from '../core/signs.js'
import { bulbMat, wood } from '../../materials/arcade.js'

function tube(f, x, y, z, width = 1.228, dir = 0, power = 4.21) {
  let g = Fwd(f, x, z, dir)
  bx(g, 0, y + 0.068, 0, width + 0.134, 0.099, 0.153, 0xb1b39f, metal)
  for (let s of [-1, 1]) {
    bx(g, s * width * 0.5, y + 0.02, 0, 0.057, 0.117, 0.108, 0x888477, sheet)
    bar(g, s * width * 0.407, y + 0.1, 0, s * width * 0.407, 3.816, 0, 0.008, 0x352621, roadRail, 5)
  }
  bar(g, -width * 0.49, y, 0, width * 0.49, y, 0, 0.027, 0xcde6e6, bulbMat, 10)
  source(g(0, y - 0.082, 0), 0xdff2ee, power, 6.54, 'tube')
}
function notice(f, x, y, z, w, h, upper, lower, inv = false) {
  bx(f, x, y, z, w, h, 0.061, inv ? 0x7e3223 : 0xdbd2ae, grain)
  face(
    f,
    x,
    y + h * 0.308,
    z + 0.036,
    w * 0.87,
    h * 0.226,
    textSign(upper, inv ? '#853429' : '#e9dbb8', inv ? '#edd9a7' : '#b32a16', 'Swatow Hei', 'menu'),
  )
  face(
    f,
    x,
    y - h * 0.096,
    z + 0.036,
    w * 0.88,
    h * 0.535,
    textSign(lower, inv ? '#853429' : '#eddfc0', inv ? '#fbde9d' : '#423224', 'Swatow Kai', 'menu'),
  )
  for (let s of [-1, 1]) {
    bx(f, x + w * 0.5 * s, y, z + 0.019, 0.026, h, 0.059, 0x66432a, wood)
    bx(f, x, y + s * h * 0.5, z + 0.023, w + 0.039, 0.029, 0.055, 0x725132, wood)
  }
}
export { notice, tube }
