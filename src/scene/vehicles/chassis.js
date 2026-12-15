import {
  Fwd,
  PI,
  T,
  V,
  abs,
  bankID,
  bar,
  bx,
  clamp,
  contact,
  cos,
  exclude,
  exp,
  face,
  getMaterial,
  max,
  mesh,
  metal,
  min,
  mix,
  rod,
  sin,
  solid,
  sqrt,
  surface,
  tau,
} from '../core/geometry.js'
import { roadRail, rubberMat, sheet, textSign } from '../core/signs.js'
import { carPress, dashboard, fasciaCar } from './drivetrain.js'
import { oldEnamel } from '../props/utensils.js'

// 05 · Working traffic of the old city. The local chassis axis points toward +Z.
const carcoat = getMaterial('automotive'),
  wGlass = getMaterial('windshield'),
  lensRed = getMaterial('tail'),
  lampFront = getMaterial('headlight'),
  nickel = getMaterial('chrome'),
  upholstery = getMaterial('fabric'),
  rubbery = 0x211f1b,
  cabTrim = 0x3c3933
function rubberWheel(f, u, z, R = 0.288, h = 0.31, ww = 0.092, wire = false, phase = 0) {
  const k = Math.sign(u),
    g = Fwd(f, u, z, phase)
  const pt = (a, r, w) => g(k * w, h + r * sin(a), r * cos(a))
  function rimLine(d, r, c, w = ww, n = 36) {
    const t = new T.TorusGeometry(d, r, 6, n)
    t.rotateY(PI / 2)
    let o = mesh(t, c === rubbery ? rubberMat : metal, c)
    o.rotation.y = g.a
    o.position.copy(g(w * k, h, 0))
  }
  const disk = (d, b, len, c = 0x747572, m = metal, n = 28) =>
    bar(g, b * k, h, 0, (b + len) * k, h, 0, d, c, m, n)
  const radii = wire
    ? [
        [0.92, -1],
        [1, -0.5],
        [1, 0.5],
        [0.93, 1],
      ]
    : [
        [0.61, -0.78],
        [0.77, -1],
        [0.904, -0.96],
        [0.975, -0.796],
        [1, -0.62],
        [1, 0.61],
        [0.979, 0.82],
        [0.93, 0.949],
        [0.848, 1.02],
        [0.76, 1.04],
        [0.63, 0.925],
        [0.598, 0.811],
      ]
  surface(
    40,
    radii.length - 1,
    (v, t) => {
      let [r0, w] = radii[Math.round(t * (radii.length - 1))]
      return pt(v * tau, r0 * R, w * ww)
    },
    rubberMat,
    0x292925,
  )
  if (!wire) {
    disk(R * 0.621, -ww, ww * 1.855, 0x39372e, metal, 33)
    for (let i = 0; i < 38; i++)
      for (let side of [-1, 1]) {
        let a = (i * tau) / 38 + side * 0.05
        rod(
          pt(a, R * 0.994, 0),
          pt(a - 0.069, R * 0.983, side * ww * 0.779),
          0.0049,
          0x1b1918,
          rubberMat,
          1,
          4,
        )
      }
    for (let t of [-0.02, 0.02]) rimLine(R - 0.0025, 0.0028, rubbery, t)
    rimLine(R * 0.755, 0.004, 0x302e2a, ww * 1.042, 33)
    rimLine(R * 0.886, 0.005, 0x302e2a, ww * 1.012, 33)
    rimLine(R * 0.62, 0.012, 0xb5b3a6, ww * 0.964, 36)
    disk(R * 0.584, ww * 0.894, 0.009, 0xa59d8d, nickel, 34)
    disk(R * 0.334, ww * 0.93, 0.012, 0x6e706a, metal, 28)
    disk(0.068, ww * 0.916, 0.029, 0x9d9b91, metal, 22)
    disk(0.042, ww * 1.21, 0.015, 0x4b453d, metal, 20)
    for (let i = 0; i < 12; i++) {
      let a = ((i + 0.25) * tau) / 12
      rod(pt(a, R * 0.471, ww * 0.953), pt(a, R * 0.471, ww * 1.019), R * 0.083, 0x2d2b25, rubberMat, 1, 9)
      if (!(i % 3)) rod(pt(a, 0.081, ww * 0.97), pt(a, 0.081, ww * 1.174), 0.0124, 0xe2dcc9, nickel, 1, 6)
    }
  } else {
    rimLine(R * 0.916, 0.011, 0xa5a28e, 0, 31)
    for (let j = 0; j < 24; j++) {
      let a = (j * tau) / 24
      rod(pt(a + 0.25, 0.037, (j % 2 ? 1 : -1) * 0.034), pt(a, 0.909 * R, 0), 0.0035, 0xb9ad92, metal, 1, 4)
    }
    disk(0.031, -0.063, 0.139, 0xb1a58e, nickel, 12)
  }
}
function wagon(f, v = false, c = 0x23725b) {
  let stage = v ? 503 : 504,
    section = v ? 'van' : 'taxi'
  bankID(stage, section)
  let blk = 0x272624,
    key = 0xd2cdc1,
    bl = 0x43443d,
    pale = v ? 0xd4cebb : 0xe8d6ae
  let L = v ? 1.826 : 2.132,
    W = v ? 0.777 : 0.833,
    y0 = v ? 0.284 : 0.252,
    lo = v ? 0.928 : 0.831,
    hi = v ? 1.719 : 1.362,
    a = v ? -1.723 : -1.375,
    b = v ? 1.738 : 0.914,
    A = v ? -1.69 : -0.959,
    B = v ? 1.327 : 0.31,
    Wa = W - (v ? 0.069 : 0.13),
    wheelZ = v ? [-1.121, 1.203] : [-1.241, 1.239]
  const body = v ? pale : c
  const R = v ? 0.288 : 0.292
  contact(f(0, 0.021, 0.01), W * 2.89, L * 2.692, f.a, 0.721)
  for (let zz of wheelZ)
    for (let s of [-1, 1]) contact(f(s * (W - 0.101), 0.016, zz), 0.412, 0.791, f.a, 0.906)
  // Actual cutouts in the side skins follow the mudguards; wheel housings are set into the body.
  const wi = (z) => {
    let d = clamp(abs(z) - L + 0.21, 0, 0.21)
    return W - 0.066 * (z / L) ** 4 - 0.087 * (d / 0.21) ** 2
  }
  const low = (z) => {
    let D = min(...wheelZ.map((q) => abs(q - z)))
    return D > 0.359 ? y0 : max(y0, 0.297 + 0.344 * sqrt(1 - (D / 0.361) ** 2))
  }
  const sill = (z) => lo - (v ? 0.018 : 0.048) * (z / L) ** 2
  const top = (z) => sill(z) + 0.035 - ((v ? 0.011 : 0.057) * max(0, z - b)) / (L - b)
  let stations = Array.from({ length: 126 }, (_, i) => mix(-L, L, i / 125))
  for (let zz of wheelZ)
    for (let d of [-0.366, -0.36, -0.359, -0.356, 0.356, 0.359, 0.36, 0.366]) stations.push(zz + d)
  stations = stations.sort((x, y) => x - y)
  function row(u) {
    return stations[Math.round(u * (stations.length - 1))]
  }
  bx(f, 0, 0.401, 0, W * 1.485, 0.327, 2 * L - 0.04, 0x242119, metal, true)
  for (let k of [-1, 1]) {
    let end = k < 0 ? a - 0.024 : b + 0.029,
      len = max(0.076, abs(L * k - end))
    bx(f, 0, lo - 0.154, (L * k + end) / 2, W * 1.674, 0.205, len - 0.025, body, carcoat, true)
  }
  const details = (p, q, h, color = blk, m = metal, n = 7) => rod(p, q, h, color, m, 1, n)
  for (let i of [-1, 1]) {
    const lower = (z, t) => {
      let floor = low(z),
        y = sill(z)
      return f(i * (wi(z) - 0.014 * (1 - t) ** 4 + 0.008 * sin(t * PI)), mix(floor, y, t), z)
    }
    surface(stations.length - 1, 8, (u, t) => lower(row(i > 0 ? 1 - u : u), t), carcoat, body)
    surface(
      stations.length - 1,
      3,
      (u, t) => {
        let z = row(i > 0 ? 1 - u : u)
        return f(i * (wi(z) - 0.021 * t * t), mix(sill(z), top(z), sqrt(t)), z)
      },
      carcoat,
      body,
    )
    surface(
      stations.length - 1,
      2,
      (u, t) => {
        let z = row(u)
        return f(i * (wi(z) - 0.014 - 0.215 * t), low(z) - t * 0.01, z)
      },
      rubberMat,
      0x292824,
    )
    for (let j = 1; j < stations.length; j++) {
      let z = stations[j - 1],
        q = stations[j]
      if (j % 2 === 0 || low(z) > y0 + 0.02) details(lower(z, 0), lower(q, 0), 0.009, 0x32312d, rubberMat, 6)
    }
    for (let zz of wheelZ) {
      rubberWheel(f, i * (W - 0.104), zz, R, R + 0.014, 0.092, false, zz > 0 ? -0.039 : 0)
      bar(f, -W * 0.9, 0.284, zz, W * 0.9, 0.284, zz, 0.044, 0x1e1b16)
      bx(f, i * (W - 0.114), 0.208, zz - 0.367, 0.185, 0.231, 0.034, 0x373530, rubberMat)
      let q = (j) => f(i * (W - 0.023), 0.301 + 0.349 * sin((PI * j) / 26), zz + 0.36 * cos((PI * j) / 26))
      for (let j = 0; j < 26; j++) details(q(j), q(j + 1), 0.016, 0x48473d, roadRail)
    }
    let sublist = v ? [-1.597, -0.572, 0.602, 1.455] : [-1.326, -0.227, 0.848]
    let frontTone = v ? 0x32606b : pale
    for (let j = 0; j < sublist.length - 1; j++) {
      let start = sublist[j] + 0.015,
        end = sublist[j + 1] - 0.015
      const strip = (left, line, h, col, m) => {
        surface(
          16,
          1,
          (s, t) => {
            let z = mix(start, end, s)
            return f(i * (wi(z) + left), h + t * line, z)
          },
          m,
          col,
        )
      }
      strip(0.011, 0.038, 0.383, 0x2b2c29, rubberMat)
      strip(0.012, 0.123, lo - 0.222, frontTone, carcoat)
      strip(0.0128, 0.016, lo - 0.25, v ? 0xa75321 : 0xab984b, sheet)
      if (v && j === 0) continue
      let zp = start + 0.118
      bx(f, i * (wi(zp) + 0.011), lo - 0.105, zp, 0.026, 0.048, 0.166, 0x222523, rubberMat, true)
      bx(f, i * (wi(zp) + 0.025), lo - 0.091, zp, 0.022, 0.017, 0.149, 0xb7ae9b, metal, true)
    }
    for (let z of sublist) {
      let bottom = low(z)
      bar(f, i * (wi(z) + 0.01), bottom, z, i * (wi(z) + 0.01), sill(z), z, 0.0051, 0x2d2821, metal, 5)
    }
    if (!v) {
      let p = Fwd(f, i * (W + 0.014), 0.326, (i * PI) / 2)
      face(
        p,
        0,
        lo - 0.161,
        0.004,
        0.556,
        0.102,
        textSign('汕 头 出 租', '#e2ce9d', '#23523e', 'Swatow Hei', 'plain'),
      )
    }
  }
  // Double curvature of bonnet and boot lid.
  for (let iv of [-1, 1]) {
    let z1 = iv < 0 ? -L : b + 0.018,
      z2 = iv < 0 ? a - 0.016 : L
    if (z2 <= z1) continue
    let cover = (s, t) => {
      let z = mix(z1, z2, s),
        x = (t * 2 - 1) * (wi(z) - 0.021),
        curve = 0.032 * sin(PI * t) + 0.007 * sin(PI * s) + 0.009 * exp(-((abs(x) - 0.552) ** 2) / 0.00095)
      return f(x, top(z) + curve, z)
    }
    surface(31, 20, cover, carcoat, body)
    for (let u of [0.081, 0.919])
      for (let j = 0; j < 22; j++)
        details(cover(j / 22, u), cover((j + 1) / 22, u), 0.0044, 0x17201c, rubberMat, 5)
  }
  for (let side of [-1, 1]) {
    surface(
      22,
      3,
      (s, t) => {
        let z = mix(a - 0.031, b + 0.031, s)
        return f(side * mix(wi(z) - 0.02, W - 0.089, t), mix(top(z), lo + 0.004, t), z)
      },
      carcoat,
      body,
    )
  }
  // Window bands meet along common curved corners. Separate optical pass and cabin are used.
  const panel = (s, t, i) =>
    f(
      i * (mix(W - 0.031, Wa, t) + 0.018 * sin(PI * t) + 0.011 * sin(PI * s)),
      lo + 0.013 + t * (hi - lo - 0.043) + 0.014 * sin(PI * s),
      mix(mix(a, A, t), mix(b, B, t), s),
    )
  function glaze(on) {
    bankID(stage, section + (on ? '-glass' : ''))
  }
  let cut = v ? [0, 0.349, 0.699, 1] : [0, 0.178, 0.51, 0.913, 1]
  for (let i of [-1, 1]) {
    for (let j = 0; j < cut.length - 1; j++) {
      let u = cut[j],
        U = cut[j + 1]
      glaze(true)
      surface(5, 5, (s, t) => panel(mix(u, U, s), t, i), wGlass, 0xb8d6d6)
      glaze(false)
    }
    for (let u of cut) {
      let thick = u == 0 ? (v ? 0.073 : 0.084) : u == 1 ? 0.052 : u === cut[2] ? 0.039 : 0.02
      const q = (t) => panel(u, t, i)
      for (let j = 0; j < 4; j++) {
        details(q(j * 0.25), q((j + 1) * 0.25), thick + 0.008, 0x292725, rubberMat)
        details(
          q(j * 0.25).add(f(i * 0.012, 0, 0).sub(f(0, 0, 0))),
          q((j + 1) * 0.25).add(f(i * 0.012, 0, 0).sub(f(0, 0, 0))),
          thick,
          u === 1 || u === 0 ? body : 0x45433f,
          carcoat,
        )
      }
    }
    for (let v0 of [0, 1]) {
      details(panel(0, v0, i), panel(1, v0, i), 0.031, 0x292720, rubberMat, 8)
      details(
        panel(0, v0, i).add(V(0, 0.013, 0)),
        panel(1, v0, i).add(V(0, 0.013, 0)),
        0.016,
        0xcfcaba,
        nickel,
        7,
      )
    }
    if (!v) {
      surface(3, 5, (s, t) => panel(s * 0.121, t, i).add(f(0.012 * i, 0, 0).sub(f(0, 0, 0))), carcoat, c)
    }
  }
  for (let i of [0, 1]) {
    let wind = (s, t) =>
      panel(i, t, -1)
        .lerp(panel(i, t, 1), s)
        .add(
          f(0, 0.006 * sin(PI * s), (i ? 1 : -1) * (0.046 + 0.013 * sin(PI * t)) * sin(s * PI)).sub(
            f(0, 0, 0),
          ),
        )
    glaze(true)
    surface(12, 6, wind, wGlass, 0xbed3d4)
    glaze(false)
    for (let t of [0, 1])
      for (let j = 0; j < 16; j++) details(wind(j / 16, t), wind((j + 1) / 16, t), 0.032, 0x282b27, rubberMat)
    if (i)
      for (let u of [0.039, 0.502]) {
        const q = (s, t) => wind(s, t).add(f(0, 0.016, 0.019).sub(f(0, 0, 0)))
        details(q(u + 0.289, 0.049), q(u + 0.187, 0.139), 0.008, 0x24211e, rubberMat)
        details(q(u, 0.124), q(u + 0.37, 0.179), 0.013, 0x262622, rubberMat)
      }
    if (!i && !v)
      for (let n = 1; n < 8; n++) {
        let t = n / 8
        for (let j = 0; j < 4; j++) details(wind(j / 4, t), wind((j + 1) / 4, t), 0.0021, 0x705338, metal, 4)
      }
  }
  // Roof pressing and rain gutters.
  let roof = v ? 0xeee5ca : pale
  surface(
    18,
    14,
    (s, t) =>
      f(
        (s * 2 - 1) * (Wa + 0.017),
        hi - 0.017 + 0.048 * sin(s * PI) ** 0.61 + 0.023 * sin(t * PI) ** 0.723,
        mix(A - 0.069, B + 0.045, t),
      ),
    carcoat,
    roof,
  )
  for (let i of [-1, 1]) {
    bar(f, i * Wa, hi - 0.015, A - 0.067, i * Wa, hi - 0.015, B + 0.032, 0.028, roof, carcoat)
    for (let u of [A - 0.024, B + 0.025]) bar(f, -Wa, hi - 0.02, u, Wa, hi - 0.02, u, 0.029, roof, carcoat)
    if (v)
      for (let u = 0.1; u < 0.581; u += 0.13)
        bar(f, u * i, hi + 0.041, -1.42, u * i, hi + 0.041, 1.073, 0.012, 0xded4b7, carcoat)
  }
  // Dashboard, steering rim, white headrest covers and rear bench.
  let dash = v ? 1.362 : 0.578
  bx(f, 0, lo - 0.011, dash, W * 1.753, 0.117, 0.316, 0x2f312d, rubberMat, true)
  bx(f, 0.303, lo + 0.053, dash - 0.015, 0.321, 0.074, 0.173, 0x36342e, rubberMat, true)
  bx(f, 0, hi - 0.139, B + 0.071, 0.234, 0.084, 0.067, 0x282621, rubberMat, true)
  bar(f, 0, hi - 0.117, B + 0.069, 0, hi - 0.021, B + 0.049, 0.013)
  bar(f, 0.354, lo + 0.028, dash - 0.067, 0.354, lo + 0.145, dash - 0.296, 0.024, 0x33322c)
  for (let i = 0; i < 24; i++) {
    let q = (j) =>
      f(
        0.354 + 0.152 * sin((j * tau) / 24),
        lo + 0.145 + 0.13 * cos((j * tau) / 24),
        dash - 0.296 + 0.062 * cos((j * tau) / 24),
      )
    details(q(i), q(i + 1), 0.014, 0x2c2925, rubberMat, 7)
    if (i % 8 === 0) details(f(0.354, lo + 0.145, dash - 0.296), q(i), 0.019, 0x49463c, rubberMat)
  }
  const seatZ = v ? [-1.201, -0.268, 0.746] : [-0.962, -0.122]
  dashboard(f, v, W, lo, hi, A, B, a, b, seatZ, dash)
  let ml = v ? 1.511 : 0.782
  for (let i of [-1, 1]) {
    bar(f, i * (W - 0.077), lo + 0.057, ml, i * (W + 0.091), lo + 0.117, ml - 0.072, 0.03, 0x242523, metal)
    bx(f, i * (W + 0.133), lo + 0.139, ml - 0.084, 0.19, 0.115, 0.092, cabTrim, rubberMat, true)
    bx(f, i * (W + 0.134), lo + 0.14, ml - 0.134, 0.167, 0.084, 0.018, 0xb9c2c1, nickel, true)
  }
  const common = (k) => Fwd(f, 0, L * k, k < 0 ? PI : 0)
  for (let k of [-1, 1]) {
    let g = common(k),
      H = k > 0 ? top(L) : top(-L)
    fasciaCar(g, v, k, H, y0, W, body, L)
  }
  if (!v) {
    let g = Fwd(f, 0, -0.186)
    bx(g, 0, hi + 0.066, 0, 0.547, 0.052, 0.261, 0x204533, rubberMat, true)
    carPress(g, 0, hi + 0.139, 0.093, 0.489, 0.137, 0.199, 0.024, 0, 0xbaa67e, oldEnamel)
    for (let s of [0, PI]) {
      let b = Fwd(g, 0, 0, s)
      face(b, 0, hi + 0.141, 0.119, 0.409, 0.105, textSign('TAXI', '#e4ca87', '#345037', 'Swatow Hei', 'glow'))
    }
    bar(f, -0.492, hi + 0.016, -0.818, -0.48, hi + 0.414, -0.966, 0.006, rubbery, metal, 5)
    let q = Fwd(f, -0.398, 0.746)
    bx(q, 0, lo + 0.117, 0.023, 0.292, 0.097, 0.043, 0x5d2723, solid)
    face(q, 0, lo + 0.117, 0.047, 0.267, 0.086, textSign('空车', '#991e0e', '#f0d69f', 'Swatow Hei', 'glow'))
  } else {
    for (let s of [-1, 1])
      bar(f, 0.51 * s, hi + 0.114, -1.41, 0.51 * s, hi + 0.114, 1.114, 0.023, 0x564d3a, metal, 9)
    for (let j = 0; j < 4; j++) {
      let z = -1.41 + 0.841 * j
      bar(f, -0.583, hi + 0.094, z, 0.583, hi + 0.094, z, 0.022, 0x857e6b, metal, 9)
      for (let s of [-1, 1])
        bar(f, s * 0.567, hi - 0.02, z, s * 0.567, hi + 0.099, z, 0.026, 0x514d45, metal, 9)
    }
  }
  exclude(f, W * 2 + 0.076, 2 * L + 0.173)
}
// A separate cab-over shell is authored in microvan.js.
// The cars in this revision have their own wheelbases and cabin profiles.

export { carcoat, lensRed, nickel, rubberWheel, upholstery, wGlass }
