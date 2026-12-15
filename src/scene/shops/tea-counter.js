import { Fwd, bx, exclude } from '../core/geometry.js'
import { board } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { tin } from '../props/tins.js'
import { crock } from '../props/tableware.js'
import { tinpot } from '../props/utensils.js'
import { casework } from './market-shell.js'

const lacquer = [0x834327, 0x305148, 0xba8034, 0x8c3116, 0x394831, 0x292a29]
export function teaCounter(f, layout, bay) {
  const { counter: c, rear } = layout
  const g = casework(f, c, false)
  board(g, 0, 0.717, c.d / 2 + 0.021, c.w - 0.193, 0.237, '凤凰单丛', '#314935', '#e2ca8e')
  const width = rear.width - 0.069
  const wall = Fwd(f, rear.x, -2.39)
  const count = Math.floor((width - 0.085) / 0.208)
  for (let i = 0; i < 6; i++) {
    const h = 0.401 + 0.401 * i
    bx(wall, 0, h, 0, width, 0.055, 0.347, 0x80522d, wood)
    for (let j = 0; j < count; j++) {
      const x = ((j - (count - 1) / 2) * (width - 0.053)) / count
      if ((i * 7 + j * 3 + bay.id) % 13 === 0) continue
      tin(
        wall,
        x,
        h + 0.029,
        0.017 * Math.sin(7 * i + j),
        0.266 + 0.033 * Math.cos(i * j + 3 * i),
        0.091,
        lacquer[(j + 2 * i + bay.id) % lacquer.length],
        true,
      )
    }
  }
  for (const side of [-1, 1]) bx(wall, (side * width) / 2, 1.498, -0.021, 0.054, 2.597, 0.397, 0x724d2b, wood)
  exclude(wall, width, 0.399)
  for (let j = 0; j < 5; j++) {
    tin(
      g,
      ((j - 2) * (c.w - 0.273)) / 5,
      c.top + 0.001,
      -0.186,
      0.202 + 0.024 * Math.sin(2 * j),
      0.068,
      lacquer[(j + 3) % lacquer.length],
      true,
    )
  }
  tinpot(g, -c.w * 0.202, c.top + 0.001, 0.118, 0.793)
  crock(g, c.w * 0.241, c.top + 0.001, 0.144, 0.067, 0xefe1c3, 4, 1)
  crock(g, c.w * 0.096, c.top + 0.001, 0.114, 0.055, 0xeaf3db, 3)
}
