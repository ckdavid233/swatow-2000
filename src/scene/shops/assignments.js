import {
  Fwd,
  PI,
  T,
  V,
  abs,
  bar,
  bx,
  cap,
  contact,
  cos,
  ell,
  emit,
  exclude,
  face,
  getMaterial,
  grain,
  hypot,
  metal,
  pic,
  scene,
  sin,
  solid,
  source,
  steam,
  stone,
  white,
} from '../core/geometry.js'
import { kitchenSite } from '../../shared/geography.js'
import { salon } from './barber.js'
import { bespoke } from '../props/stock.js'
import { groceries } from './grocer.js'
import { insideShop, specialty } from './interiors.js'
import { board } from '../core/signs.js'

function stoneMix(k, rough, normal, world = 0) {
  let m = getMaterial(k, {
    map: pic(k),
    roughnessMap: pic(k + '_r', 1, false),
    normalMap: pic(k + '_n', 1, false),
    roughness: rough,
    normalScale: new T.Vector2(normal, normal),
  })
  if (world) {
    m.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 site;\n' +
        s.vertexShader.replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
   vec4 vLocal = vec4(position,1.);
   vec3 nLocal=normal;
   #ifdef USE_INSTANCING
    vLocal = instanceMatrix*vLocal;
    nLocal = mat3(instanceMatrix)*nLocal;
   #endif
   site=(modelMatrix*vLocal).xyz;
   vec3 n=abs(mat3(modelMatrix)*nLocal);
   vec2 loc= n.y>max(n.x,n.z)?site.xz:(n.x>n.z?site.zy:site.xy);
   vMapUv=loc/${world.toFixed(3)};vNormalMapUv=vMapUv;vRoughnessMapUv=vMapUv;`,
        )
      s.fragmentShader =
        'varying vec3 site;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
     float wetline=smoothstep(.11,.14+texture2D(map,vMapUv*1.41).g*.885,site.y);
     diffuseColor.rgb*=mix(vec3(.46,.42,.34),vec3(1.37,1.33,1.30),wetline);`,
        )
    }
    m.customProgramCacheKey = () => k + world
  }
  return m
}
const agedWall = stoneMix('peel', 0.923, 0.737, 3.27),
  pier = stoneMix('crack', 0.85, 0.55, 2.8),
  paintRed = stoneMix('vermilion', 0.624, 0.29, 2.85),
  wood = stoneMix('oak', 0.832, 0.42, 1.98)
const shopImages = Array.from(
  { length: 6 },
  (_, i) => new T.MeshBasicMaterial({ map: pic('stock' + i), color: 0xfff0d6, side: T.DoubleSide }),
)
const shopNames = ['益民百货', '海记茶庄', '永安布行', '顺兴鞋店', '小燕子童装', '潮汕小食']
const shopColors = [
  ['#87321d', '#ffe3a7'],
  ['#273d30', '#f8dfad'],
  ['#224656', '#fff5ce'],
  ['#80271b', '#ffdfa0'],
  ['#e7d6b6', '#af2825'],
  ['#8e291a', '#fff2cd'],
]
let showcase = [],
  bulbMat = getMaterial('tube', { color: 0xffedc2 })
const steel = 0xb1a68f,
  mint = 0x30604f
function selectShop(f, i, big) {
  let p = f(0, 0, 3),
    x = p.x,
    z = p.z
  if (kitchenSite(x, z)) return 5
  if (i === 24 && !big) return 6
  if (i > 105 && !big) return -1
  if (!big && abs(p.z + 21) < 0.04 && abs(p.x + 22.79) < 1) return 0
  if (big) return i == 1 ? 0 : i == 4 ? 1 : i == 7 ? 2 : -1
  if (abs(z + 21) < 0.01 && x < -25 && x > -42) return x < -37 ? 5 : x < -31 ? 4 : 3
  if (abs(x + 10.6) < 0.1 && z > -40) return z > -33 ? -1 : i === 31 ? 1 : i === 36 ? 2 : -1
  if (abs(x - 3.12) < 0.1 && z > -40) return z > -33 ? 1 : 3
  if (hypot(x, z) < 32 && i % 2 === 0) return [1, 2, 0, 4, 5, 3][i % 6]
  return -1
}
function tin(f, x, y, z, h, r0, c, brand = false) {
  cap(f, x, y, z, x, y + h, z, r0, r0, c, solid, 12)
  for (let t of [0.01, h - 0.015])
    cap(f, x, y + t, z, x, y + t + 0.014, z, r0 + 0.004, r0 + 0.004, 0xd2ac71, metal, 12)
  if (brand) bx(f, x, y + h * 0.536, z + r0, 0.089, 0.103, 0.006, 0xe9c587, grain)
}
function littleShoe(f, x, y, z, a, col) {
  let g = Fwd(f, x, z, a)
  ell(g(0, y + 0.038, 0), 0.155, 0.031, 0.066, 0xe0d0ae, solid, g.a)
  ell(g(-0.058, y + 0.077, 0), 0.098, 0.046, 0.061, col, solid, g.a)
  ell(g(0.052, y + 0.098, 0), 0.093, 0.066, 0.059, col, solid, g.a)
  ell(g(0.075, y + 0.141, 0), 0.055, 0.024, 0.038, 0x2a211e, solid, g.a)
  for (let i = 0; i < 3; i++)
    bar(
      g,
      -0.041 + i * 0.021,
      y + 0.121 + i * 0.008,
      -0.049,
      -0.041 + i * 0.021,
      y + 0.122 + i * 0.008,
      0.048,
      0.005,
      0xd5c4a0,
    )
}
function shopLamp(f, w, idx) {
  let x = 0,
    h = 3.04,
    z = -0.476
  bx(f, x, h + 0.042, z, 1.463, 0.059, 0.124, 0x7a6f63)
  bar(f, -0.67, h, z, 0.67, h, z, 0.032, white, bulbMat, 10, false)
  for (let x of [-0.46, 0.46]) bar(f, x, h + 0.07, z, x, 3.77, z, 0.011)
  if (idx >= 3 && abs(f(0, 0, 3).z + 21) < 0.03) {
    let L = new T.PointLight(idx == 4 ? 0xfff0d1 : 0xffd092, 3.29, 4.04, 1.73)
    L.position.copy(f(0, 2.46, -0.29))
    scene.add(L)
  }
}
const hangs = []
function frock(f, i, cx, cy, cw, ch, sz) {
  let g = hangs[i]
  if (!g) {
    let shape = new T.Shape(),
      pp = [
        [0.44, 1],
        [0.15, 0.926],
        [0, 0.749],
        [0.135, 0.653],
        [0.222, 0.703],
        [0.105, 0.048],
        [0.5, 0.004],
        [0.898, 0.048],
        [0.78, 0.703],
        [0.861, 0.651],
        [1, 0.743],
        [0.847, 0.938],
        [0.56, 1],
        [0.527, 0.958],
        [0.448, 0.965],
      ]
    for (let [j, [u, v]] of pp.entries()) j ? shape.lineTo(u, v) : shape.moveTo(u, v)
    shape.closePath()
    g = hangs[i] = new T.ShapeGeometry(shape)
    let p = g.attributes.position,
      uv = g.attributes.uv
    for (let j = 0; j < p.count; j++) {
      let u = p.getX(j),
        v = p.getY(j)
      uv.setXY(j, (cx + u * cw) / 380, 1 - (cy + (1 - v) * ch) / 254)
      p.setXYZ(j, u - 0.5, v - 0.5, 0.034 * cos(u * 31))
    }
    g.computeVertexNormals()
  }
  let loc = f(0, 1.105, 0),
    scale = V(sz * 0.812, sz, sz)
  emit(g, shopImages[4], 0xf8ebd7, loc, scale, f.a, false)
  for (let j of [-1, 1]) bar(f, 0, 1.479, 0, j * 0.214, 1.369, 0, 0.011, 0xb68942)
  bar(f, 0, 1.454, 0, 0, 1.579, 0, 0.011, 0xe3bb73)
}
function kitchen(f, o) {
  steam.push([f(o + 0.479, 1.54, -0.614).toArray(), 0.29, 1.231, 0.58])
}
function fittedShop(f, w, t, id, big) {
  let q = w * 0.5,
    H = 3.26,
    span = w - 0.54,
    group = shopColors[t],
    mid = f(0, 0, 3)
  if (!big && id === 24) {
    salon(f, w)
    return
  }
  showcase.push([f, w, t, mid])
  if (!big && (id === 25 || id === 26)) {
    bespoke(f, w, t, id)
    return
  }
  if (!big && id === 27) {
    groceries(f, w)
    return
  }
  if (specialty(f, w, t, id, big)) return
  let deep = t === 5 ? 2.416 : 2.06
  source(f(0, 2.93, -0.39), t === 4 ? 0xffe9c7 : 0xffbd76, 3.86, 6.9, 'shop', f(0, 0, 1).sub(f(0, 0, 0)))
  bx(f, 0, 2.141, -deep - 1.78, w, 4.318, 3.509, 0x4a3b2b, grain)
  bx(f, 0, 0.044, -1.693, w, 0.217, 2.102, 0xb3aa8e, wood)
  let light = t === 5 ? 0xeae2d3 : 0xe4d9cd
  face(f, 0, 1.705, -deep + 0.071, w - 0.37, 3.117, shopImages[t], light)
  insideShop(f, w, t, deep, id)
  for (let s of [-1, 1]) {
    let xf = q * s
    bx(f, xf, 1.887, -1.647, 0.367, 3.569, 1.818, 0xfff7d0, agedWall)
    let side = Fwd(f, xf - s * 0.204, -1.53, (-s * PI) / 2)
    face(side, 0, 1.666, 0.026, 1.276, 2.92, shopImages[t], 0x8f7964, 0.08, 0.376)
    bx(f, s * (q - 0.318), 1.73, -0.798, 0.218, 3.166, 0.274, 0x896440, wood)
    for (let j = 0; j < 3; j++)
      bx(f, xf - s * (0.168 + 0.079 * j), 1.631, -0.556 + j * 0.115, 0.091, 2.951, 0.169, mint, grain)
  }
  if (!big)
    board(
      f,
      0,
      4.044,
      3.501,
      w - 0.214,
      0.822,
      shopNames[t],
      group[0],
      group[1],
      t === 4 ? 'SimHei' : 'STKaiti',
      'shop',
    )
  board(
    f,
    0,
    3.482,
    -0.55,
    w - 0.407,
    0.509,
    [
      '文具　日杂　副食',
      '凤凰单丛　工夫茶具',
      '花布　棉绸　来料加工',
      '皮鞋　布鞋　运动鞋',
      '童鞋　童装　学生服',
      '蚝烙　粿品　粿条汤',
    ][t],
    '#3c4438',
    '#f4ddae',
  )
  shopLamp(f, w, t)
  const ledge = (x, y, z, W, D) => {
    bx(f, x, y, z, W, 0.059, D, 0xebc899, wood)
    bx(f, x, y - 0.017, z + D * 0.49, W, 0.066, 0.041, 0xc6a46f, metal)
  }
  if (t === 3) {
    let u = w * 0.164
    for (let x of [-u, u]) {
      let len = w * 0.28
      for (let s of [-1, 1])
        bx(f, x + s * (len / 2 - 0.04), 0.734, -0.684, 0.045, 1.074, 0.346, 0xe5dbbd, grain)
      for (let j = 0; j < 4; j++) {
        let h = 0.299 + 0.309 * j
        ledge(x, h, -0.67, len, 0.41)
        for (let i = 0; i < 4; i++)
          littleShoe(
            f,
            x + len * ((i + 0.5) / 4 - 0.5),
            h + 0.036,
            -0.612,
            -0.53 + (j % 2) * 0.14,
            [0x743021, 0x251f1c, 0x38393b, 0x8a3922, 0xb62f1f, 0x335e73, 0xcda977, 0xb1a392][
              (i + j * 3 + (x < 0 ? 0 : 4)) % 8
            ],
          )
      }
    }
    for (let j = 0; j < 4; j++)
      bx(f, -q + 0.653, 0.34 + j * 0.147, -0.475, 0.365, 0.131, 0.267, j % 2 ? 0xce7444 : 0x988569, grain)
  } else if (t === 4 || t === 2) {
    for (let u of [-1.033, 1.033]) {
      let l = span * 0.39
      for (let s of [-1, 1])
        bar(f, u + (s * l) / 2, 0.173, -0.688, u + (s * l) / 2, 1.348, -0.688, 0.022, steel)
      bar(f, u - l / 2, 1.342, -0.688, u + l / 2, 1.342, -0.688, 0.02, 0xf0d39f)
      for (let i = 0; i < 10; i++) {
        let x = u - l * 0.445 + i * l * 0.096,
          c = [0xb8422e, 0xebc683, 0x416572, 0xa4b681, 0xffefd4, 0xd87972, 0xf8d6a7][(i + 3 + id) % 7]
        let v = Fwd(f, x, -0.695, 0.91 + 0.17 * sin(i + id))
        for (let s of [-1, 1]) bar(v, 0, 1.262, 0, s * 0.214, 1.145, 0, 0.014, 0xc5af8a)
        bar(v, 0, 1.343, 0, 0, 1.252, 0, 0.011)
        bx(v, 0, 0.896 + 0.07 * sin(i), 0, 0.32, 0.505 + 0.078 * cos(i * 2), 0.055, c, solid, true)
        for (let s of [-1, 1]) bx(v, s * 0.162, 1.055, 0, 0.127, 0.167, 0.081, c, solid, true)
      }
    }
    if (t === 4) {
      for (let u of [-1.033, 1.033]) {
        for (let j of [-1, 1]) {
          bar(f, u + j * 0.947, 1.34, -0.688, u + j * 0.947, 1.555, -0.343, 0.016, 0xc8bca4)
          bar(f, u + j * 0.947, 0.187, -0.688, u + j * 0.947, 0.187, -0.331, 0.021, 0xb0a48e)
        }
        bar(f, u - 0.951, 1.555, -0.343, u + 0.951, 1.555, -0.343, 0.016, 0xc5b798)
      }
      frock(Fwd(f, -1.642, -0.337, 0.09), 0, 15, 43, 65, 77, 0.697)
      frock(Fwd(f, -0.502, -0.344, -0.061), 1, 120, 39, 71, 85, 0.677)
      frock(Fwd(f, 0.637, -0.357, 0.082), 2, 239, 39, 70, 88, 0.673)
      frock(Fwd(f, 1.586, -0.335, 0.043), 3, 182, 41, 63, 79, 0.679)
    }
  } else if (t == 5) {
    let off = 0.86
    if (abs(mid.z + 21) < 0.064 && mid.x < -37) kitchen(f, off)
    bx(f, off, 0.621, -0.585, 1.81, 0.897, 0.643, 0xbdbeb1, metal)
    bx(f, off, 1.062, -0.586, 1.886, 0.065, 0.704, 0xe0cba2, stone)
    board(f, off, 0.707, -0.242, 1.468, 0.277, '笋粿　桃粿　蚝烙', '#ecdfb7', '#9c2b1d')
    for (let j = 0; j < 3; j++)
      cap(
        f,
        off + 0.479,
        1.105 + j * 0.129,
        -0.614,
        off + 0.479,
        1.22 + j * 0.129,
        -0.614,
        0.288,
        0.288,
        0xbd8951,
        grain,
        26,
      )
    for (let j = 0; j < 3; j++) {
      let y = 1.204 + j * 0.129
      cap(f, off + 0.479, y, -0.614, off + 0.479, y + 0.014, -0.614, 0.293, 0.293, 0x87562a, grain, 28)
    }
    cap(f, off + 0.479, 1.482, -0.614, off + 0.479, 1.551, -0.614, 0.294, 0.193, 0xe4b87e, wood, 28)
    bar(f, off + 0.41, 1.568, -0.617, off + 0.54, 1.568, -0.617, 0.021, 0x9c6732, grain, 9)
    if (!(abs(mid.z + 21) < 0.064 && mid.x < -37))
      for (let j = 0; j < 2; j++) {
        let x = 0.203 + j * 0.426
        cap(f, x, 1.121, -0.525, x, 1.16, -0.525, 0.141, 0.186, 0xe8e7d5, solid, 22)
        for (let i = 0; i < 5; i++)
          ell(
            f(x + 0.104 * sin(i * 1.28), 1.192, -0.525 + 0.091 * cos(i * 1.28)),
            0.064,
            0.042,
            0.047,
            j ? 0xdf9787 : 0xffe5b8,
            grain,
            i,
          )
      }
    for (let x of [-1.63, -0.814])
      for (let v of [-0.96, -0.65]) bar(f, x, 0.167, v, x, 1.403, v, 0.021, 0x703b25, wood)
    let stool = Fwd(f, -0.635, 0.162, 0.19)
    for (let side of [-1, 1])
      for (let u of [-1, 1])
        bar(stool, 0.166 * side, 0.164, 0.166 * u, 0.115 * side, 0.54, 0.115 * u, 0.026, 0xb3281b, solid)
    bx(stool, 0, 0.565, 0, 0.355, 0.064, 0.355, 0xd92821, solid, true)
    contact(stool(0, 0.161, 0), 0.977, 0.981)
    let chop = -1.548
    cap(f, chop, 1.432, -0.756, chop, 1.603, -0.756, 0.071, 0.081, 0xa0261c, solid, 18)
    for (let j = 0; j < 18; j++)
      bar(
        f,
        chop + 0.054 * sin(11 * j),
        1.584,
        -0.756 + 0.054 * cos(11 * j),
        chop + 0.084 * sin(11 * j),
        1.752 + 0.019 * sin(j * 2),
        -0.756 + 0.079 * cos(11 * j),
        0.006,
        0x801b10,
        grain,
        5,
      )
    for (let j = 0; j < 4; j++)
      tin(
        f,
        -1.302 + 0.129 * j,
        1.434,
        -0.782,
        0.11 + 0.036 * sin(j),
        0.052,
        [0x902816, 0xb5913d, 0x64361e, 0xbe4122][j],
      )
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++)
        cap(
          f,
          -1.527 + j * 0.312,
          0.535 + i * 0.04,
          -0.713,
          -1.527 + j * 0.312,
          0.589 + i * 0.04,
          -0.713,
          0.081,
          0.115,
          0xe7ded0,
          solid,
          16,
        )
    for (let h of [0.503, 0.92, 1.398]) ledge(-1.219, h, -0.809, 0.957, 0.432)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 5; i++)
        cap(
          f,
          -1.548 + j * 0.224,
          0.95 + i * 0.039,
          -0.743,
          -1.548 + j * 0.224,
          1.02 + i * 0.039,
          -0.743,
          0.043,
          0.094,
          0xfff9df,
          solid,
          14,
        )
  } else {
    let l = span * 0.861
    bx(f, 0, 0.603, -0.79, l, 0.85, 0.601, t ? 0x694728 : 0x416450, grain)
    ledge(0, 1.026, -0.79, l + 0.07, 0.741)
    for (let i = 0; i < 14; i++) {
      let x = ((i - 6.5) * l) / 15
      if (t)
        tin(
          f,
          x,
          1.062,
          -0.76,
          0.308 + 0.088 * sin(i * 3.41),
          0.089,
          [0x993925, 0x244c34, 0x865429, 0xa3792b][i % 4],
          true,
        )
      else {
        let c = [0x78341b, 0x225547, 0x894527][i % 3]
        cap(f, x, 1.068, -0.62, x, 1.3, -0.62, 0.06, 0.06, c)
        cap(f, x, 1.3, -0.62, x, 1.428, -0.62, 0.06, 0.024, c)
        cap(f, x, 1.134, -0.62, x, 1.244, -0.62, 0.062, 0.062, 0xe7c387)
        cap(f, x, 1.427, -0.62, x, 1.446, -0.62, 0.024, 0.024, 0xb42f1d)
      }
    }
    face(f, 0, 0.652, -0.473, l * 0.965, 0.613, shopImages[t], 0xaaa698, 0.02, 0.98, 0.01, 0.242)
  }
  exclude(f, w - 0.25, 0.948, 0, -0.867)
}

export {
  agedWall,
  bulbMat,
  fittedShop,
  paintRed,
  pier,
  selectShop,
  shopColors,
  shopNames,
  stoneMix,
  tin,
  wood,
}
