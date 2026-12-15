import {
  T,
  cos,
  pathRod,
  sin,
  Fwd,
  V,
  bar,
  ell,
  geometrySeed,
  getMaterial,
  max,
  mesh,
  pick,
  range,
  sm,
  surface,
  PI,
  bx,
  cap,
  exp,
  pow,
  sqrt,
  steam,
  tau,
} from '../core/geometry.js'
import { cork } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { scratchLine } from '../core/metalwork.js'
import { kernel, wovenCover } from './zongzi.js'
import { liquid, lidBamboo } from '../../materials/food.js'
import { zLeaf, bamboo } from '../../materials/tableware.js'
import { dumpling, redKueh } from '../props/tableware.js'
import { wheelRing, lathe } from '../props/utensils.js'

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
export { riceBundle, steamer, twist }
