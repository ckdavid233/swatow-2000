import {
  Fwd,
  bx,
  cos,
  exclude,
  face,
  r,
  range,
  sin,
  V,
  bankID,
  bar,
  geometrySeed,
  grain,
  source,
} from '../core/geometry.js'
import { board, curtain, textSign, roadRail, sheet } from '../core/signs.js'
import { gymShoe, shoeCarton, rack } from '../props/stock.js'
import { oldLime, shutter } from '../architecture/window-frame.js'
import { floorMesh, tileOld } from '../architecture/paving.js'
import { diamondPave } from './barber.js'
import { agedWall, bulbMat, wood } from '../../materials/arcade.js'
import { shopColors, shopNames } from './catalogue.js'
import { saltglaze } from '../../materials/tableware.js'
import { clothingTrolley, outsideShoes } from './frontages.js'
import { childrensStore } from '../props/clothes.js'
import { outfitInterior } from './retail.js'

function shoeStore(f, w) {
  let price = [12, 18, 28].map((x) =>
    textSign('特价 ' + x + '元', '#f7dc8c', '#932618', 'Swatow Kai', 'small'),
  )
  for (let i = 0; i < 3; i++) {
    if (i === 1) continue
    let g = Fwd(f, (i - 1) * 1.568, -5.473, 0.005 * (i - 1))
    exclude(g, 1.58, 0.462)
    rack(g, 0, 1.544, 0, [0.274, 0.669, 1.047, 1.416, 1.783, 2.116, 2.508, 2.936], 0.434, 0x6d4634)
    for (let col = 0; col < 4; col++) {
      for (let j = 0; j <= 6; j++) {
        let h = [0.274, 0.669, 1.047, 1.416, 1.783, 2.116, 2.508][j],
          d = range(-0.045, 0.05),
          x = (col - 1.5) * 0.37
        if (j === 0 || j === 6 || (j === 5 && i === 2) || (col === 3 && i === 0)) {
          for (let t = 0; t < 2 + (j !== 5 && r() > 0.482 ? 1 : 0); t++)
            shoeCarton(g, x, h + 0.117 * t, d, (j * 2 + t + col + 3 * i) % 7, 0.026 * sin(74 * t), false)
        } else {
          gymShoe(
            g,
            x,
            h,
            d,
            0.162 + 0.593 * sin(j * 3 + col),
            (j * 5 + col + i * 2) % 9,
            0.954,
            j === 3 || j == 4 ? 1 : 0,
          )
        }
      }
    }
    for (let col = 0; col < 4; col++)
      for (let k = 0; k < 2; k++)
        shoeCarton(g, (col - 1.5) * 0.377, 2.935 + 0.119 * k, 0.028, 2 + col + k + i, 0.053 * r())
  }
  for (let side of [-1, 1]) {
    let g = Fwd(f, 1.394 * side, -0.658, side * 0.046),
      W = 1.786
    rack(g, 0, W, 0, [0.308, 0.589, 0.884, 1.185], 0.437, 0xa87e56)
    for (let j = 0; j <= 3; j++) {
      let y = [0.308, 0.589, 0.884, 1.185][j]
      for (let k = 0; k < 5; k++) {
        let a = (k - 2) * 0.344
        if (!j && (k === 1 || k === 2 || side > 0)) {
          shoeCarton(g, a, y, 0.026, k + side * 2 + 2 + j, range(-0.047, 0.071))
          continue
        }
        let c = (j * 4 + k + side * 2 + 4) % 9,
          sz = [0.818, 0.944, 0.79, 0.973, 0.944, 0.85, 1.021][(j * 2 + k) % 7]
        if (k === 3 && j === 3) {
          shoeCarton(g, a, y, 0, c, 0.06, false)
          gymShoe(g, a, y + 0.118, 0.016, 0.324, c, sz, 1)
        } else if ((k + 2 * j + side) % 4 === 0) {
          for (let o of [-1, 1])
            gymShoe(g, a + 0.062 * o, y, -0.021 + 0.038 * o, 1.382 + 0.046 * o, c, sz * 0.99, 1)
        } else gymShoe(g, a, y, range(-0.024, 0.035), range(0.174, 1.112), c, sz, 1)
      }
      if (j > 0 && !(j === 1 && side < 0)) {
        let xx = 0.415 * side + 0.179 * cos(j * 7)
        bx(g, xx, y - 0.052, 0.237, 0.229, 0.09, 0.007, 0xae9465, curtain)
        face(g, xx, y - 0.052, 0.241, 0.226, 0.084, price[j - 1])
      }
    }
    exclude(g, W + 0.041, 0.512, 0, 0)
    let wall = Fwd(f, side * (w * 0.5 - 0.385), -1.87, -side * 1.57)
    exclude(wall, 1.38, 0.31)
    rack(wall, 0, 1.34, 0, [0.303, 0.71, 1.11, 1.54, 1.932, 2.3, 2.65], 0.286, 0x73573a)
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 2; k++)
          shoeCarton(
            wall,
            (i - 1) * 0.399,
            [0.303, 0.71, 1.11, 1.54, 1.932, 2.3][j] + 0.126 * k,
            0.016,
            j + i + k,
            range(-0.042, 0.072),
          )
  }
  board(f, -1.296, 3.401, -5.135, 1.982, 0.366, '本店代客修鞋', '#ddc599', '#732515')
}
function bespoke(f, w, t, id) {
  let oldSeed = geometrySeed.seed
  geometrySeed.seed = id * 18229 + 998
  const q = w * 0.5
  bankID(105, 'outfitters')
  let depth = 6.374
  bx(f, 0, 2.014, -depth - 0.175, w, 4.072, 0.316, t === 4 ? 0xe0ab80 : 0xaeb093, oldLime)
  floorMesh(
    f,
    0,
    -3.226,
    w - 0.121,
    6.446,
    0.164,
    t === 4 ? tileOld : diamondPave,
    t === 4 ? 0xdebb94 : 0xd3d0be,
    1.633,
  )
  bx(f, 0, 3.836, -3.488, w, 0.442, 6.501, 0xd6c6a8, grain)
  exclude(f, w, 0.316, 0, -depth - 0.164)
  for (let s of [-1, 1]) {
    bx(f, s * (q - 0.093), 1.911, -3.289, 0.18, 3.694, 6.375, t === 4 ? 0xe6d1af : 0xd3d3b5, agedWall)
    exclude(f, 0.193, 6.377, s * (q - 0.093), -3.279)
    bx(
      f,
      s * (q - 0.186),
      0.801,
      -3.247,
      0.026,
      1.26,
      6.032,
      t === 4 ? 0x965c48 : 0x436f68,
      t === 4 ? wood : saltglaze,
    )
    for (let j = 0; j < 4; j++)
      bx(
        f,
        s * (q - 0.237 - 0.051 * j),
        1.765,
        -0.635 + 0.114 * j,
        0.112,
        3.226,
        0.145,
        j % 2 ? 0x295443 : 0x446d5b,
        shutter,
      )
    bx(f, s * (q - 0.369), 3.105, -0.423, 0.188, 0.372, 0.328, 0x94a08b, sheet)
    if (s < 0)
      face(
        f,
        s * (q - 0.383),
        2.351,
        -0.262,
        0.25,
        0.473,
        textSign('新货\n上市', '#eece9d', '#a33420', 'Swatow Kai', 'card'),
      )
  }
  for (let z of [-0.491, -2.456, -4.224]) {
    bx(f, 0.197, 3.327, z, 1.311, 0.061, 0.128, 0xc6b18a, roadRail)
    for (let k of [-1, 1]) {
      bar(
        f,
        0.196 - 0.637,
        3.286,
        z + k * 0.038,
        0.196 + 0.637,
        3.286,
        z + k * 0.038,
        0.024,
        0xf1dfba,
        bulbMat,
        9,
      )
      bar(f, k * 0.46 + 0.197, 3.329, z, k * 0.46 + 0.197, 3.621, z, 0.007, 0x53443c)
    }
    source(
      f(0.15, 2.834, z),
      t === 4 ? 0xffefd1 : 0xffdfb1,
      z < -3 ? 4.684 : z < -1 ? 4.04 : 4.322,
      6.489,
      'shop',
      V(0, -1, 0.053),
    )
  }
  let [bg, fg] = shopColors[t]
  board(
    f,
    0,
    4.044,
    3.501,
    w - 0.214,
    0.822,
    shopNames[t],
    bg,
    fg,
    t === 4 ? 'Swatow Hei' : 'Swatow Kai',
    'shop',
  )
  board(
    f,
    0,
    3.482,
    -0.55,
    w - 0.407,
    0.509,
    t === 3 ? '皮鞋　布鞋　运动鞋' : '童鞋　童装　学生服',
    '#3c4438',
    '#f4ddae',
  )
  if (t === 3) {
    shoeStore(f, w)
    outsideShoes(f)
  } else {
    childrensStore(f, w)
    clothingTrolley(f)
  }
  outfitInterior(f, w, t, id)
  geometrySeed.seed = oldSeed
  bankID(105, 'shops')
}
export { bespoke }
