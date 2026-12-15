import { Fwd, PI, bankID, bar, bx, face, metal, source } from '../core/geometry.js'
import { board, bulb, roadRail, textSign, sheet } from '../core/signs.js'
import { rolling } from '../shops/interiors.js'
import { fans } from '../props/appliances.js'
import { holder, tinpot } from '../props/utensils.js'
import { SHANG, EATERIES } from '../../shared/food-streets.js'
import { street } from './streets.js'
import { table, lowStool, diningGroup, blueGas } from './furniture.js'
import { cupboard, sideBench, wallClock, wallShelves } from './cupboard.js'
import { fluorescent, ceilingFan } from '../department/lights.js'
import { tinPlate } from './wumiguo.js'
import { tabletopJar } from './place-setting.js'
import { griddleLine } from './griddle.js'
import { pottedFern } from '../architecture/window-dressing.js'

function shutter(f, w) {
  bankID(202, 'board')
  const ink = '#ad170c',
    sunflower = '#e3c446'
  bx(f, 0, 3.059, 0.015, w - 0.33, 0.99, 0.097, 0x425e4b, sheet)
  for (let j = 0; j < 15; j++) {
    let y = 2.623 + j * 0.0638
    bx(f, 0, y, 0.061, w - 0.338, 0.01, 0.046, 0x2f463d, roadRail)
    bx(f, 0, y + 0.015, 0.066, w - 0.34, 0.015, 0.038, 0x748370, sheet)
  }
  bx(f, 0, 2.583, 0.071, w - 0.324, 0.083, 0.068, 0x737561, roadRail)
  for (let s of [-1, 1]) {
    bx(f, s * (w * 0.5 - 0.232), 1.921, 0.163, 0.084, 3.478, 0.116, 0x4e6557, sheet)
    bx(f, s * (w * 0.5 - 0.166), 1.815, 0.16, 0.064, 3.371, 0.099, 0x514832, metal)
  }
  board(f, -0.066, 3.574, 2.593, w + 0.021, 0.855, '商平无米粿', sunflower, ink, 'Swatow Hei', 'shop')
  for (let s of [-1, 1]) {
    let x = s * 1.379
    bar(f, x, 4.103, 2.432, x, 4.279, 3.188, 0.017, 0x574939, roadRail, 8)
    bx(f, x, 4.214, 3.181, 0.346, 0.112, 0.204, 0x605549, roadRail)
    bx(f, x, 4.153, 3.152, 0.308, 0.018, 0.194, 0xebd9ac, sheet)
    source(f(x, 4.04, 3.183), 0xffd097, 1.578, 2.764, 'bulb')
  }
  // Enamel menu on the wall behind the baskets is visible under the raised shutter.
  board(
    f,
    1.017,
    2.108,
    -8.312,
    2.766,
    1.889,
    '商　平\n杏仁糊\n芝麻糊',
    sunflower,
    '#9d2118',
    'Swatow Hei',
    'card',
  )
  let q = Fwd(f, -2.543, -3.834, PI * 0.5)
  board(q, 0, 2.21, 0.099, 2.52, 1.307, '杏 仁 糊\n芝 麻 糊', sunflower, ink, 'Swatow Hei', 'card')
  face(
    f,
    2.721,
    1.726,
    0.293,
    0.222,
    1.572,
    textSign('商平无米粿', '#dfc366', '#972819', 'Swatow Hei', 'gold', true),
  )
}
export function buildShangping() {
  let b = EATERIES.shangping,
    f = street(b, false),
    g = b.ground
  shutter(f, b.width)
  bankID(401, 'kitchen')
  fluorescent(f, 0.917, 2.993, 0.812, 1.524, 0.023, 3.771, 4.866, 0xffe5b6)
  fluorescent(f, -1.45, 2.889, 0.443, 1.057, -0.19, 3.741, 3.717, 0xf9e8c6)
  fluorescent(f, -0.16, 2.887, -2.24, 1.618, 0.031, 3.744, 4.919, 0xffdfac)
  fluorescent(f, 1.21, 2.843, -6.084, 1.279, 0.39, 3.685, 3.937, 0xe1edd3)
  bulb(f, -1.267, 2.724, -6.747, 0.682, 0xffb453, 3.793, 5.4, 0.982)
  ceilingFan(f, -0.137, 3.709, -4.198, 0.831, 0.736, 0x4d7465)
  fans(Fwd(f, 2.576, -3.734, -PI / 2), 0, 2.487, 0, 0.301, 2)
  fans(f, -1.825, 2.638, -8.367, 0.268, 1)
  bankID(402, 'kitchen')
  griddleLine(f)
  let q = table(f, SHANG.table, g, 1, 0.782)
  lowStool(q, 0.462, 0.025, 0.756, g, 3, 0.322)
  lowStool(q, -0.483, 0.082, 0.258, g, 6, 0.329)
  lowStool(q, -0.121, -0.454, -0.174, g, 5, 0.314)
  tinPlate(f, SHANG.table)
  tabletopJar(q, -0.146, SHANG.table[1], -0.253, 2)
  holder(q, 0.146, SHANG.table[1], -0.239, 17)
  diningGroup(f, 1.567, 1.597, g, 2, true)
  diningGroup(f, 1.213, -3.432, g, 1, true)
  diningGroup(f, -1.289, -3.851, g, 3, true)
  diningGroup(f, 0.827, -5.811, g, 4, true)
  cupboard(f, -1.569, -7.992, g, 1.724)
  sideBench(f, 1.047, -7.743, g, 2.731, true)
  let side = Fwd(f, -2.512, -6.231, PI * 0.5)
  sideBench(side, 0, 0.398, g, 2.146, false)
  wallShelves(side, -0.047, 0.011, 1.86)
  blueGas(f, 2.269, -1.836, g, 0x407673)
  for (let j = 0; j < 2; j++) tinpot(f, 2.312, g, -2.241 - 0.37 * j, 1.008)
  bankID(403, 'kitchen')
  wallClock(f, -0.702, 2.796, -8.298)
  pottedFern(f, -2.626, g, 0.598, 16, 1.297)
  pottedFern(f, 3.311, g, 0.741, 8, 1.722)
}
