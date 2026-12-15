import { Fwd, bar, bx, face, metal, cap } from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { cork } from '../core/signs.js'
import { printPlate } from '../core/printing.js'

export function septemberTwelve(g, x, h, z) {
  const f = Fwd(g, x, z)
  let calendar = printPlate(896, 1024, (c, W, H, rect, line, circle, txt) => {
    rect(0, 0, W, H, '#ecdbb7')
    rect(0, 0, W, 149, '#922b1d')
    const red = '#a12a18',
      nor = '#3a2b23',
      gold = '#ffe4a5'
    txt('汕 头 日 历', 448, 81, 82, gold, 'Swatow Song', 'bold')
    txt('二〇〇〇年    九月', 448, 235, 64, nor, 'Swatow Song')
    rect(36, 305, 822, 3, red)
    txt('12', 453, 543, 462, red, 'Swatow Roman', 'bold')
    txt('星期二', 444, 812, 54, nor, 'Swatow Hei')
    rect(55, 863, 784, 117, red)
    txt('八月十五    中秋', 450, 924, 64, gold, 'Swatow Song')
    for (let j = 0; j < 28; j++) rect(38 + j * 30, 282, 16, 7, red)
  })
  bx(f, 0, h, 0, 0.409, 0.541, 0.024, 0x744327, wood)
  bx(f, 0, h - 0.021, 0.018, 0.367, 0.448, 0.029, 0xf0d6a2, cork)
  face(f, 0, h - 0.019, 0.033, 0.371, 0.449, calendar)
  bx(f, 0, h + 0.236, 0.022, 0.426, 0.031, 0.039, 0xb38150, metal)
  for (let s of [-1, 1]) {
    bar(f, s * 0.128, h + 0.248, 0.013, 0, h + 0.335, 0, 0.0031, 0x743e20, cork)
    cap(f, s * 0.146, h + 0.237, 0.044, s * 0.146, h + 0.237, 0.052, 0.006, 0.006, 0xb3b095, metal, 10)
  }
  cap(f, 0, h + 0.334, -0.027, 0, h + 0.334, 0.026, 0.007, 0.006, 0xa99681, metal)
}
