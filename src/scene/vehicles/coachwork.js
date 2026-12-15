import {
  Fwd,
  PI,
  bar,
  bx,
  cap,
  cos,
  ell,
  metal,
  mix,
  rod,
  sin,
  solid,
  surface,
  tau,
} from '../core/geometry.js'
import { vinylOld } from '../shops/barber.js'
import { curtain, rubberMat } from '../core/signs.js'
import { bicycleChrome } from '../core/lettering.js'
import { milkPaint } from '../props/appliances.js'
import { glazePot } from '../architecture/window-dressing.js'
import { pressed } from '../core/rounded.js'
import { upholstery } from '../../materials/vehicles.js'
import { scratchLine } from '../core/metalwork.js'

// Local axes: x across cabin (driver to the left when facing forward), y up,
// +z forward. Positions and sizes throughout this file are physical metres.
// Seat height denotes the loaded top, not the centre of the cushion.
const fleetAudit = []
const seatProfiles = {
  compact: {
    belt: 0.789,
    tall: 1.385,
    seat: 0.369,
    floor: 0.157,
    hip: 0.027,
    sx: 0.337,
    steer: 0.493,
    hand: 0.451,
    front: 0.916,
    back: -0.759,
    lid: 1.355,
    pad: 0x7d6752,
    roof: 0xd1c5ac,
    mode: 0,
  },
  long: {
    belt: 0.832,
    tall: 1.423,
    seat: 0.401,
    floor: 0.184,
    hip: 0.109,
    sx: 0.366,
    steer: 0.508,
    hand: 0.468,
    front: 1.047,
    back: -0.861,
    lid: 1.393,
    pad: 0x6e675c,
    roof: 0xc4c0ac,
    mode: 0,
  },
  micro: {
    belt: 0.982,
    tall: 1.886,
    seat: 0.746,
    floor: 0.432,
    hip: 0.561,
    sx: 0.336,
    steer: 0.493,
    hand: 0.437,
    front: 1.537,
    back: -1.568,
    lid: 1.804,
    pad: 0x705e4d,
    roof: 0xbcb39f,
    mode: 1,
  },
  coach: {
    belt: 1.013,
    tall: 2.063,
    seat: 0.813,
    floor: 0.478,
    hip: 1.14,
    sx: 0.393,
    steer: 0.508,
    hand: 0.45,
    front: 2.141,
    back: -2.129,
    lid: 1.967,
    pad: 0x637376,
    roof: 0xd8d8c4,
    mode: 1,
  },
  lorry: {
    belt: 1.344,
    tall: 2.3,
    seat: 1.123,
    floor: 0.809,
    hip: 1.763,
    sx: 0.427,
    steer: 0.531,
    hand: 0.428,
    front: 2.832,
    back: 1.303,
    lid: 2.237,
    pad: 0x353936,
    roof: 0xd1bfa1,
    mode: 2,
  },
}
function surveyVehicle(f, kind, L, W, H, axles, name, licence, tint) {
  let p = f(0, 0, 0),
    seat = seatProfiles[kind]
  fleetAudit.push({ name, kind, pos: [p.x, p.z, f.a], L, W, H, axles, licence, tint, ...seat })
}
function upholstered(f, x, y, z, kind, cover, rear = false) {
  let g = Fwd(f, x, z),
    m = seatProfiles[kind],
    tone = m.pad
  let wh = kind === 'micro' ? 0.492 : kind === 'compact' ? 0.498 : 0.526,
    w = wh * 0.5
  let tilted = m.mode === 0 ? 0.224 : 0.169
  // Raised bolsters, stitched cloth pleats, double-shell headrest on steel pins.
  pressed(g, 0, y - 0.061, 0.091, wh, 0.122, 0.464, 0.048, tone, upholstery, 2)
  pressed(g, 0, y - 0.032, 0.087, wh - 0.097, 0.063, 0.439, 0.028, cover, upholstery, 2)
  for (let s of [-1, 1]) {
    let X = s * (w - 0.044)
    ell(g(X, y - 0.019, 0.068), 0.052, 0.046, 0.219, tone, upholstery, g.a)
    for (let n = 0; n < 2; n++)
      bar(
        g,
        s * (0.101 + n * 0.047),
        y + 0.002,
        -0.054,
        s * (0.101 + n * 0.047),
        y + 0.003,
        0.275,
        0.0025,
        0x584942,
        curtain,
        4,
      )
  }
  let H = m.mode ? 0.537 : 0.572
  const p = (a, b, t) => {
    let dx = a * w * (1 - 0.077 * b),
      dy = y - 0.001 + H * b
    let dz = -0.171 - tilted * b * H + 0.027 * sin(PI * b) + 0.027 * a * a
    return g(dx, dy, dz + t)
  }
  surface(14, 12, (a, b) => p(2 * a - 1, b, 0.042 + 0.016 * sin(PI * a)), upholstery, tone)
  surface(10, 8, (a, b) => p(2 * a - 1, b, -0.063), upholstery, tone)
  for (let s of [-1, 1]) {
    surface(8, 8, (u, t) => p(s * (1 + 0.039 * sin(t * PI)), u, mix(-0.063, 0.042, t)), upholstery, tone)
    scratchLine(16, (k) => p(s * 0.941, k, 0.046), 0.0041, 0x39332d, upholstery)
    scratchLine(16, (k) => p(s * 0.729, k, 0.05), 0.0097, tone, upholstery)
    let Z = -0.176 - tilted * H
    bar(g, 0.072 * s, y + H - 0.046, Z, 0.072 * s, y + H + 0.093, Z - 0.013, 0.008, 0x94908a, bicycleChrome)
    if (!rear) {
      bar(g, 0.214 * s, m.floor + 0.026, -0.201, 0.214 * s, m.floor + 0.027, 0.251, 0.014, 0x38352f, metal)
      bx(g, 0.197 * s, (m.floor + y - 0.12) * 0.5, 0.088, 0.043, y - 0.12 - m.floor, 0.197, 0x38352f, metal)
    }
  }
  surface(15, 3, (u, v) => p(u * 2 - 1, 1 + 0.012 * sin(v * PI), mix(-0.063, 0.043, v)), upholstery, tone)
  if (!rear || m.mode) {
    pressed(g, 0, y + H + 0.116, -0.194 - tilted * H, 0.283, 0.154, 0.124, 0.048, cover, upholstery, 2)
    if (cover !== tone)
      surface(
        12,
        6,
        (a, b) => p((a * 2 - 1) * 0.821, 0.671 + 0.331 * b, 0.049 + 0.026 * sin(PI * a)),
        curtain,
        cover,
      )
  }
  for (let n = -2; n <= 2; n++)
    scratchLine(7, (k) => p(n * 0.217, 0.093 + k * 0.497, 0.063), 0.0025, 0x59412d, curtain, 4)
}
function fitCabin(f, kind, width, rows, mail = false) {
  let m = seatProfiles[kind],
    cab = m.mode,
    L = m.front - m.back,
    y = m.seat,
    Z = m.hip,
    H = m.belt,
    D = Z + m.steer,
    dx = m.sx
  let cabin = Fwd(f, 0, m.hip)
  // Open toe well. The internal floor is now below the seat and steering hub.
  bx(f, 0, m.floor - 0.022, (m.front + m.back) * 0.5, width * 1.613, 0.044, L, 0x292825, rubberMat)
  for (let [j, z] of rows.entries()) {
    for (let s of [-1, 1])
      upholstered(
        f,
        dx * s,
        y,
        z,
        kind,
        cab ? (mail ? 0x7b775d : 0xbcb6a0) : kind === 'compact' ? 0xdad2b0 : 0xada894,
        j > 0,
      )
    if (j && cab === 0) {
      pressed(f, 0, y - 0.071, z + 0.088, 0.422, 0.143, 0.445, 0.04, m.pad, upholstery)
      pressed(f, 0, y + 0.232, z - 0.204, 0.392, 0.501, 0.104, 0.038, m.pad, upholstery)
    }
  }
  let t = Z + 0.76
  // Split-level instrument cowl, glove box and moulded heater grille.
  pressed(f, 0, H - 0.084, t, width * 1.704, cab ? 0.207 : 0.192, 0.314, 0.053, 0x343631, rubberMat, 2)
  pressed(f, dx, H + 0.019, t - 0.033, 0.393, 0.123, 0.289, 0.051, 0x373a37, rubberMat, 2)
  let dash = Fwd(f, 0, t - 0.191, PI)
  for (let i = 0; i < 3; i++) {
    let a = -dx + (i - 1) * 0.084
    cap(dash, a, H + 0.023, 0, a, H + 0.023, 0.008, 0.039, 0.038, 0x242627, metal, 18)
    bar(dash, a, H + 0.018, 0.009, a - 0.022, H + 0.033, 0.009, 0.0023, 0xb84729, solid, 4)
  }
  for (let j of [-1, 1])
    for (let i = 0; i < 4; i++)
      bx(dash, 0.108 * j, H - 0.031 - i * 0.011, -0.026, 0.139, 0.006, 0.021, 0x141514, rubberMat)
  pressed(dash, 0, H - 0.141, -0.028, 0.283, 0.123, 0.137, 0.018, 0x222220, rubberMat, 2)
  for (let s of [-1, 1])
    cap(dash, s * 0.095, H - 0.122, 0.039, s * 0.095, H - 0.122, 0.065, 0.017, 0.017, 0x8e7d64, metal, 9)
  // Steering wheel plane and the column share a rearward tilted axis.
  let h = y + m.hand,
    d2 = cab === 2 ? 0.192 : 0.168,
    lean = cab === 2 ? 0.86 : cab ? 0.619 : 0.411
  const point = (a, r = 1) =>
    f(dx + d2 * sin(a) * r, h + cos(a) * d2 * cos(lean) * r, D + cos(a) * d2 * sin(lean) * r)
  scratchLine(37, (k) => point(k * tau), 0.0155, 0x272422, rubberMat, 8, true)
  for (let i = 0; i < 3; i++) rod(point(0.01, 0), point((tau * i) / 3 + PI), 0.021, 0x383630, rubberMat, 1, 7)
  ell(f(dx, h, D), 0.073, 0.049, 0.043, 0x372f27, rubberMat, f.a)
  bar(f, dx, h, D, dx, h - 0.178, D + 0.227, 0.033, 0x2a2926, rubberMat, 10)
  bar(f, dx, h - 0.097, D + 0.117, dx + 0.201, h - 0.067, D + 0.103, 0.009, 0x393631, rubberMat, 7)
  // Manual lever with bellows, three pedals and a handbrake.
  for (let j = 0; j < 3; j++) {
    let u = dx + (j - 1) * 0.108
    bar(f, u, m.floor + 0.171, Z + 0.937, u, m.floor + 0.065, Z + 0.848, 0.011, 0x46443e, metal)
    bx(f, u, m.floor + 0.064, Z + 0.844, j === 0 ? 0.039 : 0.067, 0.069, 0.014, 0x322c28, rubberMat, true)
  }
  let yb = m.floor + 0.116
  bx(cabin, 0, m.floor + 0.054, 0.342, 0.143, 0.107, 0.484, 0x3b382f, rubberMat, true)
  for (let j = 0; j < 5; j++)
    cap(
      cabin,
      0,
      yb + 0.013 * j,
      0.369,
      0,
      yb + 0.013 * (j + 1),
      0.369,
      0.067 - 0.006 * j,
      0.059 - 0.006 * j,
      0x34302b,
      rubberMat,
      13,
    )
  bar(cabin, 0, yb + 0.05, 0.369, 0.027, y + 0.117, 0.312, 0.012, 0xa09276, metal)
  ell(cabin(0.027, y + 0.122, 0.312), 0.032, 0.038, 0.03, 0x463628, vinylOld)
  bar(cabin, -0.013, yb + 0.029, 0.161, -0.016, yb + 0.071, 0.306, 0.015, 0x3a352f, rubberMat)
  for (let j of [-1, 1]) {
    let X = width * 0.872 * j
    bx(
      f,
      X,
      H - 0.198,
      (m.front + m.back) * 0.5,
      0.047,
      0.344,
      L - 0.199,
      cab ? 0x716858 : 0x534b42,
      upholstery,
    )
    for (let i = 0; i < Math.min(rows.length, 2); i++)
      bx(f, X - 0.019 * j, H - 0.171, rows[i] + 0.112, 0.061, 0.05, 0.286, 0x302e27, rubberMat, true)
  }
  let v =
    kind === 'micro'
      ? 1.107
      : kind === 'coach'
        ? 1.532
        : kind === 'lorry'
          ? 2.497
          : kind === 'compact'
            ? 0.286
            : 0.423
  let y0 = m.lid - 0.116
  bar(f, 0, y0, v, 0, m.lid - 0.003, v - 0.063, 0.0115, 0x474036, metal, 7)
  pressed(f, 0, y0, v, 0.218, 0.077, 0.042, 0.019, 0x292823, rubberMat, 2)
  pressed(f, 0, y0, v - 0.021, 0.193, 0.056, 0.009, 0.004, 0x878783, bicycleChrome, 1)
  bar(f, 0.013, y0 - 0.021, v, 0.016, y0 - 0.117, v, 0.0033, 0x942c1d, curtain, 4)
  for (let yy of [y0 - 0.117, y0 - 0.147]) ell(f(0.017, yy, v), 0.016, 0.016, 0.013, 0xa9371c, glazePot)
  for (let j = -3; j <= 3; j++)
    bar(
      f,
      0.017,
      y0 - 0.15,
      v,
      0.017 + 0.004 * j,
      y0 - 0.232 + 0.007 * cos(2.537 * j),
      v + 0.002 * j,
      0.0021,
      0x921d14,
      curtain,
      4,
    )
  // Usable ceiling surface is an explicit head-liner, not the outside roof.
  let z0 = kind === 'compact' ? -0.79 : kind === 'long' ? -0.967 : m.back + 0.097
  let z1 = kind === 'compact' ? 0.284 : kind === 'long' ? 0.41 : v + 0.096
  let ww = kind === 'compact' ? 0.554 : width * 0.805
  surface(
    26,
    13,
    (p, q) => {
      let x = 2 * p - 1
      return f(x * ww, m.lid - (cab ? 0.027 : 0.018) * x ** 2 - 0.007 * (2 * q - 1) ** 2, mix(z0, z1, q))
    },
    upholstery,
    m.roof,
  )
  bx(f, 0, m.lid - 0.021, (z1 + z0) * 0.5, 0.114, 0.036, 0.143, 0xc5bca5, milkPaint, true)
}

export { fitCabin, fleetAudit, seatProfiles, surveyVehicle }
