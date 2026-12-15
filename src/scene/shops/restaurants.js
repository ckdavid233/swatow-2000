import {
  Fwd,
  PI,
  V,
  ball,
  bankID,
  bar,
  bx,
  cap,
  cos,
  exclude,
  face,
  grain,
  metal,
  mix,
  phase,
  rod,
  section,
  sin,
  source,
  steam,
  stone,
  surface,
} from '../core/geometry.js'
import { board, bulb, claybowl, cork, glassBlue, roadRail, sheet, tarp, textSign } from '../core/signs.js'
import {
  bowl,
  bronze,
  holder,
  lathe,
  oldEnamel,
  porcelain,
  riceBundle,
  saltglaze,
  sauce,
  steamer,
  stool,
  supper,
  tinpot,
  twist,
} from '../props/utensils.js'
import { agedWall, bulbMat, wood } from '../../materials/arcade.js'
import { fans } from '../props/appliances.js'
import { oiledWok, openLeaf, soot } from '../food/zongzi.js'
import { canteenSign, oldCooktop, oldGalley } from './piaoxiang.js'
import { floorMesh, tileOld } from '../architecture/arcades.js'
import { piaoxiangHall } from '../props/screen.js'

// Two places of memory. The two restaurants sit in their respective street scenes.
function cashbox(f, x, y, z) {
  let g = Fwd(f, x, z, -0.074)
  bx(g, 0, y + 0.057, 0, 0.349, 0.114, 0.24, 0x354044, sheet, true)
  bx(g, 0, y + 0.074, 0.128, 0.276, 0.049, 0.031, 0x6e6c56, metal)
  bx(g, 0, y + 0.197, -0.078, 0.289, 0.188, 0.077, 0xd6ceb4, claybowl, true)
  bx(g, 0, y + 0.217, -0.032, 0.231, 0.092, 0.014, 0x22332b, oldEnamel)
  for (let k = 0; k < 5; k++)
    for (let j = 0; j < 3; j++)
      bx(
        g,
        (k - 2) * 0.057,
        y + 0.132,
        0.026 + j * 0.036,
        0.046,
        0.026,
        0.027,
        k == 4 ? 0xac4732 : 0xd3cfbb,
        porcelain,
      )
}
function mosaicPier(f, x, z) {
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 23; j++)
      bx(
        f,
        x + (i - 0.5) * 0.126,
        0.225 + 0.128 * j,
        z,
        0.123,
        0.124,
        0.046,
        (j + i) % 2 ? 0xe3b346 : 0xece4b9,
        porcelain,
      )
  }
}
function arch(f, x, y, z, R, d, W, H, col = 0xe7dcc6, color = 0x94412b) {
  let g = Fwd(f, x, z)
  for (let s of [-1, 1]) {
    let width = (W - R * 2) / 2
    if (width > 0) bx(g, s * (R + width * 0.5), (0.16 + H) / 2, 0, width, H - 0.16, d, col, agedWall)
    bx(g, s * (R + 0.036), (0.16 + y) * 0.5, d / 2 + 0.034, 0.083, y - 0.16, 0.098, color, stone)
    for (let w0 of [0, 0.034, 0.079])
      bx(g, s * (R + 0.049 + w0), (0.16 + y) * 0.5, d / 2 + 0.081, 0.023, y - 0.16, 0.061, color, stone)
  }
  const pt = (u, v, back) => g(-cos(PI * u) * R, mix(y + R * sin(PI * u), H, v), d * back)
  for (let s of [-0.5, 0.5]) surface(34, 2, (u, v) => pt(u, v, s), agedWall, col)
  surface(34, 2, (u, v) => pt(u, 0, v - 0.5), agedWall, col)
  for (let layer of [0, 1, 2]) {
    let a = R + 0.036 + layer * 0.048
    for (let j = 0; j < 30; j++) {
      let v = (j) => g(-cos((PI * j) / 30) * a, y + sin((PI * j) / 30) * a, d / 2 + 0.034 + layer * 0.009)
      rod(v(j), v(j + 1), layer ? 0.021 : 0.053, color, stone, 1, 6)
    }
  }
}
function fanCage(f, x, y, z, r = 0.312) {
  fans(f, x, y, z, Math.min(0.31, r), 1)
}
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
function wokStation(f, w, x, z, isRice) {
  let b = Fwd(f, x, z, 0.021),
    wd = w,
    depth = 0.776
  bx(b, 0, 0.6, 0, wd, 0.889, depth, 0x5e584b, sheet)
  for (let i = 0; i < 3; i++) {
    let X = ((i - 1) * (wd - 0.024)) / 3
    bx(b, X, 0.602, 0.39, wd / 3 - 0.046, 0.806, 0.039, 0x8e9385, soot)
    bar(b, X - 0.099, 0.896, 0.456, X + 0.099, 0.896, 0.456, 0.013, 0xe2d6b7, metal)
    for (let n of [-1, 1])
      bar(b, X + n * 0.099, 0.896, 0.405, X + n * 0.099, 0.896, 0.455, 0.013, 0xe4d5b9, metal)
  }
  bx(b, 0, 1.081, 0, wd + 0.057, 0.069, depth + 0.055, 0xbfb499, soot, true)
  for (let i of [-1, 1]) {
    bx(b, (wd * 0.5 - 0.038) * i, 1.127, 0, 0.037, 0.047, depth - 0.02, 0x786e55, metal)
  }
  for (let j = 0; j < 3; j++) {
    let L = ((j - 1) * wd) / 3
    if (isRice && j === 2) {
      openLeaf(b, L, 1.118, 0.146, 0.308)
      holder(b, L + 0.071, 1.117, -0.223)
      for (let j = 0; j < 4; j++) bowl(b, L - 0.146, 1.124 + j * 0.038, -0.162, 0.109)
    } else if (!isRice && j === 0) {
      cap(b, L, 1.12, 0, L, 1.186, 0, 0.236, 0.244, 0x393225, soot, 43)
      lathe(
        b,
        L,
        1.167,
        0,
        [
          [0, 0],
          [0.109, 0.002],
          [0.178, 0.029],
          [0.284, 0.117],
          [0.312, 0.159],
          [0.282, 0.131],
          [0.165, 0.047],
          [0.091, 0.019],
          [0.001, 0.014],
        ],
        0x423528,
        oiledWok,
        58,
      )
      steam.push([b(L, 1.3, 0).toArray(), 0.273, 1.277, 0.718])
    } else {
      steamer(
        b,
        L,
        1.118,
        -0.021,
        0.286,
        isRice ? (j === 0 ? 4 : 1) : j === 1 ? 1 : 3,
        isRice ? j === 0 : j === 2,
        isRice,
      )
    }
  }
  if (isRice) {
    const yy = 2.489
    for (let u of [-wd * 0.487, wd * 0.487])
      bar(b, u, 1.108, -0.265, u, yy, -0.265, 0.018, 0x7c745f, metal, 9)
    bar(b, -wd * 0.5, yy, -0.265, wd * 0.5, yy, -0.265, 0.022, 0x746a58, metal, 9)
    for (let j = 0; j < 5; j++) {
      let x = (j - 2) * 0.274 + 0.201 + 0.027 * sin(j),
        h = yy - 0.339 - 0.143 * (j % 2)
      let a = b(x, yy, -0.258),
        knot = b(x - 0.017, h + 0.147, -0.253)
      twist(b, a, knot, 1.17, 12)
      for (let k = 0; k < 3 + (j % 2); k++) {
        let u = x + 0.083 * sin(k * 3.2 + 2.23),
          v = -0.253 + 0.076 * cos(k * 2.196),
          y = h - 0.079 * k
        rod(knot, b(u, y + 0.112, v), 0.0028, 0xbe884c, cork, 1, 5)
        riceBundle(b, u, y, v, 0.93 + 0.086 * sin(k + j), 0.83 + 2.48 * k + j * 0.3, true)
      }
    }
    face(
      b,
      0,
      0.635,
      0.445,
      1.936,
      0.434,
      textSign('甜咸双烹　糯米粽球', '#902715', '#f9dd99', 'Swatow Kai', 'board'),
    )
  }
  oldCooktop(b, w, isRice)
  exclude(b, w + 0.026, depth + 0.069)
}
function kitchenHouse(f, w, isRice) {
  let prev = [phase, section],
    w0 = w * 0.5 - 0.157,
    depth = isRice ? 7.93 : 6.417
  bankID(402, 'kitchen')
  let wall = isRice ? 0xc9bd9c : 0xdbd6c6,
    mold = isRice ? 0x822e1c : 0x302819
  let d = isRice ? -0.87 : -0.61
  bx(f, 0, 0.021, -depth * 0.5, w, 0.27, depth + 0.55, 0x635843, stone)
  floorMesh(f, 0, -depth * 0.5, w - 0.251, depth + 0.095, 0.165, tileOld, isRice ? 0xaaa98e : 0xbcc1aa, 1.356)
  bx(f, 0, 3.873, -depth * 0.497, w + 0.04, 0.64, depth + 0.46, 0x9c937b, grain)
  for (let s of [-1, 1]) {
    bx(f, w0 * s, 1.978, -depth * 0.5, 0.232, 3.831, depth + 0.24, wall, agedWall)
    bx(
      f,
      (w0 - 0.126) * s,
      0.763,
      -depth * 0.5,
      0.036,
      1.193,
      depth - 0.082,
      isRice ? 0xc3b284 : 0xb9cdb6,
      saltglaze,
    )
    bx(f, (w0 - 0.155) * s, 1.385, -depth * 0.5, 0.042, 0.079, depth - 0.081, mold, oldEnamel)
    exclude(f, 0.272, depth + 0.132, w0 * s, -depth * 0.5)
  }
  bx(f, 0, 1.966, -depth, w, 3.689, 0.283, wall, agedWall)
  bx(f, 0, 0.762, -depth + 0.163, w, 1.191, 0.041, 0xa9beac, saltglaze)
  bx(f, 0, 1.386, -depth + 0.188, w, 0.073, 0.051, mold, oldEnamel)
  exclude(f, w, 0.31, 0, -depth)
  const back = Fwd(f, 0, -depth + 0.216)
  if (isRice) {
    bx(back, 0.114, 1.546, 0, 1.396, 2.69, 0.078, 0x4e3926, wood)
    for (let k = 0; k < 2; k++) {
      let g = Fwd(back, -0.189 + k * 0.627, 0.041)
      bx(g, 0, 1.512, 0, 0.588, 2.514, 0.079, mold, wood)
      bx(g, 0, 1.865, 0.048, 0.477, 1.377, 0.044, 0x383f38, glassBlue)
      for (let Y of [1.458, 1.944, 2.391]) bx(g, 0, Y, 0.088, 0.538, 0.048, 0.044, 0x603019, wood)
      bx(g, 0, 1.812, 0.075, 0.036, 1.454, 0.054, 0x744025, wood)
      ball(g, k ? -0.215 : 0.215, 1.14, 0.113, 0.033, bronze, metal)
    }
  }
  if (isRice) {
    // A red and gold shop sign, a shared alley and the arched entrance inside it.
    canteenSign(f, 0, 4.057, 3.495, w - 0.214, 0.866, '老妈宫粽球', 0x752721, 0xf7d897, 'kai', wood)
    tarp(f, w - 0.602, 1.598, 3.41, 2.832, 3.309, 0x97331f, 0xe7c892, 16, 0.167)
    arch(f, 0, 1.893, -2.831, 1.216, 0.19, w - 0.181, 3.592, 0xd1bd96, 0xa95437)
    for (let s of [-1, 1]) {
      bx(f, s * 2.003, 1.795, -2.827, 1.444, 3.398, 0.24, wall, agedWall)
      board(
        f,
        1.684 * s,
        1.845,
        -2.61,
        0.288,
        2.268,
        s < 0 ? '老店传来乡土味' : '清香留在竹箬中',
        '#9a2c17',
        '#efbf61',
        'Swatow Kai',
        'plain',
      )
      exclude(f, 1.476, 0.264, s * 1.984, -2.827)
    }
    notice(f, -2.2, 1.802, -2.603, 0.562, 0.87, '供　应', '粽 球\n甜 粿\n糯米饭', false)
    board(f, 0, 3.301, -2.667, 1.654, 0.43, '甜咸双烹', '#19372f', '#f6d38d', 'Swatow Kai', 'gold')
    const g = Fwd(f, -w0 + 0.198, -4.451, PI / 2)
    notice(
      g,
      0.397,
      1.955,
      0.013,
      1.204,
      1.048,
      '本店小食',
      '双烹粽球　鲜肉粽\n薏米甜汤　粿汁\n蚝烙　　工夫茶',
    )
    supper(f, 1.415, -4.23, 0.077, 0.866, true)
    stool(f, 1.369, -3.501, 0.147)
    stool(f, 1.525, -5.021, -0.21)
    bulb(f, 0.001, 2.881, -4.732, 1.193, 0xffcb80, 6.28, 5.957, 0.98)
    bulb(f, -1.18, 2.921, -1.287, 1.124, 0xffd289, 5.236, 5.771, 0.915)
    bulb(f, 0.62, 2.98, -6.886, 0.828, 0xffbd69, 3.63, 5.195, 0.873)
    board(f, 0.049, 3.092, -0.186, 2.319, 0.55, '球粽宮媽老', '#d2b881', '#39261d', 'Swatow Kai', 'plain')
    wokStation(f, 2.34, -1.099, -0.586, true)
    source(f(-0.538, 1.923, 0.036), 0xffe5c1, 2.466, 2.086, 'shop', V(-0.13, -1, -0.28))
    source(f(0.62, 1.647, -0.982), 0xffcc8c, 0.471, 1.643, 'shop', V(-0.64, -0.521, 0.306))
    fanCage(Fwd(f, w0 - 0.191, -1.605, -PI / 2), 0, 2.62, 0.048, 0.303)
    // Fitted serving shelf with bowls, sauces and a telephone-sized till.
    let g2 = Fwd(f, 1.795, -0.74, -0.037)
    bx(g2, 0, 0.61, 0, 1.177, 0.883, 0.821, 0x743821, wood)
    bx(g2, 0, 1.069, 0, 1.245, 0.081, 0.863, 0xceb687, stone)
    for (let i of [-1, 1]) bx(g2, i * 0.261, 0.615, 0.421, 0.471, 0.685, 0.039, 0x994a28, wood)
    exclude(g2, 1.252, 0.86)
    cashbox(g2, 0.272, 1.114, -0.029)
    for (let u of [-0.412, -0.149]) for (let i = 0; i < 6; i++) bowl(g2, u, 1.113 + i * 0.042, -0.105, 0.119)
    tinpot(g2, -0.318, 1.117, 0.167, 0.714)
    sauce(g2, 0.134, 1.114, 0.202, 1)
    holder(g2, -0.023, 1.114, 0.167)
    stool(f, 1.636, -1.716, -0.129)
    board(f, -2.405, 2.138, -0.036, 0.246, 1.331, '新鲜出炉', '#984024', '#eac998', 'Swatow Kai', 'plain')
    bx(f, 1.549, 1.818, -7.52, 0.98, 2.21, 0.258, 0x7a2916, wood)
    board(f, 1.551, 1.838, -7.345, 0.745, 2.093, '老媽宮粽球', '#e1c576', '#971e14', 'Swatow Kai', 'gold')
    fanCage(back, -1.683, 2.384, 0.06, 0.429)
    board(f, 2.069, 2.19, 2.972, 0.403, 1.819, '新关街', '#36473a', '#f1db9a', 'Swatow Kai', 'plain')
  } else {
    const z = -0.36
    // Narrow tiled proscenium and twin service windows with hand-painted enamel menus.
    for (let s of [-1, 1]) {
      let x = 1.56 * s
      bx(f, x, 0.623, z, 1.582, 0.927, 0.206, 0x8c472d, grain)
      bx(f, x, 1.109, z + 0.027, 1.647, 0.079, 0.416, 0xddd0af, stone)
      exclude(f, 1.745, 0.357, x, z)
      bx(f, 0.815 * s, 1.842, z, 0.206, 3.411, 0.238, 0xd6cdad, grain)
      board(
        f,
        0.813 * s,
        1.982,
        z + 0.172,
        0.182,
        2.362,
        s < 0 ? '小店春风迎远客' : '潮州风味满城香',
        '#ae2613',
        '#e5b562',
        'Swatow Kai',
        'plain',
      )
      mosaicPier(f, (w0 - 0.283) * s, z + 0.055)
      for (let Y of [1.206, 1.956, 2.737]) bx(f, x, Y, z + 0.068, 1.3, 0.054, 0.056, 0x56534a, metal)
      for (let i of [0, 1, 2])
        bx(f, x + (i - 1) * 0.634, 1.961, z + 0.069, 0.038, 1.56, 0.046, 0x636455, metal)
      let rows =
        s < 0
          ? ['蚝烙　韭菜粿', '无米粿　笋粿', '炒糕粿　鲎粿', '粿汁　粿条汤']
          : ['鸭母捻　甜粿', '炒面　炒粿条', '鱼丸汤　粿品', '鼠曲粿　春卷']
      for (let i = 0; i < rows.length; i++) {
        let y = 2.527 - i * 0.303
        face(
          f,
          x,
          y,
          z + 0.146,
          1.212,
          0.243,
          textSign(rows[i], '#221b14', i % 2 ? '#418bbc' : '#d45525', 'Swatow Hei', 'decal'),
        )
      }
      bx(f, x, 3.128, z, 1.611, 0.707, 0.207, 0xd3c5a4, grain)
      bx(f, x, 2.806, z + 0.093, 1.462, 0.038, 0.046, 0x6c5843, wood)
      if (s < 0) {
        bx(f, x, 0.618, z - 0.574, 1.483, 0.916, 0.849, 0x963e22, wood)
        for (let j = -1; j <= 1; j++)
          for (let i = 0; i < 5; i++) bowl(f, x + j * 0.352, 1.115 + i * 0.034, z - 0.13, 0.132, 0xf1debc)
        for (let j = -1; j <= 1; j++) sauce(f, x + j * 0.154, 1.147, z + 0.148, j === 0)
        tinpot(f, x - 0.293, 1.121, z - 0.478, 1)
        holder(f, x + 0.485, 1.143, z + 0.108)
        exclude(f, 1.546, 1.114, x, z - 0.53)
      }
    }
    bx(f, 0, 3.207, z, 1.656, 0.652, 0.242, 0xcec79f, grain)
    board(f, 0, 3.16, z + 0.175, 1.254, 0.268, '潮汕风味', '#972414', '#e8b45c', 'Swatow Kai', 'menu')
    board(f, -0.61, 2.827, z + 0.134, 0.238, 0.144, '39', '#1c4181', '#edf1dc', 'Swatow Hei', 'plain')
    tube(f, 0, 3.209, 0.836, 1.37, 0, 6.17)
    piaoxiangHall(f, w0, back, depth)
    bulb(f, 1.193, 2.831, -1.142, 0.976, 0xffb668, 4.411, 5.24, 0.876)
    wokStation(f, 2.163, 1.339, -1.274, false)
    let g = Fwd(f, -1.637, -1.54)
    bx(g, 0, 0.663, 0, 1.263, 1.013, 0.413, 0x73523b, wood)
    exclude(g, 1.291, 0.427)
    cashbox(g, 0.086, 1.169, 0.015)
  }
  oldGalley(f, null, isRice)
  bankID(...prev)
}

export { cashbox, fanCage, kitchenHouse, notice, tube }
