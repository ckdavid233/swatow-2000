import { terraces } from './roofs.js'
import { agedWall, fittedShop, pier, selectShop, stoneMix } from '../shops/assignments.js'
import {
  Fwd,
  PI,
  T,
  atan2,
  bankID,
  bar,
  block,
  bx,
  cap,
  contact,
  cos,
  exclude,
  facades,
  face,
  facings,
  floor,
  frame,
  grain,
  hypot,
  max,
  mesh,
  metal,
  mix,
  pick,
  plinth,
  sin,
  stone,
  surface,
  tau,
  trim,
  turn,
} from '../core/geometry.js'
import { board, roadGeometry } from '../core/signs.js'
import { closedFront, customBay, finishBay } from '../shops/interiors.js'
import { weatheredSteps } from '../shops/frontages.js'
import { homePiaoxiang } from '../shops/piaoxiang.js'
import { districtDistance } from '../../shared/geography.js'
import { sheltered, veranda } from './verandahs.js'
import { reunionFlat } from '../house/family-table.js'
import { oldWindow, shopBolts } from './relief.js'
import { windowCooler } from '../props/appliances.js'
import { streetBlade } from '../props/blades.js'

const stepsH = 0.178
const groundMat = stoneMix('road', 0.89, 0.89),
  plazaMat = stoneMix('flag', 0.75, 0.87),
  tileOld = stoneMix('floor', 0.78, 0.68)
function floorMesh(f, x, z, w, d, h, m, c, sz = 3) {
  let obj = surface(
    Math.ceil(w / 0.62),
    Math.ceil(d / 0.62),
    (u, v) => f(x + (u - 0.5) * w, h, z + (v - 0.5) * d),
    m,
    c,
    false,
    (u, v) => [(w * u) / sz, (d * v) / sz],
  )
  return obj
}

const islandRadius = 13.165
function disc(r, y, m, c, sz = 5.1) {
  let g = new T.CircleGeometry(r, 112)
  g.rotateX(-PI * 0.5)
  let a = g.attributes.uv,
    q = g.attributes.position
  for (let i = 0; i < a.count; i++) a.setXY(i, q.getX(i) / sz, q.getZ(i) / sz)
  mesh(g, m, c, false).position.y = y
}

const signs = [
  '永安布行',
  '建成五金',
  '日用百货',
  '老街茶庄',
  '利民照相',
  '南华钟表',
  '潮汕工夫茶',
  '新华文具',
  '群英缝纫',
  '兴记茶行',
  '永昌百货',
  '华南眼镜',
  '合兴商行',
  '修理单车',
  '榕记杂货',
  '广顺绸布',
  '美华照相',
  '南记士多',
  '益民商店',
  '信兴茶庄',
]
let arcs = [],
  shopid = 0
const tints = [0xfffbf5, 0xffedcf, 0xefe5d1, 0xe4e9d9, 0xfff2e0, 0xdad7cd],
  pales = [0xede2c9, 0xdacfb7, 0xdfc8a1, 0xcabab1, 0xb3aca0]
function banister(f, x, y, z, w, n, paint = trim) {
  bx(f, x, y + 0.87, z, w, 0.133, 0.225, paint, grain)
  bx(f, x, y + 0.086, z, w, 0.162, 0.279, paint, grain)
  for (let i = 0; i < n; i++) {
    let u = x + w * ((i + 0.5) / n - 0.5)
    cap(f, u, y + 0.14, z, u, y + 0.48, z, 0.052, 0.105, paint, grain, 6)
    cap(f, u, y + 0.48, z, u, y + 0.83, z, 0.105, 0.041, paint, grain, 6)
  }
}
function col(f, x, y, z, H, w, c) {
  bx(f, x, y + H / 2, z, w, H, w, c, agedWall)
  bx(f, x, y + 0.36, z, w + 0.106, 0.72, w + 0.12, 0xd6d2c7, pier)
  for (let [h, d, l] of [
    [0.083, 0.174, 0.168],
    [0.715, 0.169, 0.091],
    [H - 0.611, 0.132, 0.091],
    [H - 0.307, 0.241, 0.178],
    [H - 0.114, 0.446, 0.211],
  ])
    bx(f, x, y + h, z, w + d, l, w + d, c, grain)
  contact(f(x, y + 0.014, z), w * 3, w * 2.56)
}
const arcH = 4.52
function arcade(f, w, idx, big, extra = 0) {
  bankID(101, 'walk')
  facings.push([f(0, 0, 3).toArray(), f.a, w, idx, big])
  const H = arcH,
    base = 0.151 + extra,
    c = pick(pales),
    q = w / 2
  let display = big ? -1 : selectShop(f, idx, big)
  arcs.push([f, w, display])
  bx(f, 0, 0.062, 1.07, w + 0.026, 0.156, 4.04, 0xcfc5b4, stone)
  floorMesh(f, 0, 1.01, w + 0.034, 4.05, base, tileOld, 0xebebdf, 1.81)
  bankID(105, 'shops')
  if (!big && display < 0) {
    let cut = idx === 29 && !big
    bx(f, 0, (H + 0.05) / 2, cut ? -1.572 : -5.1, w + 0.096, H - 0.05, cut ? 0.39 : 7.48, 0x7f765f, grain)
  } else if (!big) fittedShop(f, w, display, idx, big)
  if (!big && !customBay(f)) {
    if (idx === 29 && !big) exclude(f, w + 0.07, 0.526, 0, -1.294)
    else exclude(f, w + 0.14, 8, 0, -5.09)
  }
  bankID(102, 'colonnade')
  bx(f, 0, H - 0.392, 0.9, w + 0.16, 0.847, 4.52, c, grain)
  bx(f, 0, H - 0.883, 2.882, w + 0.16, 0.358, 0.47, c, grain)
  for (let i of [-1, 1]) {
    let x = i * q
    col(f, x, base, 2.55, H - 0.6, big ? 0.575 : 0.454, c)
    let p = f(x, 0, 2.55)
    block(p.x, p.z, 0.555)
    bx(f, x, 2.04, -1.03, 0.326, 3.92, 0.789, 0xc5bca9, grain)
    bx(f, x, 3.93, 0.72, 0.38, 0.86, 3.94, c, grain)
  }
  bankID(105, 'shopfronts')
  let k = big ? [3, 1, 1, 3, 3, 1, 1, 3, 1][idx] : idx % 4
  let pad = 0.006
  if (!big && display < 0) closedFront(f, w, k, idx, big)
  if (!big && !customBay(f)) bx(f, 0, 0.17, -1.11, w, 0.147, 0.46, 0x706b60, stone)
  if (!big && display < 0 && [0, 2, 20, 23, 31, 35, 40, 42, 47, 70, 79, 95, 115, 121, 186, 191].includes(idx))
    weatheredSteps(f, w, idx, [2, 23, 40, 47, 115, 191].includes(idx) ? 2 : 1)
  let style = pick([
    ['#79432c', '#f9d895'],
    ['#d9cfaf', '#812d22'],
    ['#21433d', '#efd6a0'],
    ['#3a413d', '#f0d69e'],
  ])
  if (!big && display < 0)
    board(
      f,
      0,
      4.062,
      3.48,
      w - 0.186,
      0.785,
      signs[(shopid++ * 7 + (idx === 131 ? 4 : 0)) % signs.length],
      ...style,
    )

  finishBay(f, w, idx, display, big)
  if (!big && idx % 3 == 1 && display < 0) {
    let col = pick([0x6d806d, 0x935142, 0x877253]),
      Z = 3.32
    surface(1, 1, (u, v) => f((u - 0.5) * (w - 0.32), 3.54 - 0.665 * v, Z + 1.51 * v), grain, col, true)
    bx(f, 0, 2.771, Z + 1.506, w - 0.309, 0.224, 0.06, col, grain)
    for (let x of [-q + 0.18, q - 0.18]) bar(f, x, 3.49, 2.8, x, 2.88, 4.84, 0.031)
  }
  if (!big && idx % 4 === 0 && display < 0) {
    for (let j = 0; j < 3; j++) {
      let x = -w * 0.27 + j * 0.42
      bx(f, x, 0.423, -0.414, 0.34, 0.538, 0.32, 0x93382a, grain)
      bx(f, x, 0.73, -0.414, 0.408, 0.07, 0.38, 0xb43e29)
      contact(f(x, 0.159, -0.42), 1.02, 0.9)
    }
  }
  contact(f(0, base + 0.006, -0.788), w * 1.42, 2.8)
}
function shop(f, w, floors, i, k) {
  if (i === 41) {
    homePiaoxiang(f, w)
    return
  }
  let y = arcH,
    H = 3.67 * floors,
    c = pick(pales),
    near = districtDistance(f(0, 0, 0).x, f(0, 0, 0).z) < 53
  arcade(f, w, i, false)
  bankID(103, 'shophouses')
  let recessed = near && sheltered.has(i)
  if (i === 76) reunionFlat(f, w, y, floors, k, i, c)
  else if (recessed) veranda(f, w, y, floors, k, i, c)
  else if (near) for (let j = 0; j < floors; j++) oldWindow(f, w, 3.67, y + 3.67 * j, k, i, j, false)
  if (!recessed) bx(f, 0, y + H / 2, -2, w + 0.093, H, 9.99, c, agedWall)
  if (!near)
    face(
      f,
      0,
      y + H / 2,
      3.016,
      w + 0.018,
      H,
      facades[0],
      pick(tints),
      k / 4 + 0.002,
      (k + 1) / 4 - 0.002,
      0,
      floors / 3,
    )
  for (let j of [-1, 1]) bx(f, j * (w / 2 - 0.058), y + H / 2, 3.046, 0.157, H, 0.193, c, grain)
  for (let j = 0; j <= floors; j++) {
    let h = y + j * 3.67
    bx(f, 0, h, 3.101, w + 0.04, 0.172, 0.383, c, grain)
    bx(f, 0, h + 0.114, 3.128, w + 0.038, 0.056, 0.485, 0xc9bfab, grain)
    if (!j) bx(f, 0, h - 0.182, 3.067, w + 0.04, 0.205, 0.21, c, grain)
  }
  if (!recessed && k == 0 && i % 3 === 1) {
    let x = 0,
      h = y + 3.675
    bx(f, x, h, 3.5, w - 0.19, 0.226, 1.105, c, grain)
    banister(f, 0, h + 0.108, 3.962, w - 0.29, 12, c)
    for (let s of [-1, 1]) bx(f, (s * (w - 0.36)) / 2, h + 0.54, 3.51, 0.169, 0.9, 1.06, c, grain)
  }
  bankID(104, 'roofline')
  let h = y + H
  terraces.push({ f, w, y: h })
  if (i % 3 === 0) banister(f, 0, h, 2.893, w, 13, c)
  else {
    bx(f, 0, h + 0.39, 2.869, w, 0.74, 0.298, c, grain)
    bx(f, 0, h + 0.77, 2.873, w + 0.043, 0.104, 0.456, plinth, grain)
  }
  for (let j of [-1, 1]) bx(f, j * (w / 2 - 0.172), h + 0.515, 2.86, 0.36, 1.09, 0.422, c, grain)
  if (!recessed && i % 4 === 3) windowCooler(f, -w * 0.328, y + 1.07, 3.161, i, near)
  if (!recessed && [24, 36, 50, 67, 84].includes(i)) windowCooler(f, w * 0.317, y + 1.184, 3.146, i + 1, true)
  if (near) {
    bankID(105, 'plumbing')
    shopBolts(f, w - 0.187, 3.565)
    let x = w * 0.471
    bar(f, x, 0.225, 3.167, x, h + 0.14, 3.167, 0.062, 0x796957)
    for (let j = 1; j < 7; j++) bx(f, x, j * 2.096, 3.179, 0.179, 0.056, 0.18, 0x504733, metal)
    if ([18, 26, 28, 41, 47, 51, 54, 76, 100].includes(i)) streetBlade(f, w, i)
  }
}
function row(x, z, X, Z, n, ht = 3) {
  let a = atan2(x - X, z - Z),
    len = hypot(X - x, Z - z)
  let normal = atan2(-(Z - z), X - x)
  let f = frame((x + X) / 2, (z + Z) / 2, normal)
  if (
    x === -21.24
      ? true
      : x === -37.5
        ? false
        : x === -11.26
          ? true
          : x === 28 && z === 10
            ? false
            : x === 70 && z === 58
              ? false
              : x === 77 && z === -9.8
                ? false
                : x * sin(normal) + z * cos(normal) > 0
  )
    f = frame((x + X) / 2, (z + Z) / 2, normal + PI)
  let w = len / n,
    t = f.a
  for (let i = 0; i < n; i++) {
    let k = shopNo++
    shop(
      Fwd(f, -len / 2 + w * (i + 0.5), -3),
      w,
      i % 5 === 2 ? max(2, ht - 1) : ht,
      k,
      (k * 3 + floor(k / 5)) % 4,
    )
  }
}
let shopNo = 0
// Arcade front lines around the five street mouths

// The old commercial block north of the department store was still standing around 2000.
function additionalRow(a, b, n, start, k0 = 0, floors = 3) {
  let len = hypot(b[0] - a[0], b[1] - a[1]),
    w = len / n,
    ang = atan2(a[1] - b[1], b[0] - a[0])
  if (start <= 115) ang += PI
  for (let j = 0; j < n; j++) {
    let mid = frame(mix(a[0], b[0], (j + 0.5) / n), mix(a[1], b[1], (j + 0.5) / n), ang)
    shop(Fwd(mid, 0, -3), w, floors, start + j, (j + k0) % 4)
  }
}

export function buildArcades() {
  bankID(101, 'surface')
  roadGeometry()
  disc(islandRadius, 0.138, plazaMat, 0xfaf6ee, 4.16)
  for (let i = 0; i < 90; i++) {
    let a = (i * tau) / 90,
      f = turn(a)
    bx(f, 0, 0.063, islandRadius, 0.934, 0.159, 0.286, pick([0xc6bba8, 0xe4decd, 0xa19f92, 0xb2ada0]), stone)
  }
  for (let i = 0; i < 112; i++) {
    const f = turn((tau * i) / 112)
    for (let j = 0; j < 2; j++)
      bx(f, 0, 0.003, 13.438 + 0.236 * j, 0.77, 0.181 - 0.081 * j, 0.236, j ? 0xa8a393 : 0xbbb29f, stone)
  }
  for (let j = 0; j < 8; j++) {
    let f = turn((j * PI) / 4 + PI / 8)
    bx(f, 0, 0.141, 9.482, 0.144, 0.005, 6.817, 0x7d7466, stone, false, false)
  }
  row(-37.5, -3.9, -83, -4, 8, 3)
  row(-21.24, 56.76, -55.38, 84.35, 8, 3)
  row(-87, -21, -20, -21, 12, 3)
  row(-20, -21, -10.6, -27.3, 2, 3)
  row(-10.6, -27.3, -10.6, -87, 11, 3)
  row(3.12, -82, 3.12, -27, 10, 3)
  row(3.12, -27, 14, -23.9, 2, 3)
  row(14, -23.9, 36, -26, 4, 3)
  row(36, -26, 84, -26, 9, 3)
  row(77, -9.8, 28, -9.8, 9, 3)
  row(28, -9.8, 24, -5, 1, 3)
  row(24, -5, 22, 6, 2, 3)
  row(22, 6, 28, 10, 1, 3)
  row(28, 10, 77, 30, 10, 3)
  row(70, 58, 20, 22, 11, 3)
  row(20, 22, 14, 21, 1, 3)
  row(14, 21, 6, 24, 2, 3)
  row(6, 24, 0, 30, 1, 3)
  row(0, 30, -14, 72, 8, 3)
  additionalRow([-37.5, -3.9], [-29.11, -2.8], 2, 110, 0)
  additionalRow([-29.11, -2.8], [-25.57, 6.932], 2, 112, 0)
  additionalRow([-25.57, 6.932], [-23.3, 13.19], 1, 114, 1)
  additionalRow([-23.3, 13.19], [-31.08, 18.92], 2, 115, 3)
  additionalRow([-10.6, -87], [-10.6, -112], 5, 121, 2, 2)
  additionalRow([3.12, -112], [3.12, -82], 6, 126, 2, 2)
}

export { arcH, arcade, arcs, banister, floorMesh, groundMat, pales, plazaMat, shop, tileOld, tints }
