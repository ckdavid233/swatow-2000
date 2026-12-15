import {
  Fwd,
  PI,
  T,
  V,
  abs,
  bankID,
  bar,
  cos,
  ell,
  emit,
  geometrySeed,
  getMaterial,
  hypot,
  max,
  mechanize,
  min,
  mix,
  phase,
  pick,
  pow,
  r,
  range,
  section,
  sin,
  sm,
  sqrt,
  steam,
  surface,
  tau,
} from '../core/geometry.js'
import { lathe, oldEnamel, porcelain, wheelRing, zLeaf } from '../props/utensils.js'
import { scratchLine } from '../vehicles/microvan.js'
import { cork } from '../core/signs.js'
import { bentRack } from '../vehicles/bicycles.js'

// Macro food views. Objects are in metres, including the broken grains on the plate.
// The folds of the open leaf, parted sections, cut food and liquid meniscus are all
// geometry. The small noise terms in the shader only model the surface finish.
const starchSkin = getMaterial('gelled-rice'),
  crispEgg = getMaterial('fried-egg'),
  pickledYolk = getMaterial('salted-yolk')
const amberRice = getMaterial('sticky'),
  marinade = getMaterial('stew'),
  liquid = getMaterial('glaze-wet'),
  fatGlaze = getMaterial('broth'),
  beanpaste = getMaterial('paste'),
  steamedSkin = getMaterial('crystal'),
  oiledWok = getMaterial('seasoned'),
  soot = getMaterial('burner'),
  ringWet = getMaterial('oil-stain'),
  oldGauze = getMaterial('dishrag'),
  lidBamboo = getMaterial('steamer-bamboo')
const teaWhite = 0xf3e7cd,
  eggBlue = 0x47828d,
  wetSage = 0x7b753e
function kernel(p, d, w, h, c, mat = amberRice, az = 0, roll = 0, pitch = 0) {
  let q = new T.Quaternion().setFromEuler(new T.Euler(pitch, az, roll, 'YXZ'))
  emit(grainBody(), mat, c, p, V(d, w, h), q, false)
}
let grainCast
function grainBody() {
  if (grainCast) return grainCast
  let G = new T.SphereGeometry(1, 9, 6),
    p = G.attributes.position
  for (let j = 0; j < p.count; j++) {
    let u = p.getX(j),
      v = p.getY(j),
      w = p.getZ(j)
    p.setXYZ(j, u, (v + 0.155 * u * u) * (0.922 + 0.169 * u), w * (1 - 0.137 * u))
  }
  G.computeVertexNormals()
  grainCast = G
  return G
}
function silkSauce(g, x, y, z, r, t, c = 0x9e5926, seed = 1) {
  let p = (a, k) => {
    let R = 1 + 0.086 * sin(7 * a + seed) + 0.056 * sin(13 * a + 1.8 * seed)
    return g(
      x + r * cos(a) * R * k,
      y + 0.0017 * (1 - k * k) + 0.00065 * sin(a * 12) * k,
      z + t * sin(a) * R * k,
    )
  }
  surface(55, 6, (u, v) => p(u * tau, v), liquid, c)
}
function ricePlate(g, x, y, z, r = 0.145, close = false) {
  let R = r
  const section = [
    [0.003, 0],
    [R * 0.411, 0],
    [R * 0.438, 0.002],
    [R * 0.449, 0.008],
    [R * 0.557, 0.01],
    [R * 0.731, 0.014],
    [R * 0.89, 0.024],
    [R * 0.978, 0.033],
    [R, 0.035],
    [R * 0.998, 0.037],
    [R * 0.958, 0.037],
    [R * 0.842, 0.029],
    [R * 0.697, 0.022],
    [R * 0.547, 0.018],
    [R * 0.428, 0.016],
    [0, 0.015],
  ]
  // Extra rings sample the narrow contact shadows beneath the cut cake.
  const profile = []
  let last = null
  for (const point of section) {
    if (last && close && point[1] >= 0.015) {
      const n = Math.ceil(Math.abs(last[0] - point[0]) / 0.0024)
      for (let i = 1; i < n; i++) profile.push([mix(last[0], point[0], i / n), mix(last[1], point[1], i / n)])
    }
    profile.push(point)
    last = point
  }
  lathe(g, x, y, z, profile, close ? 0xd4d3be : 0xf4eddc, porcelain, close ? 153 : 68)
  for (let k of [0, 1])
    wheelRing(
      g,
      x,
      y + 0.0364 - 0.003 * k,
      z,
      R * (0.987 - 0.064 * k),
      k ? 0.00074 : 0.0014,
      0x3d6682,
      oldEnamel,
      56,
      4,
    )
  // Underglaze blue leaf sprigs follow the cup of the plate.
  for (let i = 0; i < 10; i++) {
    let a = (tau * i) / 10 + 0.137
    let f = Fwd(g, x + sin(a) * r * 0.829, z + cos(a) * r * 0.829, a)
    scratchLine(
      8,
      (u) => f((u - 0.5) * 0.032, y + 0.029 + 0.0058 * (u - 0.5), 0.008 * (u - 0.5)),
      0.00051,
      0x345a70,
      oldEnamel,
      4,
    )
    for (let j = 0; j < 4; j++) {
      let t = 0.203 * j + 0.134,
        b = j % 2 ? 1 : -1
      surface(
        7,
        2,
        (u, v) => {
          let X = (t - 0.5) * 0.032 + 0.009 * u,
            Z = b * (0.011 * u) + 0.004 * sin(PI * u) * (v - 0.5) + 0.008 * (t - 0.5)
          return f(X, y + 0.0289 + Z * 0.465 + 0.001004, Z)
        },
        oldEnamel,
        j % 2 ? 0x3e6781 : 0x548989,
      )
    }
  }
  return y + 0.016
}
function crinkleLeaf(f, y, x, z, a, L = 0.321, R = 0.095, seed = 0.737, col = 0x69632f) {
  let g = Fwd(f, x, z, a)
  function leaf(u, v, extra = 0) {
    let t = 2 * u - 1,
      b = 2 * v - 1
    let ab = abs(t),
      d = abs(b)
    let width =
      (0.623 + 0.368 * sqrt(max(0.001, 1 - t * t))) *
      R *
      (1 + 0.028 * sin(t * 23.8 + seed) + 0.017 * sin(37 * t))
    let curl =
      sm((ab - 0.51) / 0.482) * (0.014 + 0.011 * (t > 0 ? 1 : 0.286)) + 0.013 * sm((d - 0.618) / 0.374)
    let warp =
      0.004 * sin(7.7 * t + seed + b * 1.773) +
      0.0021 * sin(21 * t - 2 * b + seed) +
      0.0012 * sin(29 * t - 11 * b)
    let rad = hypot(t * 0.5 * L, b * width)
    let rim = 0.023 * sm((rad - 0.069) / 0.072)
    let y0 =
      y +
      rim +
      0.003 +
      extra +
      0.00045 * cos(b * 57 + 0.79 * t) +
      curl +
      sm((0.96 * ab + 0.76 * d - 0.477) / 0.691) * warp
    return g(t * 0.5 * L + 0.0017 * sin(9 * b) * ab, y0, b * width + 0.006 * cos(t * 7 + seed))
  }
  surface(64, 48, leaf, zLeaf, col)
  for (let s of [0, 0.51, 1])
    scratchLine(
      46,
      (u) => leaf(u, s, 0.0007),
      s === 0.51 ? 0.00108 : 0.00068,
      s === 0.51 ? 0xa59551 : 0x83773e,
      zLeaf,
      4,
    )
  for (let s of [0.085, 0.149, 0.235, 0.336, 0.408, 0.637, 0.721, 0.796, 0.886])
    scratchLine(21, (u) => leaf(u, s + 0.018 * cos(4 * u), 0.00062), 0.00039, 0x8d7f3b, zLeaf, 3)
  return leaf
}
function chestnut(g, x, y, z, a, s = 1) {
  let b = Fwd(g, x, z, a)
  const S = (u, v, r = 1) => {
    let t = u * tau,
      A = PI * v,
      c = cos(A),
      sn = sin(A)
    let W = 0.0152 * sn * (1.038 - 0.26 * c)
    return b(
      s * W * cos(t) * r,
      y + s * (0.015 * c + 0.0031 * sin(5 * t) * sn * sn * 0.17),
      s * 0.88 * W * sin(t) * r,
    )
  }
  surface(19, 11, S, marinade, 0xd6902f)
  for (let j = 0; j < 6; j++)
    scratchLine(11, (k) => S(j / 6, 0.031 + 0.889 * k, 1.006), 0.00023, 0xffbe65, marinade, 3)
  ell(b(0, y - 0.0124 * s, 0), 0.0082 * s, 0.0034 * s, 0.0071 * s, 0xb66b2d, marinade)
}
function soyPork(g, x, y, z, size = 1, t = 0.2) {
  const F = Fwd(g, x, z, t)
  // Braising rounds each corner, ripples the rind and breaks the lean across
  // the cut. Slim bundles of fibres follow the changing edge of each layer.
  const S = (u, v, d = 0) => {
    const a = tau * u,
      C = cos(a),
      B = sin(a)
    const w = (q, s) => Math.sign(q) * pow(abs(q), s)
    const bump =
      0.00059 * sin(13 * a + 10 * v) + 0.00036 * cos(29 * a - 7 * v) + 0.00031 * sin(39 * a + 32 * v)
    const fold = 0.00068 * sin(12 * a + 1.8 * v) + 0.00032 * sin(28 * a - 1.41 * v)
    const shrink =
      1 -
      0.184 * pow(abs(2 * v - 1), 3.4) +
      0.046 * sin(7 * a + v * 7.8) +
      0.044 * sin(4 * a + v * 12.4) +
      0.019 * sin(2 * a - 17 * v)
    const dx = 0.0221 * w(C, 0.655) * shrink + 0.0033 * v + C * (bump + d)
    const dz = 0.0128 * w(B, 0.667) * shrink + B * (bump + d) + 0.00086 * cos(13 * v + a)
    const h =
      0.035 * (v - 0.5) + 0.0044 * C + 0.0021 * sin(3 * a + 2 * v) + 0.00136 * sin(7 * a + 2.6 * v) + fold
    return F(dx * size, y + h * size, dz * size)
  }
  const layers = [
    [0, 0.169, 0x632414],
    [0.169, 0.305, 0xa24a23],
    [0.305, 0.387, 0xb97549],
    [0.387, 0.58, 0x77391f],
    [0.58, 0.674, 0xbb7844],
    [0.674, 0.866, 0xe8b171],
    [0.866, 0.928, 0xaf501e],
    [0.928, 1, 0x9f431a],
  ]
  for (let [bottom, top, col] of layers) surface(76, 7, (u, v) => S(u, mix(bottom, top, v)), marinade, col)
  for (let h of [0, 1])
    surface(
      73,
      11,
      (u, v) => S(u, h).lerp(F(0, y + (h - 0.5) * 0.034 * size, 0), v),
      marinade,
      h ? 0xad421b : 0x713317,
    )
  for (let j = 0; j < 127; j++) {
    let v = (j * 0.618) % 1,
      u = 0.039 + 0.413 * (((j + 0.616) * 0.819243) % 1)
    let height = 0.045 + 0.057 * (0.5 + 0.5 * sin(5 * j))
    let stretch = 0.016 + 0.024 * sin(2 * j)
    const pigment =
      v < 0.571
        ? [0xcf804c, 0x923e21, 0x782e13, 0xb26132, 0x984422]
        : v < 0.856
          ? [0xf2c58e, 0xbe7544, 0xe0a46a]
          : [0xc4561f, 0xcc6f24, 0x943216]
    scratchLine(
      6,
      (k) =>
        S(
          u + k * stretch + 0.0027 * sin(3.67 * k + j),
          min(0.997, 0.018 + v * 0.909 + k * height),
          0.00017 + 0.000137 * sin(PI * k),
        ),
      size * (0.00016 + 0.000107 * (j % 3)),
      pigment[j % pigment.length],
      j % 12 ? marinade : fatGlaze,
      4,
    )
  }
  for (let j = 0; j < 45; j++) {
    let w = 0.032 + 0.443 * ((0.67231 * j) % 1),
      v = 0.048 + ((0.6180339 * j) % 1) * 0.941
    let a = S(w, v, 0.00031)
    kernel(
      a,
      0.00075 + (j % 4) * 0.00018,
      0.00036,
      0.00039,
      v > 0.58 && v < 0.878 ? 0xf4cc94 : j % 4 ? 0x963f15 : 0xe29239,
      j % 4 ? marinade : liquid,
      F.a + 0.231 * j,
      0.597 * j,
    )
  }
}
function eggYolk(g, x, y, z, radiusYolk = 0.017) {
  const f = Fwd(g, x, z, 0)
  function bowl(t, u) {
    let a = t * tau,
      A = 1 + 0.034 * sin(a * 5.3) + 0.018 * cos(21 * a) + 0.021 * cos(a * 13.14)
    let d =
      0.178 * sqrt(max(0, 1 - u * u)) +
      0.081 * (1 - u) +
      0.029 * sin(13 * a + u * 6) * u +
      0.027 * cos(u * 22.4 + 6 * a) * u +
      0.021 * sin(37 * a + 17 * u) * u
    return f(radiusYolk * u * A * sin(a), y + 0.929 * radiusYolk * u * A * cos(a), radiusYolk * (0.311 + d))
  }
  ell(f(0, y, -0.007), radiusYolk, 0.961 * radiusYolk, 0.015, 0xb24808, marinade)
  surface(84, 36, bowl, pickledYolk, 0xe77b11)
  scratchLine(65, (t) => bowl(t, 0.985), 0.00081, 0xb4450a, marinade, 6, true)
  scratchLine(65, (t) => bowl(t, 0.883), 0.00051, 0xf58409, pickledYolk, 5, true)
  const saved = geometrySeed.seed
  geometrySeed.seed = 16857
  for (let i = 0; i < 421; i++) {
    let u = (i * 0.61803399 + 0.413 + r() * 0.032) % 1,
      v = sqrt((i + r()) / 421) * 0.989
    let p = bowl(u, v).addScaledVector(f(0, 0, 1).sub(f(0, 0, 0)), 0.00029)
    let pale =
      v < 0.526
        ? [0xffb93c, 0xffb71e, 0xffd451, 0xfca320, 0xff9e23]
        : v < 0.829
          ? [0xf48a12, 0xfda420, 0xff9023, 0xda6320]
          : [0xe06813, 0xce500b, 0xe27b19]
    kernel(
      p,
      range(0.00033, 0.00112),
      range(0.00023, 0.00059),
      range(0.00016, 0.00041),
      pick(pale),
      i % 7 === 0 ? liquid : i % 6 ? pickledYolk : beanpaste,
      f.a + range(-0.44, 0.44),
      range(0, 6.28),
    )
  }
  for (let j = 0; j < 11; j++) {
    let t = (j * 0.391) % 1
    scratchLine(12, (k) => bowl(t + 0.029 * sin(k * 5), 0.63 + k * 0.364), 0.00019, 0x954314, beanpaste, 4)
  }
  geometrySeed.seed = saved
  for (let i = 0; i < 96; i++) r()
}
function ebony(g, x, y, z, R, phi = 0.04) {
  let b = Fwd(g, x, z, phi)
  function surfaceOfPaste(u, t) {
    let a = u * tau,
      w = 1 + 0.126 * sin(a * 3.61 + 1.32) + 0.093 * cos(5 * a + 1.3) + 0.029 * sin(13 * a)
    return b(
      w * sin(a) * R * t,
      y + w * cos(a) * R * t * 0.864,
      0.009 * sqrt(max(0, 1 - t * t)) +
        0.0012 * sin(27 * a) * t +
        0.0011 * sin(a * 6 + 9 * t) +
        0.00084 * cos(a * 3.76 + 21 * t),
    )
  }
  surface(49, 16, surfaceOfPaste, beanpaste, 0x481c15)
  for (let j = 0; j < 76; j++) {
    let p = surfaceOfPaste(j * 2.39, sqrt((j + 0.69) / 76))
    kernel(p, 0.00183, 0.0011, 0.00122, j % 3 ? 0x733224 : 0x401917, beanpaste, j)
  }
}
function riceCut(g, x, y, z, az, side, scale = 1) {
  let b = Fwd(g, x, z, az)
  // Rounded triangular cross section of the tightly tied cooked dumpling.
  const path = [
    [-0.054, 0.013],
    [-0.046, 0.037],
    [-0.025, 0.068],
    [-0.004, 0.092],
    [0.008, 0.094],
    [0.029, 0.068],
    [0.045, 0.039],
    [0.053, 0.014],
    [0.041, 0.005],
    [0.012, 0.002],
    [-0.024, 0.002],
    [-0.047, 0.004],
  ]
  let contour = new T.CatmullRomCurve3(
    path.map(([a, h]) => V(a, h, 0)),
    true,
    'centripetal',
  )
  function drop(u, t, noise = 0.0018) {
    let a = u * tau,
      uv = contour.getPointAt(u),
      shake = sin(a * 6 + 3 * t) + 0.62 * sin(a * 17 - 5 * t) + 0.497 * cos(a * 27 + t * 8)
    let q = t <= 1 ? t : pow(max(0, cos((t - 1) * PI * 0.5)), 0.809)
    let width = q * (1 + noise * 14 * shake)
    let Y = 0.035 + (uv.y - 0.035) * q + 0.00164 * q * sin(a * 13 - t * 6) - 0.0046 * sm(t - 1)
    let face =
      0.0062 * (1 - q * q) + noise * sin(6 * a + 1) * q + noise * 0.59 * sin(17 * t + 4 * a) - Y * 0.159
    let Z = t <= 1 ? face : -0.043 * sin((t - 1) * PI * 0.5) - Y * 0.159 + 0.0019 * shake * q
    return b(scale * (uv.x * width + 0.0073 * sm(t - 1) * side), y + Y * scale, Z * scale)
  }
  // The high points of the swollen grains emerge through a continuous skin of steam-gelled starch.
  surface(97, 53, (u, v) => drop(u, 2 * v), starchSkin, side ? 0xc29255 : 0xd4b081)
  surface(
    94,
    40,
    (u, v) => {
      let t = 1 + v,
        base = drop(u, t),
        a = base
          .clone()
          .sub(b(0, y + 0.035, -0.019))
          .normalize()
      return base.addScaledVector(
        a,
        (0.00062 + 0.00031 * sin(61 * u + 23 * t) + 0.00023 * cos(47 * t - 23 * u)) * sin(v * PI),
      )
    },
    starchSkin,
    side ? 0xcd9a5c : 0xd8b47a,
  )
  // Low discrepancy sampling inside each strip. One hull, many partially embedded
  // swollen grains; long axes follow the food surface instead of sticking upright.
  for (let j = 0; j < 1784; j++) {
    let u = (j * 0.61803399 + 0.0087 * r()) % 1,
      t = j < 893 ? sqrt((j + r()) / 893) : 1 + (0.96 * (j - 893 + r())) / 891
    let a = drop(u, t),
      A = a
        .clone()
        .sub(b(0, y + 0.037 * scale, -0.023 * scale))
        .normalize()
    if (t < 0.189) continue
    if (t <= 1) {
      let [dx, dz] = b.local(a.x, a.z)
      let h = a.y - y
      if (side && (dx / 0.012) ** 2 + ((h - 0.042) / 0.016) ** 2 < 0.76) continue
      if (!side && ((dx + 0.005) / 0.017) ** 2 + ((h - 0.038) / 0.017) ** 2 < 1) continue
    }
    let di = drop((u + 0.006) % 1, t).sub(a),
      dj = drop(u, t + 0.005).sub(a)
    let N = di.cross(dj).normalize()
    if (A.dot(N) < 0) N.multiplyScalar(-1)
    if (N.lengthSq() < 0.01) continue
    let D = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize()
    D.addScaledVector(N, -D.dot(N)).normalize()
    let sideDir = D.clone().cross(N).normalize()
    let q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(D, N, sideDir))
    let clr = pick([0xc59251, 0xd6af76, 0xc39559, 0xe5bc86, 0xd59f68, 0xe9bf85, 0xd8a16d, 0xc2904a, 0xcfa363])
    if (t < 1.08 && r() < 0.383) clr = pick([0xd5aa70, 0xe9c284, 0xc18a51, 0xbf8c4b])
    let w = range(0.00221, 0.00367) * scale
    emit(
      grainBody(),
      amberRice,
      clr,
      a.addScaledVector(N, range(-0.00125, -0.000218)),
      V(w * 1.036, w * range(0.372, 0.504), w * range(0.421, 0.615)),
      q,
      false,
    )
  }
  if (side) {
    soyPork(b, 0.006, y + 0.051 * scale, -0.004, scale * 0.879, -0.29)
    eggYolk(b, -0.007, y + 0.031 * scale, 0.003 * scale, 0.0183 * scale)
    ell(b(0.024, y + 0.022, -0.003), 0.016, 0.011, 0.011, 0x55341b, marinade, b.a + 0.17)
    for (let i = 0; i < 8; i++)
      kernel(
        b(0.011 + i * 0.0028, y + 0.021 - 0.003 * sin(i), 0.008),
        0.0039,
        0.0008,
        0.001,
        0x9d6439,
        marinade,
        b.a,
        0.91,
      )
    for (let i = 0; i < 3; i++)
      kernel(
        b(0.022 + i * 0.008, y + 0.021 - 0.005 * i, 0.011 + i * 0.002),
        0.0107,
        0.0058,
        0.0061,
        [0xf1c64e, 0xf8cf52, 0xefbd41][i],
        starchSkin,
        b.a + 0.36 * i,
        0.69 - i * 0.57,
      )
    chestnut(b, -0.036, y + 0.018, 0.002, 0.346, 0.69)
  } else {
    ebony(b, -0.002, y + 0.038 * scale, -0.006, 0.024, -0.023)
    for (let i = 0; i < 3; i++)
      kernel(
        b(0.016 + 0.006 * i, y + 0.019 + 0.007 * sin(i), 0.005),
        0.0089,
        0.0058,
        0.0053,
        i % 2 ? 0xd5a133 : 0xe4b846,
        marinade,
        b.a + 0.174,
        i - 0.434,
      )
    soyPork(b, -0.021, y + 0.021, -0.003, 0.484, 0.183)
  }
}
function openLeaf(f, x, y, z, a = 0) {
  let prev = [phase, section]
  bankID(403, 'double-cooked')
  let g = Fwd(f, x, z, a - 0.284),
    h = ricePlate(g, 0, y, 0, 0.143)
  crinkleLeaf(g, h + 0.002, -0.002, 0.005, -0.083, 0.315, 0.086, 0.328, 0x8f8334)
  crinkleLeaf(g, h + 0.006, 0.009, -0.024, -0.399, 0.278, 0.067, 0.375, 0x968141)
  silkSauce(g, -0.018, h + 0.009, 0.017, 0.038, 0.026, 0x7d4718)
  silkSauce(g, -0.008, h + 0.0104, 0.04, 0.02, 0.009, 0x8b4a15, 3.12)
  riceCut(g, -0.039, h + 0.009, 0.032, 0.424, 1, 1)
  riceCut(g, 0.047, h + 0.009, -0.013, -0.542, 0, 0.898)
  chestnut(g, 0.022, h + 0.019, 0.03, 0.4, 0.692)
  for (let j = 0; j < 16; j++) {
    let x = 0.05 * sin(1.489 * j) + range(-0.034, 0.035),
      z = 0.026 + r() * 0.036
    let y = h + 0.009 + 0.0014 * sin(j * 45) + 0.022 * sm((hypot(x, z) - 0.067) / 0.072)
    kernel(g(x, y, z), 0.00331, 0.00179, 0.00157, pick([0xe29953, 0xf1c17a, 0xdb9f52]), amberRice, j * 1.12)
  }
  // Condiment pooling in the crease and a small trail across the plate.
  for (let j = 0; j < 5; j++) {
    let a = 1.291 + 0.345 * r(),
      R = 0.104 + 0.004 * sin(j * 1.77),
      X = R * cos(a),
      Z = R * sin(a)
    ell(g(X, h + 0.0107 + 0.0021 * sin(j * 1.77), Z), 0.0027, 0.00093, 0.0021, 0x9a5927, liquid)
  }
  steam.push([g(-0.005, h + 0.076, 0.009).toArray(), 0.075, 0.387, 1.861])
  bankID(...prev)
}

function wovenCover(f, x, y, z, R, lift) {
  let m = lift ? mechanize(f(x - R, y, z), f(0, 0, 1).sub(f(0, 0, 0)), 1.367, 1) : () => {}
  let g = Fwd(f, x, z)
  const color = 0xbb8144
  lathe(
    g,
    0,
    y,
    0,
    [
      [R - 0.024, -0.014],
      [R + 0.012, -0.014],
      [R + 0.014, 0.012],
      [R + 0.012, 0.046],
      [R + 0.004, 0.052],
      [R - 0.021, 0.044],
      [R - 0.024, -0.014],
    ],
    color,
    lidBamboo,
    63,
  )
  const roof = (x, z, h = 0) => g(x, y + 0.044 + 0.023 * (1 - (x * x + z * z) / (R * R)) + h, z)
  for (let i = 0; i < 2; i++) {
    for (let j = -15; j <= 15; j++) {
      let r = 0.01686 * j,
        shade = [0xd9a566, 0xc69259, 0xc89f6a, 0xd1ae7d, 0xbd8c4e][(i + abs(j)) % 5]
      surface(
        48,
        2,
        (u, v) => {
          let a = r + (v - 0.5) * 0.0159,
            b = (u * 2 - 1) * sqrt(max(0, (R - 0.009) ** 2 - a * a)),
            h = 0.0017 * (i ? -1 : 1) * cos((PI * b) / 0.01686 + j * PI)
          return roof(i ? a : b, i ? b : a, h)
        },
        lidBamboo,
        shade,
      )
    }
  }
  for (let i = 0; i < 3; i++)
    wheelRing(g, 0, y + 0.002 + i * 0.019, 0, R + 0.013, 0.0038, i === 1 ? 0xb9834c : 0x77502b, cork, 54, 5)
  for (let j = 0; j < 16; j++) {
    let a = (tau * j) / 16
    for (let k = 0; k < 2; k++) {
      let w = a + 0.017 * k
      bentRack(
        g,
        [
          [(R - 0.045) * sin(w), y + 0.053, (R - 0.045) * cos(w)],
          [(R + 0.001) * sin(w), y + 0.057, (R + 0.001) * cos(w)],
          [(R + 0.017) * sin(w), y + 0.039, (R + 0.017) * cos(w)],
          [(R + 0.017) * sin(w), y - 0.011, (R + 0.017) * cos(w)],
        ],
        0.00243,
        0x926034,
        cork,
        9,
        4,
      )
    }
  }
  bentRack(
    g,
    [
      [-0.082, y + 0.069, 0],
      [-0.072, y + 0.111, 0],
      [-0.043, y + 0.124, 0],
      [0.041, y + 0.126, 0],
      [0.069, y + 0.113, 0],
      [0.079, y + 0.058, 0],
    ],
    0.012,
    0x805026,
    lidBamboo,
    22,
    9,
  )
  for (let j = -3; j <= 3; j++)
    bar(g, 0.012 * j - 0.002, y + 0.125, 0, 0.012 * j + 0.002, y + 0.125, 0, 0.0135, 0xba955f, cork, 11)
  m()
}

export {
  amberRice,
  beanpaste,
  crispEgg,
  fatGlaze,
  kernel,
  lidBamboo,
  liquid,
  marinade,
  oiledWok,
  oldGauze,
  openLeaf,
  ricePlate,
  soot,
  steamedSkin,
  wovenCover,
}
