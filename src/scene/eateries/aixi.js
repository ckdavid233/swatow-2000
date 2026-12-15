import { Fwd, PI, bankID, bar, bx, face, exclude, source, metal } from '../core/geometry.js'
import { board, tarp, roadRail, bulb, textSign } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { fans } from '../props/appliances.js'
import { holder, tinpot } from '../props/utensils.js'
import { scald, terrazzo } from '../../materials/cookshop.js'
import { AIXI, EATERIES } from '../../shared/food-streets.js'
import { street } from './streets.js'
import { table, diningGroup, lowStool, blueGas } from './furniture.js'
import { fluorescent, ceilingFan } from '../department/lights.js'
import { tabletopRack, riceBowl } from './place-setting.js'
import { cupboard, sideBench, onWall, wallClock, wallShelves } from './cupboard.js'
import { boilerLine } from './boiler.js'
import { supperForOne } from './aixi-dish.js'
import { pottedFern } from '../architecture/window-dressing.js'

function lintel(f, w) {
  bankID(202, 'board')
  // Two entrances and a single cream pillar. The primary shop name is set
  // behind the yellow awning on the right bay, as it was at Guoping Road.
  board(f, 2.008, 3.096, 0.018, 3.288, 0.686, '爱西饺面店', '#e9ce83', '#7d1710', 'Swatow Kai', 'shop')
  for (let x of [-3.826, 0.003])
    face(
      f,
      x,
      2.076,
      x === 0.003 ? 0.328 : 0.274,
      x === 0.003 ? 0.431 : 0.268,
      1.898,
      textSign('爱西干面', '#e2c594', '#a3391a', 'Swatow Kai', 'gold', true),
    )
  board(
    f,
    -1.933,
    3.265,
    0.108,
    2.886,
    0.392,
    '干面　饺面　粿条汤',
    '#d8bf83',
    '#7d2119',
    'Swatow Song',
    'board',
  )
  tarp(f, w - 0.067, 1.357, 4.003, 3.623, 0.172, 0xd8a540, 0xebb95a, 24, 0.249)
  for (let [x, word] of [
    [-1.911, '中华名小吃'],
    [1.895, '爱西干面'],
  ]) {
    face(f, x, 3.522, 1.569, 2.926, 0.194, textSign(word, '#dcb146', '#9b2413', 'Swatow Hei', 'plain'))
    fluorescent(f, x, 3.312, 0.86, 1.142, 0, 3.576, 0.931, 0xffe7bc, 0.56)
    source(f(x, 3.157, 0.939), 0xffe5b7, 1.191, 2.467, 'tube')
  }
  for (let s of [-1, 1]) {
    bar(f, s * 3.707, 3.58, 1.52, s * 3.707, 4.598, 0.504, 0.012, 0x433423, roadRail)
    bx(f, s * 3.704, 4.582, 0.501, 0.123, 0.216, 0.101, 0x847360, metal)
  }
  face(f, 0.392, 2.824, 0.229, 0.211, 0.239, textSign('国平路', '#205075', '#e2e1c4', 'Swatow Song', 'small'))
}
export function buildAixi() {
  let b = EATERIES.aixi,
    f = street(b, true),
    g = b.ground
  lintel(f, b.width)
  bankID(401, 'kitchen')
  fluorescent(f, -1.836, 2.809, -1.967, 1.382, -0.029, 3.792, 5.381, 0xffebc6)
  fluorescent(f, 1.742, 2.902, -2.172, 1.459, 0.022, 3.789, 5.019, 0xffecd2)
  fluorescent(f, -2.371, 2.943, -5.392, 1.241, PI * 0.5, 3.774, 4.688, 0xf1e9c5)
  fluorescent(f, 1.758, 2.973, -7.621, 1.547, 0, 3.762, 5.441, 0xf4eacf)
  bulb(f, -2.926, 2.742, -7.723, 0.729, 0xffad57, 3.023, 4.3, 1.01)
  ceilingFan(f, 1.321, 3.726, -4.458, 0.877, 0.664, 0x697761)
  ceilingFan(f, -1.347, 3.724, -6.911, 0.791, 0.629, 0xb4aa86)
  for (let [x, z, a] of [
    [-3.711, -3.981, PI / 2],
    [3.712, -2.466, -PI / 2],
    [3.713, -6.412, -PI / 2],
  ])
    fans(Fwd(f, x, z, a), 0, 2.586, 0, 0.291, x < 0 ? 2 : 1)
  bankID(402, 'kitchen')
  blueGas(f, -3.381, -0.371, g)
  blueGas(f, -3.007, -0.44, g, 0x4c7e89)
  boilerLine(f)
  let side = Fwd(f, -3.674, -4.056, PI * 0.5)
  sideBench(side, 0, 0.473, g, 3.768)
  wallShelves(side, -0.276, 0.021, 2.221)
  cupboard(f, -2.531, -8.877, g, 2.019)
  sideBench(f, 0.106, -8.643, g, 2.726, false)
  wallShelves(f, 0.041, -9.229, 2.205)
  // Narrow table between stations with stacks of clean porcelain, ready to serve.
  bx(f, -1.649, 0.882, -4.929, 1.807, 0.064, 0.737, 0x746a58, terrazzo)
  bx(f, -1.649, 0.524, -4.929, 1.74, 0.695, 0.692, 0xe2d8bd, scald)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3 + i; j++)
      riceBowl(f, -2.282 + i * 0.252, 0.918 + j * 0.024, -4.782, 0.094, 0xe3dfcb, 0x23476b, 18)
  tinpot(f, -1.107, 0.921, -4.929, 1.036)
  exclude(f, 1.77, 0.729, -1.649, -4.929)
  let q = table(f, AIXI.table, g, 0, 0.972, 0.722)
  for (let [x, z, a, i] of [
    [-0.582, 0.026, 0.251, 5],
    [0.571, -0.023, -0.13, 2],
    [-0.071, -0.518, 0.022, 1],
  ])
    lowStool(q, x, z, a, g, i)
  holder(q, 0.364, AIXI.table[1], -0.221, 21)
  tabletopRack(q, -0.305, AIXI.table[1], -0.247, 0.095)
  supperForOne(f, AIXI.table)
  for (let [i, [x, z]] of [
    [2.45, -3.732],
    [0.742, -5.652],
    [2.588, -6.476],
    [0.192, -3.427],
  ].entries())
    diningGroup(f, x, z, g, i)
  bankID(403, 'kitchen')
  let end = Fwd(f, 2.546, -9.22)
  board(end, 0, 2.538, 0.057, 1.814, 0.638, '爱 西 饺 面', '#e5c786', '#712118', 'Swatow Kai', 'shop')
  board(
    end,
    0,
    1.76,
    0.054,
    1.642,
    0.689,
    '干面　　饺面　　肉丸汤\n粿条汤　　面汤　　肉片汤',
    '#d6c898',
    '#65402b',
    'Swatow Song',
    'card',
  )
  wallClock(f, -1.507, 2.758, -9.209)
  let wall = Fwd(f, 3.674, -4.027, -PI * 0.5)
  onWall(wall, '价目表', '干　面　饺　面\n面　汤　粿　条\n牛肉丸　肉片汤', 0.641)
  face(
    wall,
    -1.323,
    1.738,
    0.085,
    0.446,
    0.532,
    textSign('勤 俭 节 约\n爱 惜 粮 食', '#caae74', '#7e2c15', 'Swatow Song', 'card'),
  )
  pottedFern(f, 3.546, g, -0.099, 31, 1.212)
}
