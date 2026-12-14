import {
  G,
  PI,
  T,
  V,
  abs,
  ball,
  bankID,
  bar,
  block,
  bx,
  cap,
  contact,
  cos,
  emit,
  exclude,
  facades,
  face,
  floor,
  frame,
  getMaterial,
  grain,
  hypot,
  iron,
  metal,
  pick,
  plinth,
  pow,
  r,
  range,
  rod,
  sin,
  solid,
  source,
  stone,
  surface,
  tau,
  white,
} from '../core/geometry.js'
import { capColors, card, faceGeo, trees } from './trees.js'
import { banyan } from '../architecture/canopy.js'
import { arcs, pales, tints } from '../architecture/arcades.js'
import { shutter } from '../architecture/relief.js'
import { board } from '../core/signs.js'

const pearl = getMaterial.bind(
  null,
  'pearl',
)({ color: 0xfff4d6, roughness: 0.57, emissive: 0xffdfa0, emissiveIntensity: 0.089 })
function lamppost(x, z, h = 4.36) {
  source(V(x, h - 0.29, z), 0xffc172, 11.35, 9.5, 'globe')
  let f = frame(x, z),
    dark = 0x3a4b42
  cap(f, 0, G, 0, 0, 1.067, 0, 0.139, 0.104, dark)
  cap(f, 0, 1, 0, 0, h, 0, 0.079, 0.056, dark)
  for (let [y, r] of [
    [0.206, 0.21],
    [0.367, 0.184],
    [0.74, 0.135],
    [1.091, 0.161],
    [1.211, 0.116],
    [h - 0.612, 0.159],
    [h - 0.355, 0.116],
    [h - 0.14, 0.137],
  ])
    cap(f, 0, y, 0, 0, y + 0.113, 0, r, r * 0.94, dark)
  ball(f, 0, h + 0.146, 0, 0.241, white, pearl)
  for (let j = 0; j < 4; j++) {
    let c = frame(x, z, (j * PI) / 2 + 0.42)
    bar(c, 0, h - 0.869, 0, 0.446, h - 0.656, 0, 0.036, dark)
    bar(c, 0.446, h - 0.656, 0, 0.458, h - 0.499, 0, 0.046, dark)
    cap(c, 0.46, h - 0.541, 0, 0.46, h - 0.438, 0, 0.057, 0.127, dark)
    ball(c, 0.459, h - 0.293, 0, 0.186, white, pearl)
  }
  contact(f(0, 0.148, 0), 1.66, 1.63)
  block(x, z, 0.37)
}

function treeSpot(x, z, h, r0 = 1.126) {
  let f = frame(x, z),
    w = r0 * 2,
    b = hypot(x, z) < 13.2 ? 0.139 : 0
  let p = f(0, b + 0.115, 0)
  for (let j of [-1, 1]) {
    bx(f, j * r0, b + 0.163, 0, 0.202, 0.337, w + 0.2, 0xb6ab94, stone)
    bx(f, 0, b + 0.162, j * r0, w, 0.334, 0.202, 0xb6ab94, stone)
  }
  bx(f, 0, b + 0.144, 0, w, 0.285, w, 0x554934, stone)
  for (let j = 0; j < 25; j++) {
    let a = tau * r(),
      d = 0.28 + r() * 0.62
    card(f(d * cos(a), b + 0.407, d * sin(a)), range(0.46, 0.96), pick(capColors), 0, false)
  }
  contact(f(0, b + 0.005, 0), w * 2.85, w * 2.72)
  banyan(x, z, h, true)
  exclude(f, w + 0.521, w + 0.521)
}

function sag(p, q, h, rad = 0.017, col = 0x3c3630) {
  let prev = p
  for (let i = 1; i <= 15; i++) {
    let v = i / 15,
      n = p.clone().lerp(q, v)
    n.y -= h * 4 * v * (1 - v)
    rod(prev, n, rad, col, solid, 1, 5, false)
    prev = n
  }
}

function bench(x, z, a) {
  let f = frame(x, z, a)
  for (let j of [-1, 1]) {
    bx(f, 0.927 * j, 0.331, 0.004, 0.149, 0.425, 0.678, 0x867d6a, stone)
    bar(f, 0.908 * j, 0.383, -0.236, 0.908 * j, 0.965, -0.306, 0.037)
  }
  for (let i = -2; i < 3; i++) bx(f, 0, 0.548, i * 0.118, 2.368, 0.062, 0.106, 0xaf7244, shutter, true)
  for (let y of [0.766, 0.942]) bx(f, 0, y, -0.207 - y * 0.071, 2.366, 0.149, 0.048, 0xac7046, shutter, true)
  for (let y of [0.766, 0.942])
    for (let s of [-1, 1])
      cap(
        f,
        0.913 * s,
        y,
        -0.174 - y * 0.071,
        0.913 * s,
        y,
        -0.162 - y * 0.071,
        0.014,
        0.012,
        0x69604e,
        metal,
        10,
      )
  contact(f(0, 0.142, 0), 3.3, 1.379, a)
  exclude(f, 2.71, 1.068)
}

function vendor(x, z, a, kind = 0) {
  let f = frame(x, z, a)
  const mint = 0x396c62,
    cream = 0xedd59f,
    reds = 0xab3d27
  bx(f, 0, 0.62, 0.043, 1.65, 0.738, 0.881, kind ? mint : reds, grain)
  for (let i of [-1, 1]) {
    let q = f(i * 0.666, 0.233, 0.262)
    rod(q, f(i * 0.666, 0.233, 0.476), 0.216, iron, solid, 1, 14)
    rod(q, f(i * 0.666, 0.233, 0.493), 0.132, plinth, metal, 1, 13)
  }
  bx(f, 0, 1.011, 0.036, 1.714, 0.079, 0.93, cream, grain)
  board(f, 0, 0.723, 0.508, 1.381, 0.323, kind ? '工夫茶' : '冰　棒', kind ? '#e6d1a2' : '#e7cb96', '#86301d')
  bar(f, 0, 0.05, -0.403, 0, 2.882, -0.403, 0.034, 0xada58f)
  for (let i = 0; i < 12; i++) {
    let q = (t) => (t * tau) / 12 + (i * tau) / 12
    let p = (u, v) =>
      f(
        sin(q(u)) * v * 1.443,
        2.911 - 0.477 * pow(v, 1.2) - 0.05 * sin(u * PI) * v,
        cos(q(u)) * v * 1.443 - 0.403,
      )
    let v = i % 2 ? cream : kind ? mint : reds
    surface(6, 5, p, grain, v)
    surface(6, 1, (u, v) => p(u, 1).add(V(0, -v * 0.15, 0)), grain, v)
    rod(p(0, 0), p(0, 1), 0.011, 0x8c7250)
  }
  for (let i = 0; i < 12; i++) {
    let x = -0.691 + floor(i / 3) * 0.15,
      z = 0.212 - (i % 3) * 0.136
    cap(f, x, 1.038, z, x, 1.217, z, 0.049, 0.044, 0x6f3819)
    cap(f, x, 1.217, z, x, 1.363, z, 0.044, 0.019, 0x587047)
    cap(f, x, 1.35, z, x, 1.378, z, 0.023, 0.023, 0xe7ba71)
  }
  bx(f, 0.446, 1.142, 0, 0.406, 0.212, 0.465, 0xd5ceaf, grain)
  contact(f(0, 0.006, 0), 3.22, 2.495, a)
  exclude(f, 2.085, 1.468)
}

export function furnishStreets() {
  bankID(106, 'gaslamps')
  for (let a of [0.146, 1.416, 3.227, 4.882]) lamppost(10.68 * sin(a), 10.68 * cos(a))
  bankID(301, 'trees')
  for (let a of [
    [-11.56, -3.84, 4.46],
    [10.52, 6.348, 5.33],
    [11.77, -3.242, 5.04],
    [-12.7, -18.3, 10.02],
    [19.3, -20.6, 11.421],
    [-26.3, -5.866, 9.4],
    [17.3, 18.9, 10.95],
    [34.2, -6.5, 9.374],
  ])
    treeSpot(...a)
  for (let a of [
    [-51, -12],
    [-69, -18],
    [-59, -6],
    [-7.691, -49],
    [-7.269, -67],
    [0.161, -94],
    [48, -22],
    [77, -15],
    [66, -11],
    [51, 24],
    [59, 46],
    [-16, 54],
    [-19.44, 67],
    [-20.6, 63],
    [27, 14.3],
  ])
    banyan(...a, a[1] < -43 && abs(a[0]) < 10 ? range(4.76, 6.26) : range(7.27, 11.05), true)
  bankID(107, 'far')
  for (let j = 0; j < 58; j++) {
    let a = ((j + 0.3) * tau) / 58,
      d = range(91, 102),
      h = range(13.78, 28)
    if (cos(a) < -0.951 || sin(a) > 0.837) continue
    let f = frame(sin(a) * d, cos(a) * d, a + PI)
    bx(f, 0, h / 2, -3.02, 13.1, h, 6, pick(pales), grain)
    face(f, 0, h / 2, 0, 12.9, h, facades[0], pick(tints), 0, 0.52, 0, 1.51)
  }
  bankID(302, 'ivy')
  for (let i = 0; i < 110; i++) {
    let [f, w] = pick(arcs)
    if (i % 2 == 0) {
      let p = f(w / 2 - 0.332, 4.556, 3.336)
      for (let j = 0; j < 8; j++)
        card(
          p.clone().add(V(range(-0.35, 0.35), range(-0.368, 0.323), range(0.014, 0.416))),
          range(0.292, 0.834),
          pick(capColors),
          0,
          false,
        )
    }
  }
  bankID(106, 'bench')
  bench(-7.802, -4.232, -2.015)
  bench(4.335, -8.441, 2.662)
  bench(1.361, 9.162, 0.127)
  bankID(106, 'hawkers')
  vendor(-13.53, -16.131, 0.205)
  vendor(19.43, 15.215, -2.5, 1)
  vendor(-18.15, 6.772, 2.56)
  bankID(304, 'leaf-litter')
  for (let i = 0; i < 680; i++) {
    let [x, z, s] = pick(trees),
      d = s * range(0.16, 1.31),
      a = r() * tau
    x += sin(a) * d
    z += cos(a) * d
    let h = hypot(x, z)
    if (h < 6.7) continue
    let p = V(x, h < 13.26 ? 0.149 : 0.016, z)
    emit(
      faceGeo,
      solid,
      pick([0xd39a34, 0xb28345, 0x745835, 0xac7c22, 0xb6ac65]),
      p,
      V(0.084 * r() + 0.041, 0.051, 0.019),
      new T.Quaternion().setFromEuler(new T.Euler(PI / 2 + 0.071, r() * tau, 0, 'YXZ')),
      false,
    )
  }
}

export { sag, treeSpot }
