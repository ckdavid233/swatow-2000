import { lathe, stool } from '../props/utensils.js'
import {
  Fwd,
  PI,
  bankID,
  bar,
  bx,
  cap,
  cos,
  curve,
  ell,
  exclude,
  face,
  grain,
  mechanize,
  metal,
  pathRod,
  phase,
  pick,
  range,
  rod,
  section,
  sin,
  solid,
  stone,
  surface,
  tau,
} from '../core/geometry.js'
import {
  board,
  bulb,
  claybowl,
  curtain,
  glassBlue,
  roadRail,
  rubberMat,
  tarp,
  textSign,
} from '../core/signs.js'
import { agedWall, wood } from '../../materials/arcade.js'
import { tin } from '../props/tins.js'
import { cashbox } from './restaurants.js'
import { clothing, grains, oldEnamel, oxide } from '../../materials/tableware.js'
import { tube } from '../props/shop-fixtures.js'

function bottled(f, x, y, z, index, k = 1, styled = true) {
  let R = 0.041 * k,
    h = 0.272 * k,
    c = [0x4e4727, 0x673821, 0x324337, 0x74301b, 0x381b0e][index % 5]
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.001, 0],
      [R * 0.87, 0],
      [R, 0.012],
      [R, h * 0.653],
      [R * 0.924, h * 0.715],
      [R * 0.414, h * 0.817],
      [R * 0.39, h],
      [0.001, h],
    ],
    c,
    oldEnamel,
    12,
  )
  cap(
    f,
    x,
    y + h * 0.955,
    z,
    x,
    y + h * 1.014,
    z,
    R * 0.494,
    R * 0.51,
    index % 2 ? oxide : 0xcba054,
    metal,
    12,
  )
  cap(
    f,
    x,
    y + h * 0.127,
    z,
    x,
    y + h * 0.531,
    z,
    R * 1.009,
    R * 1.017,
    [0xa6261b, 0xe7c574, 0xf4e5bf, 0xb33922][index % 4],
    clothing,
    14,
  )
  if (styled) {
    let t = ['油', '醋', '酱', '茶'][index % 4]
    face(
      f,
      x,
      y + h * 0.329,
      z + R * 1.04,
      R * 1.51,
      h * 0.309,
      textSign(
        t,
        index % 2 ? '#a22c15' : '#ddbb74',
        index % 2 ? '#f4dfa4' : '#752815',
        'Swatow Kai',
        'plain',
      ),
    )
  }
}
function payphone(f, x, z) {
  let b = Fwd(f, x, z, -0.018)
  // Pressed steel backplate, pushbuttons, cradle and coiled receiver cord.
  bx(b, 0, 0.731, 0, 0.546, 1.109, 0.32, 0x645040, wood)
  bx(b, 0, 1.239, 0.013, 0.678, 0.066, 0.501, 0x71462c, wood, true)
  bx(b, 0, 1.615, -0.073, 0.571, 0.691, 0.37, 0x9b2518, claybowl, true)
  bx(b, 0.055, 1.644, 0.129, 0.363, 0.549, 0.061, 0xb43924, oldEnamel, true)
  bx(b, 0.061, 1.839, 0.164, 0.245, 0.086, 0.021, 0x292d24, rubberMat, true)
  bx(b, 0.042, 1.834, 0.178, 0.173, 0.055, 0.007, 0x68936e, glassBlue)
  face(b, 0.055, 1.752, 0.166, 0.186, 0.049, textSign('公用电话', '#eee2ba', '#8e2d1a', 'Swatow Hei', 'menu'))
  const strokes = [
    [0, 1, 2, 3, 4, 5],
    [1, 2],
    [0, 1, 6, 4, 3],
    [0, 1, 2, 6, 3],
    [5, 6, 1, 2],
    [0, 5, 6, 2, 3],
    [0, 5, 6, 4, 2, 3],
    [0, 1, 2],
    [0, 1, 2, 3, 4, 5, 6],
    [0, 1, 5, 6, 2, 3],
    [7, 8, 6],
    [9, 10, 11, 12],
  ]
  const trace = [
    [-0.83, 1, 0.83, 1],
    [1, 0.91, 1, 0.075],
    [1, -0.075, 1, -0.91],
    [0.83, -1, -0.83, -1],
    [-1, -0.91, -1, -0.075],
    [-1, 0.075, -1, 0.91],
    [-0.83, 0, 0.83, 0],
    [-0.76, 0.67, 0.76, -0.67],
    [-0.76, -0.67, 0.76, 0.67],
    [-0.62, 1, -0.62, -1],
    [0.62, 1, 0.62, -1],
    [-1, 0.39, 1, 0.39],
    [-1, -0.39, 1, -0.39],
  ]
  function mark(X, Y, Z, id, sc, col) {
    for (let r of strokes[id]) {
      let [a, b0, c, d] = trace[r]
      bar(
        b,
        X + a * 0.006 * sc,
        Y + b0 * 0.009 * sc,
        Z,
        X + c * 0.006 * sc,
        Y + d * 0.009 * sc,
        Z,
        0.00135 * sc,
        col,
        rubberMat,
        5,
      )
    }
  }
  for (let j = 0; j < 4; j++) mark(0.065 + j * 0.017, 1.834, 0.1821, 0, 0.89, 0xabb59b)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      bx(b, -0.03 + i * 0.086, 1.678 - j * 0.062, 0.171, 0.061, 0.048, 0.027, 0x402a21, rubberMat, true)
      bx(
        b,
        -0.03 + i * 0.086,
        1.683 - j * 0.062,
        0.186,
        0.048,
        0.031,
        0.021,
        i + j === 5 ? 0xdcb055 : 0xe0d5bf,
        oldEnamel,
        true,
      )
      mark(
        -0.03 + i * 0.086,
        1.683 - j * 0.062,
        0.1968,
        j === 3 ? [10, 0, 11][i] : j * 3 + i + 1,
        1,
        0x2b140f,
      )
    }
  bx(b, 0.063, 1.409, 0.184, 0.219, 0.034, 0.044, 0x291d18, metal)
  for (let h of [1.485, 1.828]) bx(b, -0.201, h, 0.157, 0.116, 0.152, 0.169, 0x371611, rubberMat, true)
  let handle = b(-0.193, 1.646, 0.241),
    forward = b(0, 0, 1).sub(b(0, 0, 0))
  let received = mechanize(handle, forward, 0.347, 8)
  let line = curve([
    b(-0.152, 1.416, 0.201),
    b(-0.198, 1.466, 0.282),
    b(-0.222, 1.644, 0.302),
    b(-0.214, 1.832, 0.268),
    b(-0.156, 1.894, 0.21),
  ])
  pathRod(line.getPoints(18), 0.039, 0x3c2420, rubberMat, 10)
  for (let h of [1.453, 1.863]) {
    ell(b(-0.185, h, 0.237), 0.078, 0.085, 0.074, 0x42201a, rubberMat, b.a)
    ell(b(-0.164, h, 0.192), 0.072, 0.061, 0.036, 0xa3321c, claybowl, b.a)
  }
  received()
  let spring = mechanize(handle, forward, 0.347, 9)
  let cord = curve([
    b(-0.168, 1.414, 0.286),
    b(-0.252, 1.031, 0.322),
    b(-0.334, 0.791, 0.231),
    b(-0.421, 0.937, 0.231),
    b(-0.337, 1.34, 0.092),
    b(-0.259, 1.442, 0.04),
  ])
  let prev = cord.getPoint(0)
  for (let i = 1; i <= 209; i++) {
    let t = i / 209,
      p = cord.getPoint(t),
      a = t * TAUlocal(37)
    p.x += 0.012 * cos(a)
    p.z += 0.013 * sin(a)
    rod(prev, p, 0.0052, 0x30241d, rubberMat, 1, 4)
    prev = p
  }
  spring()
  function TAUlocal(n) {
    return tau * n
  }
  face(
    b,
    -0.001,
    1.029,
    0.172,
    0.394,
    0.253,
    textSign('市内电话\n国内长途', '#dacba9', '#3f3930', 'Swatow Hei', 'card'),
  )
  exclude(b, 0.725, 0.543)
}
function groceries(f, w) {
  let prev = [phase, section]
  bankID(403, 'grocery')
  let depth = 2.26,
    span = w - 0.406,
    fg = Fwd(f, -0.359, 0)
  bx(f, 0, 1.988, -depth - 0.24, w, 3.992, 0.48, 0x635638, agedWall)
  bx(f, 0, 0.044, -1.19, w, 0.247, 2.59, 0xa59472, stone)
  bx(f, 0, 3.757, -1.295, w, 0.329, 2.433, 0x544535, wood)
  for (let s of [-1, 1]) {
    bx(f, s * (w * 0.5 - 0.181), 1.872, -1.318, 0.364, 3.668, 2.412, 0xbeb18c, grain)
    for (let j = 0; j < 4; j++)
      bx(f, s * (w * 0.5 - 0.255 - j * 0.065), 1.735, -0.051 - j * 0.059, 0.065, 3.14, 0.236, 0x436655, wood)
  }
  board(f, 0, 4.044, 3.465, w - 0.16, 0.815, '利民食杂店', '#294938', '#ede0ac', 'Swatow Kai', 'shop')
  board(
    f,
    -0.197,
    3.286,
    -0.129,
    w - 0.639,
    0.408,
    '日用百货　糖饼凉果　油盐酱醋',
    '#e6c78c',
    '#692815',
    'Swatow Kai',
    'menu',
  )
  tarp(f, w - 0.215, 1.828, 3.412, 2.722, 3.209, 0x28585b, 0xd2ba87, 14, 0.238)
  let ad = Fwd(f, 2.261, 3.924, PI / 2)
  for (let x of [-1, 1])
    bar(f, 2.26, 3.091 + x * 0.772, 2.706, 2.26, 3.091 + x * 0.772, 4.196, 0.022, 0x4d3b27, metal)
  for (let s of [0, PI])
    board(
      Fwd(ad, 0, 0, s),
      0,
      3.146,
      0.02,
      0.503,
      1.746,
      '公用电话',
      '#dfd3a5',
      '#9c2311',
      'Swatow Hei',
      'plain',
    )
  for (let y of [2.211, 4.081]) bx(ad, 0, y, 0, 0.629, 0.076, 0.168, 0x752a1e, roadRail)
  // Shop stock. Label panels, caps, individual tins, labels and price slips sit on solid shelves.
  for (let c = 0; c < 5; c++) {
    let g = Fwd(f, -1.915 + 0.957 * c, -1.801)
    for (let s of [-1, 1]) bx(g, s * 0.479, 1.645, -0.116, 0.046, 2.964, 0.584, 0x704427, wood)
    for (let j = 0; j < 7; j++) {
      let y = 0.224 + j * 0.409
      bx(g, 0, y, -0.11, 0.958, 0.046, 0.578, 0x9b6834, wood)
      bx(g, 0, y - 0.039, 0.166, 0.94, 0.054, 0.032, 0x694324, wood)
      if ((j + c) % 3 === 1)
        face(
          g,
          -0.109,
          y - 0.025,
          0.193,
          0.148,
          0.071,
          textSign(['1.80', '2.50', '4.50'][j % 3], '#e9d9ad', '#77341b', 'Swatow Hei', 'plain'),
        )
      let type = (c * 5 + j) % 4
      for (let n = 0; n < (type == 0 ? 8 : type == 1 ? 6 : 5); n++) {
        let f2 = Fwd(
          g,
          -0.412 + n * (type == 0 ? 0.116 : type == 1 ? 0.153 : 0.194),
          range(-0.065, 0.062),
          0.043 * sin(j + n * 19),
        )
        if (type === 0) bottled(f2, 0, y + 0.024, 0, j + (n % 2), range(0.913, 1.21), n % 3 !== 2)
        else if (type === 1) {
          let h = 0.229 + 0.029 * sin(c + j)
          tin(f2, 0, y + 0.029, 0, h, 0.071, [0x902d13, 0xb07825, 0x265856, 0x996931][(j + n) % 4], true)
          if (j % 2)
            face(
              f2,
              0,
              y + h / 2,
              0.075,
              0.096,
              0.128,
              textSign('茶', '#dbc58d', '#723916', 'Swatow Kai', 'card'),
            )
        } else {
          let h = range(0.19, 0.304),
            p = pick([0xdfb75f, 0xb54b28, 0x3c7770, 0x763324, 0xce9154, 0x893923, 0x52271e, 0x295a63])
          bx(f2, 0, y + 0.035 + 0.5 * h, 0, 0.169, h, 0.146, p, clothing)
          bx(f2, 0, y + 0.033 + 0.276 * h, 0.075, 0.163, 0.015, 0.01, 0xe4d596, curtain)
          bx(f2, 0, y + 0.033 + 0.77 * h, 0.075, 0.163, 0.013, 0.01, 0xeac981, curtain)
          let label = ['凤凰茶', '花生糖', '橄榄菜', '麦乳精', '冬瓜册'][(j + c) % 5]
          face(
            f2,
            0,
            y + 0.028 + 0.5 * h,
            0.079,
            0.146,
            0.084,
            textSign(label, '#e1ba76', '#6c2613', 'Swatow Kai', 'plain'),
          )
        }
      }
    }
  }
  // Glass-fronted cabinet, trays of biscuits and loose fruit preserves.
  let counter = Fwd(f, -0.696, -0.317, -0.018)
  let U = 1.614
  for (let j = 0; j < 3; j++) {
    let y = 0.267 + j * 0.359
    bx(counter, 0, y, 0.062, U * 2, 0.052, 0.708, 0x754529, wood)
    bx(counter, 0, y + 0.017, 0.413, U * 2, 0.048, 0.034, 0xc39756, metal)
    if (j === 2) break
    for (let k = -3; k <= 3; k++) {
      let X = k * 0.446
      bx(counter, X, y + 0.098, 0.148, 0.424, 0.145, 0.489, 0xb78752, wood)
      bx(counter, X, y + 0.174, 0.149, 0.408, 0.027, 0.473, 0x865826, wood)
      for (let n = 0; n < 10; n++) {
        let h = y + 0.189 + Math.floor(n / 5) * 0.041
        ell(
          counter(X + sin(n * 2.399) * 0.136, h, 0.158 + cos(n * 2.399) * 0.164),
          0.054,
          0.031,
          0.044,
          [0xa9561d, 0x88522a, 0xd39f4f, 0x835a35, 0xad3215][(k + j + 5) % 5],
          grains,
          n,
        )
      }
      face(
        counter,
        X,
        y + 0.093,
        0.417,
        0.214,
        0.096,
        textSign(
          ['糖冬瓜', '贡　糖', '朥　饼', '陈　皮', '橄　榄', '咸水梅', '牛轧糖'][k + 3],
          '#e8d5a7',
          '#4d3821',
          'Swatow Kai',
          'plain',
        ),
      )
    }
  }
  for (let u of [-U, -U / 3, U / 3, U]) bx(counter, u, 0.611, 0.424, 0.039, 0.769, 0.035, 0x655138, metal)
  for (let u of [-U, U]) bx(counter, u, 0.611, 0.006, 0.06, 0.792, 0.757, 0x976837, wood)
  bx(counter, 0, 0.211, 0.055, U * 2, 0.178, 0.689, 0x355949, wood)
  bankID(403, 'grocer-glass')
  surface(3, 1, (u, v) => counter((u - 0.5) * U * 2, 0.28 + 0.68 * v, 0.421), glassBlue, 0xc8ded3, true)
  bankID(403, 'grocery')
  for (let n = 0; n < 6; n++) {
    let x = -1.336 + n * 0.183
    bottled(counter, x, 1.017, 0.243, n, 1.154)
    bottled(counter, x, 1.017, -0.012, n + 2, 1.28, false)
  }
  for (let n = 0; n < 3; n++) {
    let x = -0.143 + n * 0.331
    tin(counter, x, 1.021, 0.142, 0.264 + 0.045 * n, 0.139, [0x234e40, 0x842b19, 0xae421a][n], true)
    face(
      counter,
      x,
      1.161,
      0.289,
      0.206,
      0.117,
      textSign(['话　梅', '甘　草', '糖　葱'][n], '#e1c18a', '#7a2715', 'Swatow Kai', 'plain'),
    )
  }
  cashbox(counter, 1.184, 1.015, 0.093)
  exclude(counter, U * 2 + 0.07, 0.779, 0, 0.052)
  // The side opening is small and used only for the telephone.
  let b = Fwd(f, 1.663, 0.047)
  payphone(b, 0, 0)
  board(f, 1.637, 2.374, 0.147, 0.962, 0.327, '公用电话', '#ebd7a4', '#9f301b', 'Swatow Hei', 'small')
  stool(f, 0.936, 0.441, -0.429)
  bulb(f, -0.286, 2.788, 0.321, 1.21, 0xffd089, 5.595, 5.6, 1.034)
  tube(f, -0.144, 2.947, -1.366, 1.477, 0, 4.11)
  // Air-dried snack chains and paper pennants.
  bar(f, -2.414, 2.903, -0.292, 2.491, 2.918, -0.295, 0.016, 0x503627, metal)
  for (let i = 0; i < 7; i++) {
    let x = -2.262 + i * 0.165,
      drop = range(0.29, 0.78),
      h = 2.768,
      k = Fwd(f, x, -0.175 - 0.03 * sin(i), 0.03 * sin(i * 4))
    let c = [0xad3820, 0xc59c23, 0x8e2222, 0x43644a, 0x984632][i % 5]
    bar(k, 0, h + 0.131, -0.128, 0, h - drop, 0, 0.006, 0x463921, solid, 5)
    for (let t = 0; t < Math.ceil(drop / 0.236); t++) {
      let y = h - 0.227 * t
      bx(k, 0, y, 0, 0.148, 0.22, 0.036, c, oldEnamel, true)
      for (let u of [-0.091, 0.091]) bx(k, 0, y + u, 0.019, 0.151, 0.012, 0.012, 0xdba957, clothing)
      face(
        k,
        0,
        y,
        0.028,
        0.123,
        0.087,
        textSign(i % 2 ? '果丹皮' : '话梅糖', '#dbb777', '#942b18', 'Swatow Kai', 'plain'),
      )
    }
  }
  bankID(...prev)
}

export { groceries }
