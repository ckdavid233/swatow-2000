import {
  Fwd,
  PI,
  T,
  V,
  abs,
  atan2,
  bankID,
  bar,
  block,
  box,
  bx,
  cap,
  cos,
  curve,
  ell,
  emit,
  frame,
  green,
  hypot,
  max,
  mesh,
  metal,
  mix,
  pathRod,
  pick,
  polygon,
  pow,
  rod,
  sin,
  solid,
  source,
  surface,
  tau,
  turn,
  up,
} from '../core/geometry.js'
import { cedar, co, firedRed, inkjet, limeSoffit, oct, sculptedStone, throat } from './steps.js'
import { wood } from '../../materials/arcade.js'
import { bronzeWords } from '../core/lettering.js'
import { dimLight, lit, roadRail } from '../core/signs.js'
import { lathe } from '../props/utensils.js'
import { porcelain } from '../../materials/tableware.js'

// Reconstruction study of the 1997 concrete pavilion. The relief sequence and plaque
// positions follow pre-2016 photographs. Hidden upper joinery and fixtures are interpretive.
const bracketCache = new Map(),
  Dblue = 0x68858a,
  grilleBlue = 0x273d47
function elbow(f, x, y, z, dir, scale, dep) {
  const key = dir + ',' + dep
  if (!bracketCache.has(key)) {
    let sh = new T.Shape()
    sh.moveTo(0, 0)
    sh.lineTo(0.917 * dir, 0)
    sh.lineTo(0.917 * dir, -0.176)
    sh.lineTo(0.884 * dir, -0.192)
    sh.bezierCurveTo(0.451 * dir, -0.189, 0.184 * dir, -0.483, 0.167 * dir, -0.897)
    sh.lineTo(0, -0.897)
    sh.closePath()
    let g = new T.ExtrudeGeometry(sh, {
      depth: dep,
      bevelEnabled: true,
      bevelSize: 0.011,
      bevelThickness: 0.011,
      bevelSegments: 1,
      curveSegments: 14,
    })
    g.translate(0, 0, -dep * 0.5)
    bracketCache.set(key, g)
  }
  emit(bracketCache.get(key), sculptedStone, Dblue, f(x, y, z), V(scale, scale, 1), f.a)
  for (let s of [-1, 1]) {
    const p = (u, v) => f(x + dir * scale * u, y - v * scale, z + s * (dep * 0.5 + 0.0135))
    let pts = [
      [0.049, 0.856],
      [0.049, 0.058],
      [0.85, 0.058],
      [0.85, 0.142],
      [0.771, 0.142],
      [0.771, 0.095],
      [0.802, 0.095],
    ]
    let strip = (q, c, rad) =>
      pathRod(
        q.map((u) => p(...u)),
        rad * scale,
        c,
        solid,
        5,
      )
    strip(pts, 0xe2dabc, 0.009)
    strip(
      [
        [0.049, 0.849],
        [0.123, 0.849],
        [0.123, 0.759],
        [0.09, 0.759],
        [0.09, 0.797],
      ],
      0xf3e9c8,
      0.009,
    )
    let q = Array.from({ length: 15 }, (_, i) => {
      let u = i / 14
      return [0.126 + 0.709 * (1 - cos((u * PI) / 2)), 0.85 - 0.704 * sin((u * PI) / 2)]
    })
    strip(q, 0xc8c6ad, 0.0079)
  }
}
// Non-alpha lattice. Each open eye has a return surface, a set-back inside edge,
// and separate front and rear arrises, visible from a very oblique direction.
let clayEye
function ceramicEye() {
  let pos = [],
    uv = [],
    ix = [],
    n = 16
  for (let j = 0; j <= n; j++) {
    let a = (j / n) * tau,
      x = cos(a),
      y = sin(a),
      v = 0.501 / max(abs(x), abs(y))
    // Include square cell corners at 45 degrees.
    for (let [r, z] of [
      [v, 0.5],
      [0.424, 0.5],
      [0.393, 0.369],
      [0.393, -0.402],
      [0.435, -0.5],
      [v, -0.5],
    ]) {
      pos.push(r * x, r * y, z)
      uv.push(0.5 + r * x, 0.5 + r * y)
    }
    if (j)
      for (let k = 0; k < 5; k++) {
        let q = j * 6 + k
        ix.push(q - 6, q - 5, q, q, q - 5, q + 1)
      }
  }
  let g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
function grate(F, y, z, w, h, rows, spacing, cols = null, skip = 0) {
  let n = cols || Math.round(w / spacing),
    dx = w / n,
    dy = h / rows
  if (!clayEye) clayEye = ceramicEye()
  for (let k = 0; k < rows; k++) {
    let shift = k % 2
    for (let j = 0; j < n - shift; j++) {
      let x = (j + 0.5 + 0.5 * shift) * dx - w * 0.5
      if (skip && Math.abs(x) < skip) continue
      emit(
        clayEye,
        throat,
        pick([0x1b2f35, 0x1a3036, 0x1f343b, 0x1d2b33]),
        F(x, y + dy * (k + 0.5), z),
        V(dx, dy, 0.064),
        F.a,
      )
    }
    if (shift)
      for (let s of [-1, 1])
        bx(F, s * (w * 0.5 - dx * 0.25), y + dy * (k + 0.5), z, 0.5 * dx, dy, 0.054, grilleBlue, throat)
  }
  for (let s of [-1, 1]) {
    bx(F, s * (w * 0.5 + 0.024), y + h * 0.5, z, 0.059, h + 0.04, 0.091, grilleBlue, throat)
    bx(F, 0, y + (0.5 + 0.5 * s) * (h + 0.016) - 0.008, z, w + 0.107, 0.036, 0.094, grilleBlue, throat)
  }
}
function lacquerPlaque(F, n) {
  bankID(105, 'plaque')
  let writing = n === 4 ? '公為下天' : '亭念紀山中',
    w = 1.985,
    h = 0.566,
    y = 5.724,
    z = 3.872
  bx(F, 0, y, z, w + 0.046, h + 0.034, 0.116, 0x321f17, wood)
  bx(F, 0, y, z + 0.058, w, h, 0.015, 0x24201b, wood)
  bronzeWords(F, writing, 0.003, y, z + 0.066, 1.736, 0.322, 'xing', 0xeec585, 0.0148)
  for (let s of [-1, 1]) {
    bx(F, s * (w * 0.5 + 0.006), y, z + 0.048, 0.033, h + 0.062, 0.06, 0x502b1b, wood)
    bx(F, 0, y + s * (h * 0.5 + 0.012), z + 0.043, w + 0.063, 0.028, 0.064, 0x5e3325, wood)
    for (let k of [-1, 1]) {
      cap(
        F,
        s * 0.936,
        y + k * 0.231,
        z + 0.059,
        s * 0.936,
        y + k * 0.231,
        z + 0.084,
        0.014,
        0.011,
        0xb6935d,
        metal,
        8,
      )
      bx(F, s * 0.928, y + k * 0.26, z + 0.065, 0.096, 0.009, 0.006, 0xac8455, metal)
      bx(F, s * 0.975, y + k * 0.213, z + 0.065, 0.009, 0.096, 0.006, 0xac8455, metal)
    }
  }
  // Bronze name studs on the reverse and the two iron hold-down straps.
  for (let s of [-1, 1]) bx(F, s * 0.683, y, z - 0.067, 0.059, h + 0.113, 0.035, 0x2a201d, roadRail)
  bankID(102, 'pavilion')
}

// Narrow hemispherical tile rows sit on curved pans. Segment lips, porcelain
// end caps, shadowed drips, lifted fascia and handmade crest curls are separate solids.
const diskPatt = new T.CircleGeometry(1, 16)
const wingLips = [0x385342, 0x4b6d54, 0x476553, 0x476b51, 0x536d51, 0x476652]
function tipDisc(F, pt, rad, shade) {
  let q = pt.clone().add(F(0, 0, 0.098))
  let end = q.clone().add(F(0, 0, 0.034))
  rod(pt, q, rad * 0.927, shade, green, 1.064, 12)
  rod(q, end, rad * 1.065, 0x355742, green, 0.963, 12)
  emit(diskPatt, inkjet, 0x8c9a70, end.clone().add(F(0, 0, 0.00145)), V(rad * 0.941, rad * 0.941, 1), F.a)
}
function wingScroll(f, z, h, sc) {
  const P = (x, y, d) => f(x * sc, h + y * sc, z + d * sc)
  const points = [
    [0.144, -0.742],
    [0.181, -0.547],
    [0.271, -0.314],
    [0.448, -0.116],
    [0.699, -0.08],
    [0.888, -0.241],
    [0.859, -0.474],
    [0.713, -0.647],
    [0.552, -0.662],
    [0.44, -0.556],
    [0.488, -0.416],
    [0.608, -0.443],
    [0.599, -0.535],
  ]
  const line = (a, r, col, n = 22, s = 0) => {
    let path = curve(a.map(([y, d]) => P(s, y, d)))
    let meshG = new T.TubeGeometry(path, n, r * sc, 7, false)
    mesh(meshG, firedRed, col)
  }
  line(points, 0.056, 0xa8492c, 38)
  line(
    [
      [0.177, -0.084],
      [0.267, -0.265],
      [0.325, -0.574],
      [0.313, -0.783],
      [0.397, -0.91],
      [0.55, -0.883],
      [0.529, -0.756],
      [0.483, -0.773],
    ],
    0.046,
    0xba5531,
    21,
  )
  line(
    [
      [0.234, -0.092],
      [0.291, -0.031],
      [0.423, 0.033],
      [0.703, 0.017],
      [0.867, -0.124],
      [0.919, -0.263],
      [0.903, -0.388],
    ],
    0.046,
    0xb95839,
    21,
  )
  for (let side of [-1, 1]) {
    line(
      [
        [0.124, -0.659],
        [0.182, -0.484],
        [0.353, -0.279],
        [0.461, -0.194],
        [0.592, -0.154],
        [0.674, -0.248],
        [0.633, -0.329],
        [0.557, -0.251],
      ],
      0.031,
      0xd8693b,
      15,
      0.048 * side,
    )
    line(
      [
        [0.079, -0.537],
        [0.132, -0.293],
        [0.242, -0.137],
        [0.401, -0.052],
      ],
      0.024,
      0x8e3827,
      10,
      0.082 * side,
    )
  }
  for (let k = 0; k < 6; k++) {
    let a = (k - 2) * 0.51,
      Q = P(0, 0.62 + 0.314 * cos(a), -0.319 + 0.333 * sin(a))
    let top = Q.clone().add(f(0, 0.123 * sc * cos(a + 0.21), 0.123 * sc * sin(a + 0.21)))
    rod(Q, top, 0.037 * sc, 0xc25b38, firedRed, 0.54, 7)
    ell(top, 0.041 * sc, 0.047 * sc, 0.041 * sc, 0xbd6031, firedRed)
  }
}
function canopy(R, top, y, H, curl, m) {
  let k = R * Math.tan(oct),
    N = 2 * Math.round(k / 0.237)
  for (let i = 0; i < 8; i++) {
    let F = turn((PI * i) / 4)
    const height = (u, t) =>
      y + H * pow(1 - t, 1.87) + curl * pow(abs(u), 2.97) * pow(t, 2.37) + 0.118 * pow(abs(u), 3) * t
    function P(u, t, dy = 0) {
      let z = mix(top, R, t)
      return F(u * z * Math.tan(oct), height(u, t) + dy, z)
    }
    surface(24, 22, (s, t) => P(2 * s - 1, t), green, 0x38523d)
    surface(24, 18, (s, t) => P(2 * s - 1, t, -0.293), limeSoffit, 0xf1eadc)
    for (let j = 0; j < N; j++) {
      let u = ((j + 0.5) / N) * 2 - 1,
        v = pick(wingLips),
        rad = 0.072 + 0.004 * cos(j * 17)
      // Low interlocking lips along each glazed roll.
      let count = m === 0 ? 10 : m === 1 ? 8 : 9
      surface(
        8,
        count * 2,
        (s, t) => {
          let a = s * PI,
            z = mix(top, R, t),
            w = Math.min(rad * 1.19, ((z * Math.tan(oct)) / N) * 0.931)
          let pt = P(u, t, 0.021 + (w + 0.012 * (Math.round(t * count * 2) % 2)) * sin(a))
          return pt.add(F(w * cos(a), 0, 0))
        },
        green,
        v,
      )
      for (let k = 0; k < count; k++) {
        let end = (k + 0.94) / count
        if (k % 2 === 0 || m === 0) {
          let z = mix(top, R, end),
            w = Math.min(rad * 1.127, ((z * Math.tan(oct)) / N) * 0.931)
          let a = P(u, end, 0.012)
          rod(a, a.clone().add(F(0, -0.013, 0.029)), w * 1.053, v, green, 1.069, 7)
        }
      }
      tipDisc(F, P(u, 1, 0.018), 0.076, v)
      let mid = u + 1 / N
      surface(
        7,
        2,
        (s, t) =>
          P(mid + ((s - 0.5) * 1.827) / N, 1, -0.079 * sin(PI * s) - 0.018).add(F(0, -0.011 * t, t * 0.091)),
        green,
        v,
      )
      surface(
        7,
        1,
        (s, t) =>
          P(mid + ((s - 0.5) * 1.827) / N, 1, -0.079 * sin(PI * s) - 0.018 - 0.029 * t).add(
            F(0, -0.011, 0.088),
          ),
        green,
        0x446147,
      )
    }
    for (let [dy, dy1, z, z1, c] of [
      [-0.015, -0.064, 0.067, 0.074, 0x693020],
      [-0.058, -0.338, 0.05, 0.031, 0xac392a],
      [-0.329, -0.371, 0.048, 0.032, 0x98382a],
      [-0.371, -0.375, 0.029, -0.067, 0x822c21],
      [-0.375, -0.29, -0.068, -0.094, 0xc05638],
    ])
      surface(32, 2, (s, t) => P(2 * s - 1, 1, mix(dy, dy1, t)).add(F(0, 0, mix(z, z1, t))), firedRed, c)
    // Raised ridge is a single continuous run, with iron red clay caps.
    const peak = curve(Array.from({ length: 15 }, (_, j) => P(-1, j / 14, 0.137)))
    mesh(new T.TubeGeometry(peak, 24, 0.123, 9), firedRed, 0x9e3927)
    const spine = curve(Array.from({ length: 15 }, (_, j) => P(-1, j / 14, 0.259)))
    mesh(new T.TubeGeometry(spine, 24, 0.039, 7), firedRed, 0xbf7048)
    const g = turn((PI * i) / 4 - oct),
      z = R / co,
      hi = height(1, 1)
    wingScroll(g, z, hi, 0.999 - m * 0.103)
    // Reinforced concrete purlins visible on the inside, from the lower eave to the raised lantern.
    for (let j = 0; j < 9; j++) {
      let t = j / 9,
        a = P(-1, t, -0.356),
        b = P(-1, t + 1 / 9, -0.356)
      let vec = b.clone().sub(a)
      let q = new T.Quaternion()
        .setFromAxisAngle(up, g.a)
        .multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -atan2(vec.y, hypot(vec.x, vec.z))))
      box(a.clone().lerp(b, 0.5), 0.159, 0.176, vec.length() + 0.021, 0x982f25, firedRed, q)
    }
  }
}
function lanternTier(r, bottom, top) {
  for (let j = 0; j < 8; j++) {
    let f = turn((PI * j) / 4),
      half = r * Math.tan(oct),
      g = Fwd(f, -half, r, -oct)
    bx(f, 0, bottom, r, 2 * half + 0.053, 0.202, 0.226, 0x883129, firedRed)
    bx(f, 0, bottom - 0.129, r, 2 * half + 0.076, 0.063, 0.281, 0xa44832, firedRed)
    bx(f, 0, top, r, 2 * half + 0.046, 0.163, 0.209, 0x933c2b, firedRed)
    bx(g, 0, (bottom + top) / 2, 0, 0.171, top - bottom + 0.622, 0.171, 0x963b26, firedRed)
    let L = top - bottom - 0.175
    grate(f, bottom + 0.091, r, 2 * half - 0.139, L, Math.max(3, Math.round(L / 0.142)), 0.145)
    lathe(
      g,
      0,
      bottom - 0.589,
      0,
      [
        [0, 0],
        [0.047, 0.042],
        [0.069, 0.083],
        [0.069, 0.131],
        [0.127, 0.188],
        [0.14, 0.229],
        [0.095, 0.245],
        [0.086, 0.292],
        [0.142, 0.32],
        [0.136, 0.382],
        [0.088, 0.422],
      ],
      0x933322,
      firedRed,
      10,
    )
    bx(g, 0, bottom - 0.306, 0, 0.236, 0.048, 0.236, 0xb46946, firedRed)
  }
}

let lampFrame = frame(0, 0, 0)

// A warm opaline pendant is hung above the lower beam rather than sealing the upper two tiers.

// Incandescent grazing light concealed behind the eave blocks. Their falloff
// follows the roof, so retain real occlusion from each crest and end tile.

export function buildPavilion() {
  for (let i = 0; i < 8; i++) {
    let f = turn((PI * i) / 4),
      R = 3.79,
      W = 2 * R * Math.tan(oct),
      q = W / 2
    let fc = Fwd(f, -q, R, -oct)
    let colr = pick([0xb03426, 0xa33629, 0xa0372c, 0xa6322a, 0xaa342a])
    bx(fc, 0, 3.839, 0, 0.35, 5.264, 0.35, colr, firedRed, true)
    bx(fc, 0, 1.565, 0, 0.412, 0.719, 0.416, 0xd6d0bd, sculptedStone)
    for (let [y, w, h, c] of [
      [1.271, 0.538, 0.138, 0xc8bda7],
      [1.893, 0.484, 0.091, 0xe1d8c7],
      [1.956, 0.439, 0.055, 0xb6ac99],
      [6.117, 0.421, 0.365, cedar],
    ]) {
      bx(fc, 0, y, 0, w, h, w, c, y > 4 ? firedRed : sculptedStone)
    }
    let p = fc(0, 0, 0)
    block(p.x, p.z, 0.306)
    for (let [y, d, h, c] of [
      [5.295, 0.267, 0.247, 0x942d24],
      [5.419, 0.275, 0.045, 0x762b20],
      [6.15, 0.329, 0.269, cedar],
      [6.299, 0.421, 0.105, 0x9f3526],
    ])
      bx(f, 0, y, R, W + 0.021, h, d, c, firedRed)
    grate(f, 5.421, R, 2.783, 0.598, 4, 0.156)
    if (i === 4 || i === 7) lacquerPlaque(f, i)
    for (let j of [-1, 1]) elbow(f, (q - 0.126) * j, 5.16, R + 0.015, -j, 0.767, 0.218)
    // Curved structural brackets carry the outer eave from the corner posts.
    let e = Fwd(fc, 0, 0.158, -PI / 2)
    elbow(e, 0, 6.247, 0, 1, 1.139, 0.251)
    let out = Fwd(fc, 0, 0.339)
    bx(out, 0, 6.297, 0.31, 0.339, 0.139, 1.129, 0x9f3927, firedRed)
  }
  bankID(104, 'canopy')
  canopy(4.999, 2.287, 6.537, 1.31, 0.707, 0)
  lanternTier(2.262, 7.655, 8.466)
  bankID(104, 'middle')
  canopy(3.642, 1.475, 8.621, 1.031, 0.563, 1)
  lanternTier(1.459, 9.482, 10.158)
  bankID(104, 'upper')
  canopy(2.594, 0.158, 10.447, 1.087, 0.419, 2)
  polygon(8, 0.368, 11.142, 11.517, 0x8f3225, firedRed, oct)
  lathe(
    lampFrame,
    0,
    11.461,
    0,
    [
      [0.001, 0],
      [0.443, 0],
      [0.443, 0.084],
      [0.396, 0.146],
      [0.318, 0.188],
      [0.298, 0.242],
      [0.35, 0.29],
      [0.398, 0.372],
      [0.366, 0.508],
      [0.271, 0.616],
      [0.158, 0.638],
      [0.129, 0.722],
      [0.222, 0.779],
      [0.249, 0.879],
      [0.204, 0.958],
      [0.121, 1.031],
      [0.118, 1.119],
      [0.151, 1.172],
      [0.117, 1.221],
      [0.077, 1.237],
      [0.06, 1.361],
      [0.001, 1.461],
    ],
    0xb26134,
    firedRed,
    28,
  )
  for (let [y, r] of [
    [0.075, 0.455],
    [0.22, 0.337],
    [0.678, 0.19],
    [1.051, 0.133],
  ]) {
    cap(lampFrame, 0, 11.461 + y, 0, 0, 11.497 + y, 0, r, 0.956 * r, 0x91754b, metal, 24)
  }
  rod(V(0, 12.8, 0), V(0, 13.681, 0), 0.012, 0x514e47, metal, 1, 6)
  bankID(106, 'pavilion-lamps')
  bar(lampFrame, 0, 11.207, 0, 0, 7.381, 0, 0.017, 0x423225, metal)
  for (let [y, r] of [
    [7.388, 0.077],
    [7.319, 0.093],
    [7.264, 0.124],
  ])
    cap(lampFrame, 0, y, 0, 0, y - 0.069, 0, r, r * 0.966, 0x53412c, metal, 14)
  lathe(
    lampFrame,
    0,
    6.794,
    0,
    [
      [0.001, 0],
      [0.125, 0.033],
      [0.212, 0.103],
      [0.239, 0.164],
      [0.236, 0.262],
      [0.194, 0.326],
      [0.119, 0.371],
      [0.095, 0.393],
    ],
    0xffdf9c,
    lit,
    24,
  )
  cap(lampFrame, 0, 6.772, 0, 0, 6.813, 0, 0.061, 0.079, 0x826042, metal, 12)
  source(V(0, 6.527, 0), 0xffd5a9, 17.656, 12.443, 'pavilion')
  source(V(0, 7.567, 0), 0xffd2a1, 3.946, 4.76, 'pavilion')
  for (let i = 0; i < 8; i++) {
    let f = turn((i * PI) / 4)
    let main = i === 4 || i === 7
    let front = Fwd(f, 0, 0, -oct)
    // Low reflected light from limestone and the platform alerts the eye to scarlet columns in the shade.
    source(front(0, 1.398, 4.82), 0xffcf99, 1.418, 4.319, 'bounced', front(0, 0.938, -0.751).normalize())
    // Small white porch bulbs under the green-tiled rim, like those on the old photographs.
    let x = -1.451
    bx(f, x, 6.496, 4.328, 0.118, 0.304, 0.146, 0x6a4736, metal)
    cap(f, x, 6.232, 4.354, x, 6.347, 4.354, 0.056, 0.046, 0xb8ae91, porcelain, 12)
    ell(f(x, 6.194, 4.354), 0.055, 0.069, 0.054, 0xffddac, lit)
    source(f(x, 6.044, 4.35), 0xffdb9c, 1.764, 4.811, 'niche', f(0.18, -0.72, -0.578).normalize())
    if (main) {
      bx(f, 0, 6.316, 4.481, 0.437, 0.134, 0.148, 0x644332, metal)
      bar(f, -0.152, 6.238, 4.476, 0.152, 6.238, 4.476, 0.021, 0xffd59e, dimLight, 10)
      source(f(0, 6.157, 4.478), 0xffce85, 1.364, 3.079, 'niche', f(0, -0.463, -0.65).normalize())
    }
  }
  for (let j = 0; j < 8; j++) {
    const f = turn((j * PI) / 4)
    for (let [x, y, z, w, d] of [
      [0.977, 6.26, 5.718, 2.149, 4.736],
      [-0.193, 8.879, 3.912, 1.29, 3.145],
      [0.044, 10.491, 2.848, 0.742, 2.124],
    ]) {
      const q = f(x, y, z)
      const axis = f(-0.144, 0.493, -0.917).normalize()
      source(q, 0xffcd93, w, d, 'bounced', axis)
    }
  }
}
