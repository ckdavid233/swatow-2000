import {
  Fwd,
  PI,
  T,
  V,
  bar,
  block,
  bx,
  cap,
  cos,
  ell,
  exclude,
  exp,
  geometrySeed,
  getMaterial,
  max,
  mesh,
  metal,
  pathRod,
  pick,
  pow,
  range,
  rod,
  sin,
  sm,
  solid,
  sqrt,
  steam,
  surface,
  tau,
} from '../core/geometry.js'
import { claybowl, cork, curtain, sheet } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { splineTube } from '../core/lettering.js'
import { scratchLine } from '../vehicles/microvan.js'
import { kernel, lidBamboo, liquid, wovenCover } from '../food/zongzi.js'
import { dumpling, redKueh } from './tableware.js'

// Kitchen furniture, goods and structures. All dimensions in metres.
// Rolled rims, feet and their interiors are profiles of revolution, not disks on billboards.
const porcelain = getMaterial('porcelain', { roughness: 0.18 }),
  saltglaze = getMaterial('tileGreen'),
  zLeaf = getMaterial('vein'),
  bamboo = getMaterial('reed'),
  oldEnamel = getMaterial('enamel'),
  clothing = getMaterial('canvas'),
  grains = getMaterial('glutinous')
const tripe = 0xe6ddc5,
  cobalt = 0x274666,
  oxide = 0x8c2115,
  bronze = 0xc89658,
  celadon = 0x679484
const polar = (f, x, y, z, R, a) => f(x + sin(a) * R, y, z + cos(a) * R)
function wheelRing(f, x, y, z, R, t, c = tripe, m = claybowl, n = 24, turns = 5) {
  const g = new T.TorusGeometry(R, t, turns, n)
  g.rotateX(PI / 2)
  let o = mesh(g, m, c)
  o.position.copy(f(x, y, z))
  return o
}
function lathe(f, x, y, z, list, c, m, n = 20) {
  let last = list.length - 1
  return surface(
    n,
    last,
    (a, b) => {
      let [r, j] = list[Math.round(b * last)]
      return polar(f, x, y + j, z, r, a * tau)
    },
    m,
    c,
    true,
  )
}
function bowl(f, x, y, z, R = 0.114, c = 0xf0e8d5, plate = false, small = 0) {
  const h = R * (plate ? 0.25 : 0.732)
  const p = [
    [0.005, 0],
    [0.365, 0],
    [0.37, 0.104],
    [0.43, 0.143],
    [0.58, 0.259],
    [0.757, 0.48],
    [0.961, 0.89],
    [1, 1],
    [0.93, 0.997],
    [0.873, 0.831],
    [0.682, 0.511],
    [0.444, 0.292],
    [0, 0.234],
  ].map(([r, j]) => [R * r, h * j])
  lathe(f, x, y, z, p, c, porcelain, 36)
  wheelRing(f, x, y + h * 0.914, z, R * 0.966, 0.0032, small ? oxide : cobalt, oldEnamel, 36, 5)
  return y + h
}
function enamel(f, x, y, z, R, h, c, m = oldEnamel) {
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.006, 0],
      [R * 0.69, 0],
      [R * 0.78, 0.014],
      [R * 0.88, 0.033],
      [R, h - 0.016],
      [R * 0.993, h],
      [R * 0.929, h],
      [R * 0.812, 0.035],
      [0.003, 0.029],
    ],
    c,
    m,
    30,
  )
  wheelRing(f, x, y + h, z, R * 0.99, 0.005, 0x294559, m, 21, 5)
}
function holder(f, x, y, z, number = 16) {
  enamel(f, x, y, z, 0.063, 0.142, pick([oxide, celadon, 0xc57a22]))
  let h = y + 0.114
  for (let j = 0; j < number; j++) {
    let a = j * 2.399,
      r = range(0.012, 0.046),
      u = sin(a),
      v = cos(a)
    bar(
      f,
      x + u * r,
      h,
      z + v * r,
      x + u * r * 1.54,
      h + range(0.128, 0.177),
      z + v * r * 1.5,
      0.0041,
      pick([0x612618, 0x9c4c20, 0x721a13, 0x49190e]),
      wood,
      5,
    )
  }
}
function sauce(f, x, y, z, k = 0) {
  let R = 0.042,
    h = range(0.122, 0.173)
  lathe(
    f,
    x,
    y,
    z,
    [
      [0, 0],
      [R, 0],
      [R, h],
      [0.016, h + 0.023],
      [0.015, h + 0.058],
      [0.005, h + 0.068],
    ],
    k ? 0x594726 : 0x772211,
    oldEnamel,
    13,
  )
  cap(f, x, y + h + 0.038, z, x, y + h + 0.067, z, 0.02, 0.021, k ? oxide : 0xc89031, sheet, 12)
  cap(
    f,
    x,
    y + 0.03,
    z,
    x,
    y + 0.094,
    z,
    R + 0.001,
    R + 0.001,
    pick([0xffebc4, 0xc49533, 0xc04921]),
    curtain,
    14,
  )
}
function tinpot(f, x, y, z, size = 1) {
  const lb = (j) => j.map((t) => t * size)
  lathe(
    f,
    x,
    y,
    z,
    [
      [0.001, 0],
      [0.13, 0.005],
      [0.161, 0.041],
      [0.15, 0.177],
      [0.124, 0.19],
      [0.072, 0.207],
      [0.04, 0.223],
      [0, 0.223],
    ].map(lb),
    0xa69e87,
    metal,
    24,
  )
  cap(f, x, y + 0.213 * size, z, x, y + 0.238 * size, z, 0.019, 0.033, 0x2c2219, solid, 12)
  bar(
    f,
    x + 0.092 * size,
    y + 0.079 * size,
    z,
    x + 0.174 * size,
    y + 0.108 * size,
    z,
    0.046 * size,
    0xb6b0a5,
    metal,
    12,
  )
  cap(
    f,
    x + 0.159 * size,
    y + 0.09 * size,
    z,
    x + 0.233 * size,
    y + 0.203 * size,
    z,
    0.04 * size,
    0.021 * size,
    0xbab5a7,
    metal,
    12,
  )
  for (let i = 0; i < 13; i++) {
    let v = (i) =>
      f(x + 0.118 * size * cos((PI * i) / 13), y + (0.173 + 0.213 * sin((PI * i) / 13)) * size, z)
    rod(v(i), v(i + 1), 0.011 * size, i > 2 && i < 10 ? 0x322515 : 0xcfc5ae, metal, 1, 7)
  }
}
function stool(f, x, z, dir, y = 0.166, tilt = 0) {
  let g = Fwd(f, x, z, dir),
    h = y + 0.395,
    stain = pick([0xab2313, 0x922313, 0x226958, 0x872015, 0xbd3518, 0x69442e])
  bx(g, 0, h, 0, 0.345, 0.051, 0.342, stain, claybowl, true)
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let u = Fwd(g, 0.115 * i, 0.114 * j, 0.0)
      cap(u, 0, h - 0.001, 0, 0.035 * i, y, 0.034 * j, 0.034, 0.019, stain, claybowl, 6)
      bar(g, 0.141 * i, h - 0.019, 0.114 * j, 0.141 * i, h - 0.139, 0.115 * j, 0.014, stain, claybowl, 5)
    }
  for (let i of [-1, 1]) {
    bx(g, 0.137 * i, h - 0.071, 0, 0.024, 0.098, 0.269, stain, claybowl)
    bx(g, 0, h - 0.059, 0.137 * i, 0.256, 0.079, 0.02, stain, claybowl)
    for (let a of [0, 0.027]) bx(g, 0, h - 0.041 - a, 0.144 * i, 0.108, 0.02, 0.01, 0x532416, solid)
  }
  let p = g(0, 0, 0)
  block(p.x, p.z, 0.219)
}
function supper(f, x, z, a, size = 0.808, redTable = false) {
  let g = Fwd(f, x, z, a),
    y = 0.912,
    u = size / 2
  bx(g, 0, y, 0, size, 0.066, size, redTable ? oxide : 0xbd9668, redTable ? oldEnamel : wood, true)
  bx(g, 0, y - 0.071, 0, size - 0.068, 0.094, size - 0.069, 0x784025, wood)
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      bx(g, (u - 0.067) * i, (y + 0.16) / 2, (u - 0.066) * j, 0.061, y - 0.161, 0.059, 0x5e3621, wood)
  y += 0.033
  holder(g, -u + 0.084, y, -u + 0.11, 13)
  for (let i = 0; i < 2; i++) sauce(g, -u + 0.223 + i * 0.11, y, -u + 0.094, i)
  const meat = bowl(g, 0.084, y, 0.14, 0.122)
  cap(g, 0.084, meat - 0.021, 0.14, 0.084, meat - 0.018, 0.14, 0.095, 0.098, 0xa67939, claybowl, 20)
  for (let i = 0; i < 6; i++) {
    let a = i * 2.399
    ell(
      g(0.084 + 0.066 * sin(a), meat - 0.022, 0.14 + 0.066 * cos(a)),
      0.02,
      0.019,
      0.018,
      i % 2 ? 0x988065 : 0xdfc5a0,
      grains,
      a,
    )
  }
  for (let i = 0; i < 2; i++)
    bar(
      g,
      -0.046,
      meat + 0.003,
      0.166 + i * 0.011,
      0.236,
      meat + 0.003,
      0.095 + i * 0.011,
      0.004,
      0x4c1f12,
      wood,
      6,
    )
  exclude(g, size, size)
}
function twist(f, a, b, w = 1.4, n = 23) {
  let u = b.clone().sub(a).normalize(),
    v = new T.Vector3(0.284, 1, 0.115).cross(u).normalize(),
    q = u.clone().cross(v)
  let list = []
  for (let i = 0; i <= n; i++)
    list.push(
      a
        .clone()
        .lerp(b, i / n)
        .addScaledVector(v, sin(i * w) * 0.0042)
        .addScaledVector(q, cos(i * w) * 0.0042),
    )
  pathRod(list, 0.0023, 0xcc9c60, cork, 5)
}
// Folded bamboo-leaf tetrahedra. Each fold has softened edges, a raised seam, two ties and a loop.
function riceBundle(f, x, y, z, size = 1, rot = 0.12, hanging = false) {
  let g = Fwd(f, x, z, rot),
    cord = getMaterial('bound-ramie')
  let pt = (u, h, v) => g(u * size, y + h * size, v * size)
  let P = [
    pt(-0.088, 0.012, -0.045),
    pt(0.068, 0.002, -0.072),
    pt(0.055, 0.019, 0.086),
    pt(-0.021, 0.118, 0.008),
  ]
  let cx = P[0].clone().add(P[1]).add(P[2]).add(P[3]).multiplyScalar(0.25)
  let skin = pick([0x7d6434, 0x765125, 0x8b743e, 0x57542a, 0x694823, 0x746228, 0x625231])
  let geo = new T.BufferGeometry(),
    ps = [],
    coords = [],
    ix = []
  const fiber = 0.49 * sin(rot * 6 + 0.7 * y)
  for (let b of [
    [0, 2, 1],
    [0, 1, 3],
    [1, 2, 3],
    [2, 0, 3],
  ]) {
    let [A, B, C] = b.map((i) => P[i]),
      K = hanging ? 9 : 19,
      m = ps.length / 3
    const index = (i, j) => m + i * (K + 1) - (i * (i - 1)) / 2 + j
    for (let i = 0; i <= K; i++)
      for (let j = 0; j <= K - i; j++) {
        let u = i / K,
          v = j / K,
          t = 1 - u - v,
          q = A.clone().multiplyScalar(t).addScaledVector(B, u).addScaledVector(C, v)
        let dist = q.distanceTo(cx)
        q.sub(cx)
          .multiplyScalar(
            0.435 +
              (0.0451 * size) / (0.009 + dist) +
              0.023 * sin(q.y * 227 + q.x * 138) * cos(q.z * 217 + q.x * 327) +
              0.017 * cos(u * 68 - v * 13) * sin(t * 13),
          )
          .add(cx)
        ps.push(q.x, q.y, q.z)
        coords.push(
          0.717 * u + fiber * v + 0.024 * sin(24 * u + 12 * v) * u * t * v,
          v - 0.105 * u + 0.04 * sin(10 * u + j * 0.15),
        )
        if (i + j < K) {
          ix.push(index(i, j), index(i + 1, j), index(i, j + 1))
          if (i + j + 1 < K) ix.push(index(i + 1, j), index(i + 1, j + 1), index(i, j + 1))
        }
      }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(ps, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  mesh(geo, zLeaf, skin)
  const pad = (p, add = 0.004) => {
    let d = p.distanceTo(cx)
    return p
      .sub(cx)
      .multiplyScalar(0.435 + (0.0451 * size) / (0.009 + d) + (add * size) / max(0.001, d))
      .add(cx)
  }
  for (let j = 0; j < 3; j++) {
    let a = [0.283, 0.497, 0.526][j],
      ties = []
    for (let i = 0; i < 3; i++)
      for (let t = 0; t < 9; t++) {
        let k = i % 3,
          h = (k + 1) % 3,
          depth = a + 0.044 * sin(i * 2 + j * 0.75 + (t / 9) * 2)
        let q = P[k]
          .clone()
          .lerp(P[h], t / 9)
          .lerp(P[3], depth)
        ties.push(pad(q, 0.0021 + 0.00047 * cos(i * 13 + j + 3.11 * t)))
      }
    splineTube(ties, 0.00131 * size, j === 2 ? 0x9d8356 : 0xb39864, cord, 32, 5, true)
  }
  let span = [
    P[0].clone().lerp(P[1], 0.524),
    P[3].clone().lerp(P[1], 0.068),
    P[3].clone().lerp(P[2], 0.064),
    P[2].clone().lerp(P[0], 0.396),
  ]
  for (let k of [0, 1, 2, 3]) {
    let q = span[k],
      z = span[(k + 1) % 4]
    scratchLine(12, (t) => pad(q.clone().lerp(z, t), 0.0036), 0.00171 * size, 0xb79259, cord, 5)
  }
  for (let j = 0; j < 2; j++) {
    let A = P[0],
      B = P[1 + j],
      C = P[3],
      c = skin
    let point = (u, v) => {
      let w = 0.084 + 0.669 * u + 0.044 * v
      let d = 0.081 + (0.326 + 0.094 * v) * u
      return pad(A.clone().lerp(B, d).lerp(C, w), 0.00083 + 0.00112 * sin(u * 1.721) + 0.0012 * v)
    }
    surface(16, 4, point, zLeaf, c)
    scratchLine(12, (u) => point(u, 1), 0.00074, 0x9b8d50, zLeaf, 4)
  }
  // A second leaf is turned back at a different angle on each face. Fold
  // lines taper towards the point, with occasional globules of condensed steam.
  if (!hanging) {
    let keep = geometrySeed.seed
    geometrySeed.seed = 161127 + Math.floor(rot * 1238)
    for (let j = 0; j < 3; j++) {
      let s = P[j],
        e = P[(j + 1) % 3],
        top = P[3]
      let drift = 0.032 * sin(rot * 2.34 + j)
      const Q = (u, v) => {
        let loc = 0.065 + 0.832 * u + 0.022 * cos(u * 4.9 + rot) * v
        let height = 0.067 + 0.41 * u + (0.233 + 0.093 * sin(4.88 * u + rot)) * v + drift
        let edge = 0.00031 + 0.00067 * u + 0.00099 * sm((v - 0.87) * 8) + 0.00039 * sin(18 * u + j) * v
        return pad(s.clone().lerp(e, loc).lerp(top, height), edge + 0.00024)
      }
      surface(22, 11, Q, zLeaf, j === 0 ? 0x625728 : j === 1 ? 0x584321 : 0x6c5b31)
      for (let v of [0.021, 0.948, 1])
        scratchLine(27, (u) => Q(u, v), v === 1 ? 0.00058 : 0.00023, v === 1 ? 0x82774a : 0x392d14, zLeaf, 4)
      for (let k = 0; k < 28; k++) {
        let q = Q(range(0.031, 0.951), range(0.04, 0.982))
        let radius = range(0.00056, 0.00177)
        kernel(q, radius, radius * 0.771, radius * 0.813, 0x86713c, liquid, rot + sin(k * 9.1), j * 0.679)
      }
    }
    geometrySeed.seed = keep
  }
  let loop = pad(P[3].clone().lerp(P[0], 0.49), 0.0039)
  ell(loop, 0.006 * size, 0.005 * size, 0.007 * size, 0xc1a05b, cork)
  let tip = pad(P[3].clone().lerp(P[0], 0.3), 0.0043)
  splineTube(
    [
      loop,
      loop.clone().add(V(0.005, -0.003, 0.019)),
      tip.clone().add(V(0.013, 0.017, 0.009)),
      tip,
      loop.clone().add(V(0.012, 0.004, 0.015)),
    ],
    0.0017 * size,
    0xd5bb78,
    cord,
    17,
    4,
  )
  if (hanging)
    bar(
      g,
      -0.026 * size,
      y + 0.114 * size,
      0.012 * size,
      -0.003,
      y + 0.219 * size,
      0.001,
      0.003,
      0xe1bd79,
      cord,
      4,
    )
}
function steamer(f, x, y, z, r0 = 0.305, n = 3, cover = true, zong = true) {
  let h = y,
    beige = 0xbe8e51
  for (let j = 0; j < n; j++) {
    let span = r0 * 0.46
    lathe(
      f,
      x,
      h,
      z,
      [
        [0.01, 0.008],
        [r0 - 0.022, 0.008],
        [r0, 0.018],
        [r0, span - 0.016],
        [r0 - 0.008, span],
        [r0 - 0.025, span],
        [r0 - 0.026, 0.023],
        [0.01, 0.023],
      ],
      j % 2 ? beige : 0xa27842,
      lidBamboo,
      51,
    )
    for (let t of [0.018, span - 0.02]) wheelRing(f, x, h + t, z, r0, 0.0072, 0x583e22, cork, 32, 4)
    for (let k = 0; k < 7; k++) {
      let a = (tau * k) / 7 + 0.61 * j
      bar(
        f,
        x + sin(a) * r0,
        h + 0.02,
        z + cos(a) * r0,
        x + sin(a) * r0,
        h + span - 0.022,
        z + cos(a) * r0,
        0.005,
        0xd5b66f,
        cork,
        5,
      )
    }
    h += span
  }
  {
    cap(f, x, h - 0.07, z, x, h - 0.068, z, r0 * 0.936, r0 * 0.936, beige, bamboo, 27)
    if (zong) {
      let liner = Fwd(f, x, z, 0.319)
      // A damp woven liner beneath the dumplings. Stagger the holes and leave
      // a dry run at the rim, so that the binding cord stays visible.
      for (let j = -11; j < 12; j++) {
        let dz = j * r0 * 0.0777,
          d = Math.sqrt(r0 * r0 * 0.866 - dz * dz)
        if (!(d > 0.02)) continue
        bx(liner, 0, h - 0.065, dz, 2 * d, 0.0044, 0.0712 * r0, j & 1 ? 0x8d6c39 : 0x805833, lidBamboo)
      }
      for (let j = 0; j < 4; j++) {
        const a = j * 1.571 - 0.365
        let leaf = Fwd(liner, cos(a) * 0.137, sin(a) * 0.137, PI * 0.5 - a)
        surface(
          28,
          16,
          (u, v) =>
            leaf(
              (u - 0.5) * 0.286,
              h -
                0.061 +
                0.0041 * sin(3 * u + 8 * v + a) +
                0.0042 * sin(13 * u + 3 * v) +
                0.005 * pow(2 * v - 1, 2),
              0.151 * (v - 0.5),
            ),
          zLeaf,
          j % 2 ? 0x65582b : 0x66592c,
        )
      }
      for (let j = 0; j < 3; j++) {
        let a = j * 2.094 + 0.531
        steam.push([
          liner(0.172 * cos(a), h + 0.007, 0.172 * sin(a)).toArray(),
          0.091,
          0.668,
          j === 0 ? 0.74 : 0.451,
          !!cover,
        ])
      }
    }
    for (let i = 0; i < (zong ? 10 : 14); i++) {
      let a = i * 2.399,
        D = r0 * sqrt((i + 0.1) / (zong ? 10 : 14)) * 0.79,
        u = x + sin(a) * D,
        v = z + cos(a) * D,
        t = h - 0.067 + 0.051 * exp(-7 * D)
      if (zong)
        riceBundle(f, u, t - (cover ? 0.041 : 0.008), v, range(0.772, cover ? 0.931 : 1.03), a * 1.521)
      else if (i % 3) redKueh(f, u, t + 0.002, v, a + 0.12, 0.746 + 0.042 * (i % 4), i % 4 === 0, false)
      else dumpling(f, u, t + 0.003, v, a, 1, 0.891)
    }
  }
  if (cover) wovenCover(f, x, h, z, r0, zong)
  steam.push([
    f(x, h + (cover ? 0.02 : 0.024), z).toArray(),
    r0,
    cover ? 0.838 : 1.076,
    cover ? (zong ? 0.832 : 0.43) : 0.578,
    !!(zong && cover),
  ])
  return h
}

export {
  bamboo,
  bowl,
  bronze,
  clothing,
  enamel,
  grains,
  holder,
  lathe,
  oldEnamel,
  oxide,
  polar,
  porcelain,
  riceBundle,
  saltglaze,
  sauce,
  steamer,
  stool,
  supper,
  tinpot,
  twist,
  wheelRing,
  zLeaf,
}
