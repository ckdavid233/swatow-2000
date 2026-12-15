import { fitCabin, seatProfiles, surveyVehicle } from './coachwork.js'
import {
  Fwd,
  PI,
  abs,
  bankID,
  bar,
  bx,
  cap,
  clamp,
  contact,
  cos,
  exclude,
  exp,
  face,
  frame,
  hypot,
  max,
  metal,
  min,
  mix,
  phase,
  pow,
  rod,
  section,
  sin,
  sqrt,
  surface,
} from '../core/geometry.js'
import { rubberWheel } from './chassis.js'
import { roadRail, rubberMat, textSign } from '../core/signs.js'
import { insetLight } from './microvan.js'
import { bicycleChrome, circularStrip, splineTube } from '../core/lettering.js'
import { carPress, lensCover } from './drivetrain.js'
import { milkPaint } from '../props/appliances.js'
import { pressed } from '../core/rounded.js'
import { carcoat, nickel } from '../../materials/vehicles.js'
import { scratchLine } from '../core/metalwork.js'

// Two different sedan bodies. Neither shares the old wagon's glass belt.
function saloon(f, executive) {
  const e = executive,
    kind = e ? 'long' : 'compact',
    m = seatProfiles[kind]
  const C = e ? 0x1c3539 : 0xc76722,
    black = 0x31332e,
    chrome = 0xbeb8a3,
    red = 0x982312
  let W = e ? 0.85 : 0.8075,
    L = e ? 2.34 : 1.9975,
    len = L - 0.1178
  let ax = e ? [-1.282, 1.374] : [-1.181, 1.159],
    R = e ? 0.308 : 0.279,
    tire = e ? 0.095 : 0.084
  let Y0 = e ? 0.249 : 0.234,
    Y = m.belt,
    T = m.tall - 0.069
  let a = e ? -1.624 : -1.352,
    b = e ? 1.155 : 0.996,
    A = e ? -0.973 : -0.819,
    B = e ? 0.42 : 0.294
  let saved = [phase, section]
  const change = (glass) => bankID(504, glass ? 'taxi-glass' : 'taxi')
  change(false)
  let front = e ? '粤D·31286' : '粤D·24193'
  surveyVehicle(f, kind, L * 2, W * 2, m.tall, ax, e ? '桑塔纳式长轴轿车' : '夏利式出租车', front, C)
  // Wheel wells are traced with cosine subdivisions at the tangent to the rocker.
  let arch = R + 0.042
  let low = (z) => {
    let d = min(...ax.map((v) => abs(v - z)))
    return d >= arch ? Y0 : R + 0.007 + sqrt(max(0, arch ** 2 - d * d))
  }
  const wi = (z) =>
    W - 0.067 * pow(abs(z) / len, 4) - 0.074 * pow(clamp((abs(z) - len + 0.168) / 0.168), 1.75)
  let ytop = (z) =>
    Y +
    (z < a
      ? 0.012 * clamp((a - z) / (a + len))
      : z > b
        ? -(e ? 0.107 : 0.151) * clamp((z - b) / (len - b)) ** 1.749
        : 0)
  let p = (s, z, y, d = 0) => {
    const dx = -0.053 * clamp((y - 0.366) / -0.157) ** 2 - 0.031 * clamp((y - ytop(z) + 0.096) / 0.096) ** 2
    let flare = Math.min(...ax.map((v) => hypot(z - v, y - R - 0.007)))
    return f((wi(z) + d + dx + 0.019 * exp(-((flare - arch - 0.014) ** 2) / 0.001)) * s, y, z)
  }
  let stations = Array.from({ length: 121 }, (_, j) => mix(-len, len, j / 120))
  for (let zv of ax) {
    for (let t = 0; t <= 35; t++) stations.push(zv + arch * cos((t * PI) / 35))
    for (let s of [-1, 1]) stations.push(zv + (arch + 0.001) * s)
  }
  stations.sort((a, b) => a - b)
  for (let s of [-1, 1]) {
    surface(
      stations.length - 1,
      15,
      (u, v) => {
        let z = stations[Math.round(u * (stations.length - 1))]
        return p(s, z, mix(low(z), ytop(z), v))
      },
      carcoat,
      C,
    )
    surface(
      stations.length - 1,
      2,
      (u, v) => {
        let z = stations[Math.round(u * (stations.length - 1))]
        return p(s, z, low(z), -0.201 * v)
      },
      rubberMat,
      0x2a2927,
    )
    for (let z of ax) {
      rubberWheel(f, (W - tire - 0.023) * s, z, R, R + 0.009, tire, false, z > 0 ? (e ? -0.029 : 0.103) : 0)
      let arc = (u, d = 0, o = 0) =>
        p(s, z + (arch + o) * cos(PI * u), R + 0.007 + (arch + o) * sin(PI * u), d)
      scratchLine(37, (u) => arc(u, 0.003), 0.0068, 0x3a3530, rubberMat)
      surface(
        35,
        4,
        (a, t) => arc(a, 0.003 + 0.007 * sin(PI * t), t * 0.032),
        e ? rubberMat : carcoat,
        e ? black : C,
      )
      surface(35, 5, (a, t) => arc(a, -0.207 * t, 0.013), rubberMat, 0x262422)
      contact(f(s * (W - tire), 0.014, z), 0.458, 0.733, f.a, 0.914)
      bx(f, s * (W - tire - 0.036), 0.227, z - arch - 0.016, 0.143, 0.194, 0.019, 0x302d29, rubberMat, true)
      // Six radial pressed spokes distinguish the larger saloon.
      if (e) {
        let Y = R + 0.009,
          hub = Fwd(f, s * (W - 0.006), z, s * PI * 0.5)
        cap(hub, 0, Y, 0, 0, Y, 0.011, 0.069, 0.068, 0x918d7e, bicycleChrome, 20)
        for (let j = 0; j < 6; j++) {
          let a = (j * PI) / 3 + 0.457
          cap(
            hub,
            0.033 * cos(a),
            Y + 0.033 * sin(a),
            0.003,
            0.153 * cos(a),
            Y + 0.153 * sin(a),
            0.008,
            0.024,
            0.012,
            0xa59f8f,
            bicycleChrome,
            8,
          )
        }
      }
    }
    let crease = (Z0, Z1, h, h2, d, M, color) =>
      surface(22, 2, (u, v) => p(s, mix(Z0, Z1, u), mix(h, h2, v), d + 0.0047 * sin(v * PI)), M, color)
    let Bpost = e ? -0.159 : -0.198,
      Drear = e ? -1.045 : -0.918,
      Dfront = e ? 0.916 : 0.757
    // Crisp pressings, edge gaps and door pockets.
    for (let [z0, z1] of [
      [-len + 0.106, Drear - 0.007],
      [Drear + 0.007, Bpost - 0.007],
      [Bpost + 0.007, Dfront - 0.007],
      [Dfront + 0.007, len - 0.139],
    ]) {
      const phase = e ? 0.729 : 0.662
      crease(z0, z1, phase, phase + 0.009, 0.003, metal, e ? 0x686751 : 0x633e26)
      if (!e) {
        crease(z0, z1, 0.676, 0.7, 0.004, carcoat, 0xe3ab55)
        crease(z0, z1, 0.707, 0.716, 0.004, carcoat, 0xb0411f)
      }
    }
    let line = (a, b, body = true) => {
      const h = e ? 0.456 : 0.43
      crease(a, b, h, h + 0.037, 0.007, rubberMat, black)
      crease(a, b, h + 0.021, h + 0.028, 0.012, metal, chrome)
      if (body) {
        crease(a, b, Y0 + 0.028, Y0 + 0.077, 0.004, rubberMat, e ? black : 0x5a4a3b)
        crease(a, b, Y0 + 0.069, Y0 + 0.074, 0.012, metal, 0x9d916d)
      }
    }
    line(ax[0] + arch + 0.019, Bpost - 0.008)
    line(Bpost + 0.008, ax[1] - arch - 0.017)
    line(-len + 0.021, ax[0] - arch - 0.017, false)
    line(ax[1] + arch + 0.02, len - 0.031, false)
    for (let [j, z] of [Drear, Bpost, Dfront].entries()) {
      let r = j === 0 ? 0.153 : 0.015
      let upper = ytop(z) - 0.011
      let v0 = j === 0 ? low(z) + 0.042 : low(z) + 0.059
      if (j === 0) {
        let path = [
          [z + 0.15, v0],
          [z + 0.117, v0 - 0.066],
          [ax[0] + arch + 0.061, 0.365],
          [ax[0] + arch + 0.089, 0.291],
          [ax[0] + arch + 0.113, 0.277],
          [Bpost - 0.01, 0.275],
        ]
        splineTube(
          path.map(([a, k]) => p(s, a, k, 0.004)),
          0.0041,
          0x332d27,
          rubberMat,
          19,
          5,
        )
      }
      scratchLine(11, (v) => p(s, z + r * (1 - v) ** 2, mix(v0, upper, v), 0.004), 0.0047, 0x1d201e, roadRail)
      if (j === 2) continue
      let h = Y - 0.079,
        point = z + 0.135
      let g = Fwd(f, s * (wi(point) - 0.009), point, (s * PI) / 2)
      carPress(g, 0, h, 0.011, 0.162, 0.053, 0.03, 0.019, 0, black, rubberMat)
      carPress(
        g,
        0,
        h + 0.009,
        0.019,
        0.132,
        0.021,
        0.023,
        0.009,
        0,
        e ? 0x283131 : 0x756858,
        e ? rubberMat : metal,
      )
      cap(
        g,
        0.061 * s,
        h - 0.031,
        0.012,
        0.061 * s,
        h - 0.031,
        0.021,
        0.009,
        0.009,
        0xb1ad92,
        bicycleChrome,
        9,
      )
    }
    if (!e) {
      let stripe = Fwd(f, 0.807 * s, 0.281, (s * PI) / 2)
      face(
        stripe,
        0,
        0.575,
        0.001,
        0.521,
        0.104,
        textSign('汕 头 出 租', '#b75f24', '#f7e0a6', 'Swatow Hei', 'plain'),
      )
      for (let j = 0; j < 9; j++)
        for (let k = 0; k < 2; k++)
          if ((j + k) % 2 === 0)
            bx(stripe, (j - 4) * 0.038, 0.521 - 0.025 * k, -0.0002, 0.037, 0.024, 0.0028, 0x3d3a2c, rubberMat)
    }
  }
  let w0 = wi(0) - 0.031,
    topHalf = W - (e ? 0.192 : 0.178)
  function w(y, z) {
    let t = clamp((y - Y) / (T - Y))
    return mix(wi(z) - 0.031, topHalf, t) + 0.019 * sin(PI * t)
  }
  const start = (y) => mix(a, A, clamp((y - Y) / (T - Y))),
    end = (y) => mix(b, B, clamp((y - Y) / (T - Y)))
  let aft = e ? -0.811 : -0.701,
    mid = e ? -0.159 : -0.198
  for (let s of [-1, 1]) {
    let edge = (z, y, d) => f(s * (w(y, z) + d), y, z)
    let groups = [
      [start, (y) => aft + 0.034 * clamp((y - Y) / (T - Y))],
      [(y) => aft + 0.034 * clamp((y - Y) / (T - Y)), (y) => mid - 0.089 * clamp((y - Y) / (T - Y))],
      [(y) => mid - 0.089 * clamp((y - Y) / (T - Y)), end],
    ]
    for (let [j, [l, h]] of groups.entries()) {
      const l0 = l(Y),
        h0 = h(Y)
      let view = (z, y, d = 0) => edge(mix(l(y), h(y), (z - l0) / (h0 - l0)), y, d)
      let outer = [l0, h0, Y, T],
        inner = [
          l0 + (j === 0 ? 0.136 : 0.034),
          h0 - (j === 2 ? 0.062 : 0.024),
          Y + 0.026,
          T - (j === 0 ? 0.059 : 0.036),
        ]
      insetLight(view, outer, inner, j === 0 ? 0.068 : 0.045, C, change, 'saloon', 0.004)
      for (let [y, R, M, C] of [
        [Y + 0.017, 0.008, metal, chrome],
        [T - 0.019, 0.0078, rubberMat, black],
      ])
        scratchLine(14, (u) => view(mix(l0, h0, u), y, 0.007), R, C, M)
      if (j === 1) {
        for (let n of [-1, 1])
          scratchLine(
            11,
            (v) => view(h0 + 0.016 * n, mix(Y + 0.025, T - 0.029, v), 0.006),
            0.015,
            0x262622,
            rubberMat,
          )
      }
      if (j === 2) {
        surface(
          5,
          3,
          (u, v) => view(h0 - (1 - u) * 0.243 * (1 - v), Y + 0.021 + 0.167 * v, 0.011),
          rubberMat,
          0x2c2e2d,
        )
      }
    }
    // Body-coloured side mirrors with a tapered support and flush silver insert.
    let pos = e ? 0.864 : 0.781
    let g = Fwd(f, s * (W + 0.059), pos, PI + 0.166 * s)
    cap(
      f,
      s * (W - 0.054),
      Y + 0.065,
      pos + 0.04,
      s * (W + 0.074),
      Y + 0.062,
      pos,
      0.039,
      0.027,
      black,
      rubberMat,
      8,
    )
    carPress(g, 0, Y + 0.093, 0, 0.202, 0.124, 0.081, 0.042, 0, e ? C : black, e ? carcoat : rubberMat)
    carPress(g, 0, Y + 0.091, 0.019, 0.171, 0.096, 0.019, 0.032, 0, 0x9baba2, nickel)
  }
  for (let s of [-1, 1]) {
    const z = (y) => (s < 0 ? start(y) : end(y))
    let chart = (x, y, d = 0) => {
      let Z = z(y),
        factor = x / w0,
        t = clamp((y - Y) / (T - Y))
      return f(
        factor * w(y, Z),
        y + 0.011 * (1 - factor * factor),
        Z + s * ((0.053 + 0.018 * sin(PI * t)) * (1 - factor * factor) + d),
      )
    }
    insetLight(
      chart,
      [-w0, w0, Y, T],
      [-w0 + 0.044, w0 - 0.044, Y + 0.016, T - 0.015],
      0.055,
      C,
      change,
      'saloon',
      0.019,
    )
    if (s < 0) {
      for (let j = 0; j < 8; j++)
        scratchLine(
          17,
          (k) => chart(mix(-w0 + 0.1, w0 - 0.1, k), Y + 0.079 + 0.048 * j, -0.005),
          0.00118,
          0x635039,
          metal,
          4,
        )
    } else {
      for (let j of [-0.581, 0.031]) {
        scratchLine(19, (u) => chart(j + 0.51 * u, Y + 0.063 + 0.043 * u, 0.012), 0.0086, black, rubberMat)
        rod(
          chart(j + 0.441, Y + 0.023, 0.023),
          chart(j + 0.227, Y + 0.086, 0.019),
          0.0061,
          0x363632,
          metal,
          1,
          6,
        )
      }
    }
    // A bonnet/boot bounded by the same windscreen perimeter.
    let z0 = s < 0 ? a : b,
      dz = s * len - z0
    const skin = (u, v) => {
      let U = 2 * u - 1,
        z = z0 + dz * v + s * 0.053 * (1 - v) * (1 - U * U)
      let x = U * (wi(z) - 0.031)
      let bevel = 0.008 * exp(-((abs(U) - 0.782) ** 2) / 0.003)
      let crown = 0.031 - 0.024 * (v * 2 - 1) ** 2
      return f(x, ytop(z) + (crown + 0.008 + bevel) * (1 - U * U), z)
    }
    surface(36, 21, skin, carcoat, C)
    for (let x of [0.092, 0.908]) scratchLine(26, (v) => skin(x, v), 0.0048, 0x322c29, rubberMat, 5)
    scratchLine(31, (u) => skin(0.092 + u * 0.816, 0.95), 0.0044, 0x35332f, rubberMat, 5)
    // Edge vertices are shared with the skins. The old solid nose clipped
    // the quarter panels as soon as the car was seen in profile.
    surface(
      32,
      11,
      (u, v) => {
        let zp = len * s,
          ht = ytop(zp),
          Y1 = mix(Y0, ht, v),
          l = p(-1, zp, Y1),
          r = p(1, zp, Y1)
        let k = l.lerp(r, u),
          d = 0.012 * (1 - (2 * u - 1) ** 2)
        k.add(f(0, d * v, 0.004 * s * sin(u * PI)).sub(f(0, 0, 0)))
        return k
      },
      carcoat,
      C,
    )
    carEnd(f, e, s, len, ytop(s * len), W, Y0, C, front)
  }
  const roof = (u, v) => {
    let x = 2 * u - 1
    let z = mix(A, B, v) + 0.052 * (1 - x * x) * (2 * v - 1)
    return f(
      x * topHalf,
      T + 0.069 * pow(max(0, 1 - x * x), 0.344) * (0.18 + 0.82 * pow(max(0, sin(PI * v)), 0.493)),
      z,
    )
  }
  surface(36, 22, roof, carcoat, C)
  for (let s of [0, 1]) scratchLine(26, (k) => roof(s, k), 0.012, C, carcoat)
  // The floor pan stops below the footwell. No hidden box runs through the seats.
  bx(f, 0, 0.162, 0, 1.129, 0.047, 2.66, 0x2a2724, rubberMat)
  for (let z of ax) bar(f, -W * 0.83, 0.227, z, W * 0.83, 0.227, z, 0.028, 0x25211a, metal)
  fitCabin(f, kind, W, [m.hip, e ? -0.749 : -0.637])
  if (!e) {
    let g = Fwd(f, 0, -0.241)
    pressed(g, 0, m.tall + 0.011, 0, 0.494, 0.036, 0.207, 0.014, 0x31423c, rubberMat)
    carPress(g, 0, m.tall + 0.087, 0.078, 0.428, 0.126, 0.179, 0.029, 0, 0xf1dc9c, milkPaint)
    for (let s of [0, PI]) {
      let l = Fwd(g, 0, 0, s)
      face(
        l,
        0,
        m.tall + 0.086,
        0.102,
        0.37,
        0.094,
        textSign('TAXI', '#ecdeb4', '#154739', 'Swatow Hei', 'glow'),
      )
    }
    bar(f, -0.471, m.tall - 0.024, -0.651, -0.472, m.tall + 0.358, -0.862, 0.005, black, metal, 6)
    let k = Fwd(f, -0.389, 0.786, -0.082)
    bx(k, 0, Y + 0.043, 0, 0.212, 0.074, 0.033, 0x882818, milkPaint, true)
    face(k, 0, Y + 0.046, 0.018, 0.192, 0.066, textSign('空车', '#991d12', '#e8cc8f', 'Swatow Hei', 'glow'))
  }
  contact(f(0, 0.021, 0), W * 2.881, L * 2.617, f.a, 0.81)
  exclude(f, W * 2 + 0.069, L * 2 + 0.047)
  bankID(...saved)
}

function carEnd(f, e, s, len, H, W, base, C, plate) {
  let h = H - (e ? 0.119 : 0.101),
    g = Fwd(f, 0, len * s, s < 0 ? PI : 0),
    dark = 0x262725,
    back = s < 0
  let lip = 0.159
  const stamp = (x, y, z, w, ht, d, r, c, m, k = lip) => carPress(g, x, y, z, w, ht, d, r, 0, c, m, k)

  stamp(0, h, 0.002, 2 * W - 0.179, e ? 0.207 : 0.175, 0.079, 0.032, dark, rubberMat, 0.167)
  if (back) {
    stamp(0, h, 0.014, 1.02, e ? 0.196 : 0.163, 0.083, 0.026, 0x332b27, rubberMat, 0.127)
    stamp(0, h, 0.025, 0.502, 0.164, 0.051, 0.011, 0x202423, rubberMat, 0.033)
    face(g, 0, h, 0.037, 0.429, 0.131, textSign(plate, '#1d3f6a', '#dedcc8', 'Swatow Hei', 'plain'))
    bar(g, -0.097, h + 0.109, 0.029, 0.097, h + 0.109, 0.029, 0.011, 0x949184, metal, 7)
    for (let j of [-1, 1])
      stamp(j * 0.309, h + 0.044, 0.025, 0.108, 0.026, 0.021, 0.006, 0xbab4a4, bicycleChrome)
  } else {
    stamp(0, h, 0.017, e ? 0.821 : 0.708, e ? 0.181 : 0.135, 0.046, 0.021, 0x181b17, rubberMat)
    for (let j = 0; j < (e ? 6 : 4); j++) {
      let y = h + j * 0.027 - (e ? 0.067 : 0.041)
      bx(g, 0, y, 0.024, e ? 0.798 : 0.662, 0.012, 0.014, 0x49473c, metal)
      bx(g, 0, y + 0.004, 0.031, e ? 0.798 : 0.662, 0.003, 0.008, 0x8d8b7f, nickel)
    }
    circularStrip(g, 0, h, 0.042, e ? 0.054 : 0.036, e ? 0.054 : 0.027, 0.006, 0xb2aa97, bicycleChrome, 23, 5)
    for (let t of [-1, 1])
      bar(
        g,
        t * (e ? 0.032 : 0.021),
        h + 0.023,
        0.044,
        0,
        h - 0.018,
        0.044,
        0.0068,
        0xc6b991,
        bicycleChrome,
        6,
      )
  }
  for (let j of [-1, 1]) {
    let x = j * (back ? W - 0.285 : W - 0.248),
      w = back ? 0.412 : e ? 0.356 : 0.353,
      hh = e ? 0.177 : 0.152
    if (back) {
      stamp(x, h, 0.026, w, hh, 0.063, 0.023, 0x852018, lensCover)
      stamp(x, h + 0.043, 0.043, w - 0.014, hh * 0.339, 0.026, 0.011, e ? 0x595446 : 0xdd7332, lensCover)
      stamp(x - j * 0.144, h + 0.045, 0.049, 0.079, 0.042, 0.023, 0.007, 0xe9e1cd, lensCover)
    } else {
      stamp(x, h, 0.02, w + 0.013, hh + 0.024, 0.073, 0.027, 0x6f6f64, metal)
      stamp(x - j * 0.037, h, 0.032, w - 0.078, hh, 0.061, 0.026, 0xd9d7c3, lensCover)
      stamp(x + j * (w * 0.5 - 0.041), h, 0.033, 0.074, hh, 0.067, 0.018, e ? 0xd08a3e : 0xd47d26, lensCover)
    }
    let r = Fwd(g, j * (W - 0.081), -0.116, j * PI * 0.5 + j * 0.114)
    carPress(
      r,
      0,
      h,
      0.007,
      back ? 0.199 : 0.158,
      back ? 0.141 : 0.118,
      0.046,
      0.021,
      0,
      back ? 0x8b2113 : 0xbe6925,
      lensCover,
    )
    carPress(
      r,
      0,
      h + 0.039,
      0.019,
      back ? 0.194 : 0.157,
      0.046,
      0.034,
      0.013,
      0,
      back ? 0xac5d27 : 0xd28b39,
      lensCover,
    )
  }
  let y = base + 0.112
  stamp(0, y, 0.061, W * 2 + 0.005, 0.219, 0.296, 0.068, e ? C : dark, e ? carcoat : rubberMat, 0.207)
  stamp(0, y + 0.037, 0.097, W * 2, 0.053, 0.071, 0.022, 0x242623, rubberMat, 0.193)
  stamp(0, y + 0.058, 0.108, W * 2 - 0.028, 0.008, 0.023, 0.004, 0xb0a38a, nickel, 0.187)
  for (let j of [-1, 1]) {
    if (!back) {
      stamp(j * 0.497, y - 0.034, 0.096, e ? 0.273 : 0.19, 0.069, 0.028, 0.018, 0x171b18, rubberMat, 0.194)
      stamp(
        j * 0.5,
        y - 0.033,
        0.101,
        e ? 0.24 : 0.156,
        0.049,
        0.026,
        0.012,
        e ? 0xd0b880 : 0x938468,
        lensCover,
        0.193,
      )
    }
    let l = Fwd(g, j * (W - 0.047), -0.216, j * PI * 0.5)
    carPress(l, 0, y, 0.022, 0.335, 0.174, 0.093, 0.047, 0, e ? C : dark, e ? carcoat : rubberMat)
    carPress(l, 0, y + 0.042, 0.039, 0.315, 0.033, 0.048, 0.012, 0, 0x292822, rubberMat)
    bar(
      g,
      j * 0.166,
      back ? h + 0.043 : y + 0.013,
      back ? 0.034 : 0.111,
      j * 0.166,
      back ? h + 0.043 : y + 0.013,
      back ? 0.043 : 0.125,
      0.007,
      0xb6b5a9,
      metal,
      7,
    )
  }
  if (!back) {
    stamp(0, y - 0.032, 0.107, 0.466, 0.151, 0.039, 0.014, 0x292723, rubberMat, 0)
    face(g, 0, y - 0.031, 0.117, 0.429, 0.136, textSign(plate, '#1d3f6a', '#dedcc8', 'Swatow Hei', 'plain'))
  }
}

export function parkSaloons() {
  saloon(frame(-18.359, 0.256, 0.974), false)
  saloon(frame(22.435, -12.548, -1.601), true)
}
