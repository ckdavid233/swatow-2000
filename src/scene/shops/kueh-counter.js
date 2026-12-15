import { Fwd, bar, bx, contact, exclude, metal, stone } from '../core/geometry.js'
import { board } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { fans } from '../props/appliances.js'
import { crock, dumpling, mixedKueh, panFried } from '../props/tableware.js'
import { holder, sauce, stool, tinpot } from '../props/utensils.js'
import { ricePlate } from '../food/zongzi.js'
import { casework } from './market-shell.js'
import { steamer } from '../food/bamboo-steamer.js'

function dishRack(f, rack) {
  const { x, z, w, d } = rack
  const g = Fwd(f, x, z)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const u = a * (w / 2 - 0.027),
        v = b * (d / 2 - 0.027)
      bar(g, u, 0.151, v, u, 1.444, v, 0.017, 0x594731, metal)
    }
  for (const [i, y] of [0.399, 0.848, 1.341].entries()) {
    bx(g, 0, y, 0, w, 0.046, d, 0x94643d, wood)
    bx(g, 0, y - 0.019, d / 2, w, 0.048, 0.018, 0x75522c, wood)
    if (i < 2) {
      const count = w > 0.54 ? 3 : 2
      for (let j = 0; j < count; j++)
        crock(
          g,
          (j - (count - 1) * 0.5) * ((w - 0.139) / count),
          y + 0.024,
          0.043,
          0.076,
          j % 2 ? 0xd3cdb4 : 0xe5dec8,
          5 + ((i + j) % 4),
          i === j ? 1 : 0,
        )
    }
  }
  holder(g, -w * 0.24, 1.365, 0.002, 16)
  sauce(g, 0.057, 1.365, 0.012, 0)
  if (w > 0.44) sauce(g, 0.177, 1.365, -0.032, 1)
  exclude(g, w, d)
  contact(g(0, 0.158, 0), w * 1.3, 0.63, f.a)
  // Draw the stool against the shelf, clear of the aisle.
  stool(g, -0.034, 0.771, -0.138, 0.153)
}

function serviceBench(f, rear, slot) {
  const g = Fwd(f, rear.x, -2.315)
  const span = rear.width - 0.046
  bx(g, 0, 0.581, 0, span - 0.059, 0.86, 0.483, 0x734b2f, wood)
  bx(g, 0, 1.009, 0, span, 0.059, 0.52, 0xaf9e7e, stone, true)
  for (let i = 0; i < 4; i++) {
    const x = ((i - 1.5) * (span - 0.089)) / 4
    bx(g, x, 0.587, 0.246, (span - 0.118) / 4, 0.712, 0.046, i % 2 ? 0x88623e : 0x7d5a37, wood)
    bx(g, x, 0.829, 0.285, 0.114, 0.023, 0.042, 0xa5a085, metal)
  }
  exclude(g, span, 0.563, 0, 0.023)
  tinpot(g, -span * 0.283, 1.039, -0.017, 0.852)
  crock(g, 0.219 * span, 1.04, 0.036, 0.112, 0xf1e4cd, 7, 1)
  holder(g, 0.024, 1.04, -0.026, 19)
  if (span > 2.32) {
    fans(f, rear.x + span * 0.274, 2.469, -2.654, 0.258, slot % 3)
    board(
      f,
      rear.x - span * 0.21,
      2.479,
      -2.602,
      Math.min(1.234, span * 0.444),
      0.613,
      '粿条汤　牛肉丸汤\n蚝　烙　鲜虾笋粿',
      '#304139',
      '#f5d99f',
      'Swatow Kai',
      'menu',
    )
    crock(g, -0.096 * span, 1.04, 0.094, 0.094, 0xebe5d0, 4)
    sauce(g, 0.349 * span, 1.04, 0.063, 1)
    sauce(g, 0.394 * span, 1.04, -0.046, 0)
  } else {
    board(f, rear.x, 2.412, -2.605, span * 0.821, 0.405, '粿条汤　蚝烙', '#d3c9ae', '#802e21')
  }
}

export function kuehCounter(f, layout, bay) {
  const { counter: c, rack, rear } = layout
  const g = casework(f, c, true)
  board(g, 0, 0.651, c.d / 2 + 0.031, c.w - 0.286, 0.296, '笋粿　桃粿　蚝烙', '#ede0ba', '#8e251d')
  if (rack) dishRack(f, rack)
  serviceBench(f, rear, bay.id)
  const x0 = -c.w / 2 + 0.231
  mixedKueh(g, x0, c.top + 0.001, 0.085, -0.345, false)
  const width = c.w
  const h = ricePlate(g, x0 + 0.396, c.top + 0.001, 0.098, 0.151)
  for (let i = 0; i < 5; i++) {
    const t = i * 2.399
    dumpling(
      g,
      x0 + 0.396 + Math.cos(t) * 0.075,
      h + 0.005,
      0.098 + Math.sin(t) * 0.075,
      t + 0.29,
      i % 2,
      0.921,
    )
  }
  if (width > 1.75) {
    const y = ricePlate(g, x0 + 0.777, c.top + 0.001, 0.093, 0.168)
    panFried(g, x0 + 0.777, y, 0.093, 0.117)
    holder(g, x0 - 0.064, c.top + 0.001, -0.222, 16)
    sauce(g, x0 + 0.082, c.top + 0.001, -0.221, 0)
    sauce(g, x0 + 0.194, c.top + 0.001, -0.218, 1)
    crock(g, x0 + 0.474, c.top + 0.001, -0.199, 0.101, 0xffefd4, 4)
    crock(g, x0 + 0.721, c.top + 0.001, -0.194, 0.081, 0xdfdfcb, 5, 1)
  }
  const r = width > 1.74 ? 0.274 : 0.225
  steamer(g, width / 2 - r - 0.068, c.top - 0.006, -0.048, r, 3, bay.id !== 100, false)
}
