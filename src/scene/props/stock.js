import {
  Fwd,
  PI,
  T,
  V,
  bankID,
  bar,
  bx,
  cos,
  ell,
  emit,
  exclude,
  exp,
  face,
  geometrySeed,
  grain,
  max,
  metal,
  mix,
  pathRod,
  pow,
  r,
  range,
  rod,
  sin,
  sm,
  solid,
  source,
  sqrt,
  tau,
} from '../core/geometry.js'
import { board, curtain, roadRail, rubberMat, sheet, textSign } from '../core/signs.js'
import { oldLime, shutter } from '../architecture/relief.js'
import { floorMesh, tileOld } from '../architecture/arcades.js'
import { diamondPave } from '../shops/barber.js'
import { agedWall, bulbMat, wood } from '../../materials/arcade.js'
import { shopColors, shopNames } from '../shops/catalogue.js'
import { saltglaze } from './utensils.js'
import { clothingTrolley, outsideShoes } from '../shops/frontages.js'
import { childrensStore } from './clothes.js'
import { outfitInterior } from '../shops/retail.js'

// Inventory in the two display bays. All measurements in metres.
// Shoe lasts are shared between instances. Mesh ribbons follow each separate layer of rubber,
// fabric upper, rand, eye stay and matching tongue instead of a single solid silhouette.
const outfitMeshes = new Map()
function makeGrid(R, C, pt) {
  let vert = [],
    ix = [],
    tex = []
  for (let i = 0; i <= R; i++)
    for (let j = 0; j <= C; j++) {
      let u = i / R,
        v = j / C,
        p = pt(u, v)
      vert.push(p.x, p.y, p.z)
      tex.push(u, v)
      if (i && j) {
        let a = i * (C + 1) + j
        ix.push(a - C - 2, a - 1, a, a - C - 2, a, a - C - 1)
      }
    }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vert, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
function unitSurface(key, R, C, pt, f, y, scale, c, m = solid) {
  if (!outfitMeshes.has(key)) outfitMeshes.set(key, makeGrid(R, C, pt))
  emit(outfitMeshes.get(key), m, c, f(0, y, 0), V(scale, scale, scale), f.a)
}
const sneakers = [
  [0xe5dac7, 0x345789, 0xe6dac4],
  [0x872827, 0xe5d5bb, 0xdeb889],
  [0x244764, 0xe4cfb2, 0xdbc99f],
  [0x352c27, 0x8b553b, 0x31271f],
  [0xddcfc6, 0x9d2825, 0xe2d8c4],
  [0xdab372, 0x462a1f, 0xb28655],
  [0x3b4d41, 0xffe09e, 0xcca784],
  [0xce4935, 0xece5d0, 0xc9b898],
  [0x263039, 0xa6a292, 0xd0b792],
]
const shoeIvory = 0xf2e6ca
function gymShoe(F, x, y, z, yaw, scheme = 4, sz = 1, detail = 1) {
  let f = Fwd(F, x, z, yaw),
    [main, trim, gum] = sneakers[scheme],
    dark = scheme === 3,
    flat = dark || scheme === 5 || scheme === 1,
    capTone = flat ? (dark ? 0x4e4034 : main) : shoeIvory
  let side = scheme === 2 || scheme === 3 || scheme === 5 ? 1 : 0
  const layer = (name, n, m, p, col, mat) =>
    unitSurface('last' + name + detail + (flat ? 'f' : 's'), n, m, p, f, y, sz, col, mat)
  let XYZ = (x, y, z) => f(x * sz, y * sz + y0, z * sz),
    y0 = y,
    sqr = (x) => x * x,
    fall = (x, d, s) => exp(-sqr((x - d) / s)),
    width = (t) =>
      0.0565 *
      pow(max(0.0003, sin(PI * t)), 0.28) *
      (0.786 + 0.349 * fall(t, 0.238, 0.215) + 0.245 * fall(t, 0.866, 0.164)),
    lip = (t) => 0.008 + 0.0142 * fall(t, -0.012, 0.14) + 0.002 * fall(t, 1, 0.09),
    sole = (t) => lip(t) + 0.0168 + 0.008 * sm((t - 0.497) / 0.391),
    off = (t) => 0.005 * sin(PI * t * 1.84) * sin(t * PI),
    top = (t) =>
      flat
        ? 0.026 +
          0.018 * sm((t - 0.382) / 0.36) +
          0.0168 * fall(t, 0.539, 0.17) +
          0.013 * fall(t, 0.922, 0.093)
        : 0.022 +
          0.043 * sm((t - 0.298) / 0.36) +
          0.0123 * fall(t, 0.637, 0.133) +
          0.004 * fall(t, 0.937, 0.109),
    at = (t, h, z) => V((t - 0.5) * 0.3, h, off(t) + z),
    n = detail ? 21 : 12
  function belt(name, X, Y, R, c, m) {
    layer(
      name,
      n * 2,
      1,
      (u, v) => {
        let t = 0.5 - 0.5 * cos(u * tau),
          s = u < 0.5 ? 1 : -1
        let Y0 = lip(t)
        return at(t, mix(Y0, sole(t), mix(X, Y, v)), s * (width(t) + sin(PI * t) * 0.0016) * R)
      },
      c,
      m,
    )
  }
  belt('tread', -0.274, 0.032, 0.998, dark ? 0x241910 : 0x866849, rubberMat)
  belt('midsole', 0, 1.028, 1.023, gum, curtain)
  if (detail) {
    belt('pipe', 0.618, 0.726, 1.028, trim, rubberMat)
    belt('rim', 0.942, 1.101, 1.026, capTone, solid)
  }
  // Sides wrap around the instep, folding back into a distinct collar and a hollow heel.
  const opening = (t) =>
    flat
      ? 0.85 * sqrt(max(0, 1 - sqr((t - 0.723) / 0.232)))
      : 0.682 * sqrt(max(0, 1 - sqr((t - 0.794) / 0.159)))
  function hide(t, s, u, r = 1) {
    let a = u * (PI * 0.5 - opening(t)),
      k = sin(a),
      h = top(t) * k
    if (t < 0.16) h *= 0.34 + 0.66 * sm(t / 0.133)
    return at(
      t + k * 0.053 * (0.104 - t) * sin(PI * t),
      sole(t) + h * r,
      s * width(t) * (0.977 - 0.058 * k) * cos(a) * r,
    )
  }
  for (let s of [-1, 1]) {
    layer('up' + s, n, detail ? 6 : 4, (u, v) => hide(u, s, v), main, curtain)
    if (!detail) continue
    if (flat) {
      layer(
        'vamp' + s,
        12,
        2,
        (u, v) => hide(0.09 + u * 0.412, s, 0.56 + 0.211 * sm(u) + 0.066 * v, 1.037),
        trim,
        curtain,
      )
      layer(
        'rimshoe' + s,
        19,
        1,
        (u, v) => hide(0.483 + 0.469 * u, s, 0.914 + 0.086 * v, 1.042),
        trim,
        curtain,
      )
      layer(
        'ankle' + s,
        12,
        1,
        (u, v) => {
          let a = hide(0.49 + 0.469 * u, s, 1)
          a.y -= 0.04 * v
          a.z *= 1 - 0.11 * v
          return a
        },
        0x341f14,
        curtain,
      )
      continue
    }
    layer('toe' + s, 5, 5, (u, v) => hide(0.009 + u * (0.194 + 0.028 * v), s, v, 1.035), capTone, solid)
    layer(
      'heel' + s,
      5,
      4,
      (u, v) => hide(0.827 + u * 0.172 + 0.035 * sin(v * PI) * (1 - u), s, v * 0.896, 1.042),
      main,
      solid,
    )
    layer('tongue' + s, 10, 2, (u, v) => hide(0.249 + u * 0.389, s, 0.683 + 0.317 * v, 1.067), main, curtain)
    layer('edge' + s, 9, 1, (u, v) => hide(0.288 + u * 0.337, s, 0.664 + 0.093 * v, 1.075), trim, curtain)
    layer(
      'swoop' + s,
      7,
      1,
      (u, v) => hide(0.333 + 0.45 * u, s, 0.112 + 0.438 * u + 0.148 * v, 1.075),
      trim,
      solid,
    )
    layer('collar' + s, 15, 2, (u, v) => hide(0.634 + 0.327 * u, s, 0.868 + 0.13 * v, 1.024), trim, curtain)
    layer(
      'lining' + s,
      12,
      1,
      (u, v) => {
        let t = 0.629 + u * 0.353,
          p = hide(t, s, 1)
        p.y -= 0.054 * v
        p.z *= 1 - 0.11 * v
        return p
      },
      0x2d231d,
      curtain,
    )
  }
  layer('sock', n, 1, (u, v) => at(u, sole(u) + 0.002, width(u) * 1.9 * (v - 0.5)), 0x32231d, curtain)
  if (!detail) {
    layer('collarTop', 7, 1, (u, v) => at(0.61 + u * 0.364, 0.08, 0.027 * (v - 0.5)), 0x1d1b16, solid)
    return
  }
  if (flat) {
    layer(
      'bar',
      2,
      6,
      (u, v) => at(0.416 + 0.072 * u, 0.067 + 0.007 * sin(PI * v), 0.081 * (v - 0.5)),
      dark ? 0x704731 : trim,
      shutter,
    )
    return
  }
  const stay = (t, s) => {
    let w = hide(t, s, 0.77, 1.077)
    return XYZ(w.x, w.y, w.z)
  }
  for (let j = 0; j < 5; j++) {
    let t = 0.316 + 0.063 * j,
      p = stay(t, 1),
      q = stay(t + 0.028, -1)
    let center = hide(t + 0.016, 1, 1, 1.104),
      v = XYZ(center.x, center.y, center.z)
    for (let a of [p, q]) {
      rod(a, v, 0.00259 * sz, capTone, curtain, 1, 5)
      ell(a, 0.00342 * sz, 0.00164 * sz, 0.00334 * sz, 0xbaa584, metal)
    }
  }
  let back = hide(0.59, 1, 1, 1.089),
    k = XYZ(back.x, back.y, back.z)
  for (let s of [-1, 1]) {
    let a = XYZ(back.x - 0.022, back.y + 0.008, s * 0.013),
      b = XYZ(back.x + 0.006, back.y + 0.008, s * 0.025)
    pathRod([k, a, b, k], 0.0018 * sz, capTone, curtain, 4)
  }
}
function shoeCarton(f, x, y, z, id = 1, rot = 0, small = false) {
  let g = Fwd(f, x, z, rot),
    c = [0x894530, 0xbe6435, 0xa98259, 0x4a473a, 0x5c7a74, 0xa22820, 0xb2905b][id % 7],
    u = small ? 0.271 : 0.343
  bx(g, 0, y + 0.057, 0, u, 0.113, 0.207, c, curtain)
  bx(g, 0, y + 0.102, 0, u + 0.008, 0.029, 0.221, new T.Color(c).multiplyScalar(1.26), solid)
  bx(g, -u * 0.211, y + 0.055, 0.104, 0.126, 0.047, 0.002, 0xedddb6, curtain)
  face(
    g,
    -u * 0.211,
    y + 0.055,
    0.1056,
    0.12,
    0.041,
    textSign(id % 2 ? '双星　３８' : '胶鞋　３６', '#efe1c8', '#312626', 'Swatow Song', 'small'),
  )
  for (let i of [0, 1]) bx(g, u * 0.221, y + 0.043 + 0.014 * i, 0.104, 0.101, 0.004, 0.002, 0xe4c298, curtain)
}
function rack(f, x, w, z, heights, d, shade = 0xa4784c) {
  let top = heights[heights.length - 1]
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      let a = x + s * (w / 2 - 0.017)
      bx(f, a, top * 0.5 + 0.076, z + k * (d / 2 - 0.047), 0.036, top - 0.128, 0.033, 0x473b32, metal)
    }
  for (let y of heights) {
    bx(f, x, y - 0.019, z, w, 0.034, d, shade, shutter)
    bx(f, x, y - 0.025, z + d * 0.491, w + 0.012, 0.049, 0.026, 0x826341, shutter)
    bx(f, x, y - 0.012, z + d * 0.491 + 0.015, w - 0.007, 0.006, 0.012, 0xd2b587, metal)
  }
}
function shoeStore(f, w) {
  let price = [12, 18, 28].map((x) => textSign('特价 ' + x + '元', '#f7dc8c', '#932618', 'Swatow Kai', 'small'))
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
  board(f, 0, 4.044, 3.501, w - 0.214, 0.822, shopNames[t], bg, fg, t === 4 ? 'Swatow Hei' : 'Swatow Kai', 'shop')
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

export { bespoke, gymShoe, rack, shoeCarton, unitSurface }
