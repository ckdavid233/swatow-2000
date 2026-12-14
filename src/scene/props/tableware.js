import {
  Fwd,
  PI,
  V,
  abs,
  bar,
  bx,
  cap,
  cos,
  max,
  pick,
  pow,
  r,
  range,
  sin,
  sm,
  sqrt,
  steam,
  surface,
  tau,
} from '../core/geometry.js'
import { bowl, holder, oldEnamel, porcelain, sauce, wheelRing } from './utensils.js'
import { scratchLine } from '../vehicles/microvan.js'
import { crispEgg, fatGlaze, kernel, liquid, marinade, ricePlate, steamedSkin } from '../food/zongzi.js'
import { wood } from '../shops/assignments.js'
import { pressed } from '../shops/barber.js'
import { curtain } from '../core/signs.js'

// Cookshop smaller wares. Glazed pottery on both service and customer sides.
const ceramicBlue = 0x31537a,
  ceramicPink = 0xb76555,
  herbal = 0x5d7842
function crock(f, x, y, z, R, c = 0xf3e6c8, n = 4, pattern = 0) {
  let bowls = R > 0.08 ? 36 : 23,
    shade = pattern ? 0x91634c : ceramicBlue
  for (let i = 0; i < n; i++) {
    let a = x + 0.0026 * sin(i * 4),
      b = z + 0.0032 * cos(i * 3),
      r = R * (1 + 0.017 * sin(i * 11.84222)),
      h = y + i * r * 0.273
    let q = bowl(f, a, h, b, r, c, false, pattern)
    wheelRing(f, a, q - 0.011, b, r * 0.901, 0.00143, shade, oldEnamel, bowls, 4)
    if (i === n - 1)
      for (let j = 0; j < 4; j++) {
        let t = j * 0.5 * PI + 0.189,
          root = Fwd(f, a, b, t)
        for (let k = -1; k < 2; k++) {
          surface(
            7,
            3,
            (s, v) => {
              let Y = r * (0.34 + 0.256 * s + 0.035 * k),
                rr = r * (0.626 + 0.273 * s + 0.036 * k)
              let X = r * (0.081 * sqrt(max(0.001, 1 - (s * 2 - 1) ** 2)) * (v - 0.5) + k * s * 0.174)
              return root(X, h + Y, sqrt(max(0.00001, rr * rr - X * X)) + 0.00087)
            },
            oldEnamel,
            shade,
          )
        }
      }
  }
  return y + R * (0.735 + 0.273 * (n - 1))
}
function ceramicSpoon(g, x, y, z, angle, c = 0xede6d1) {
  const h = Fwd(g, x, z, angle)
  function p(a, k, d = 0) {
    let u = k * cos(a),
      v = k * sin(a)
    return h(u * 0.043, y + 0.0052 + 0.0168 * k * k - 0.0051 * u + d, v * 0.0266 * (1 + 0.129 * u))
  }
  surface(32, 9, (u, v) => p(u * tau, v), porcelain, c)
  surface(32, 8, (u, v) => p(u * tau, 1 - v, -0.0036), porcelain, c)
  surface(32, 1, (u, v) => p(u * tau, 1, -0.0036 * v), porcelain, c)
  scratchLine(32, (u) => p(tau * u, 1, -0.0004), 0.00172, 0x3a5e73, oldEnamel, 6, true)
  // The raised neck settles back on the cloth. Both edges and the underside of
  // the handle belong to one glazed closed section, even at table height.
  function grip(u, v) {
    let a = tau * v,
      w = 0.0115 + 0.0035 * cos(6.3 * u) + 0.0029 * sin(9 * u)
    let centre = 0.023 + 0.0141 * sin(4 * u) - 0.0123 * u
    return h(
      -0.0355 - 0.112 * u,
      y + max(0.0046, centre) + 0.00325 * cos(a),
      sin(a) * w * (1 - 0.958 * sm((u - 0.915) / 0.085)),
    )
  }
  surface(29, 12, grip, porcelain, c)
  for (let s of [0.222, 0.778]) scratchLine(24, (u) => grip(0.955 * u, s), 0.00061, 0x456880, oldEnamel, 4)
  for (let j = 0; j < 3; j++) {
    let a = (j - 1) * 0.66
    kernel(p(a, 0.38, 0.00046), 0.0042, 0.0011, 0.0019, 0x477397, oldEnamel, h.a - a, 0, 0.108)
  }
}
function springOnions(g, x, y, z, n, R, wash = false) {
  for (let k = 0; k < n; k++) {
    let a = k * 2.399 + 0.387,
      d = R * sqrt((k + 0.26) / n),
      u = x + d * sin(a),
      v = z + d * cos(a)
    let col = pick([0x739544, 0x345d2e, 0xa1ac4f, 0xa7bc68, 0x609242, 0x526824])
    let p = Fwd(g, u, v, 0.41 * k)
    let h = y + 0.0014 * sin(a * 4)
    if (k % 4 === 0 && n < 32) {
      let ring = wheelRing(p, 0, h, 0, 0.0038, 0.0014, col, steamedSkin, 9, 3)
      ring.rotation.x = 0.276 * sin(k)
    } else kernel(p(0, h, 0), 0.0037 + 0.003 * r(), 0.00138, 0.00187, col, steamedSkin, p.a, 0.422 * sin(a))
  }
}
function redKueh(f, x, y, z, a, size = 1, white = false, hero = false) {
  let g = Fwd(f, x, z, a),
    clr = white ? 0xf6e0bc : 0xd6786c,
    lit = white ? 0xefe4c9 : 0xf08d7b
  // Rounded peach shape with a pressed double rim and spiral impressions.
  function p(t, R, H = 0) {
    let u = sin(t) * (0.051 - 0.013 * cos(t)),
      v = 0.0641 * cos(t) - 0.0078 * pow(max(0, -cos(t)), 9) * cos(4 * t)
    let Y = 0.004 + 0.029 * sqrt(max(0, 1 - pow(R, 6))) + 0.002 * sin(5 * t) * R
    return g(u * R * size, y + (Y + H) * size, v * R * size)
  }
  surface(hero ? 40 : 23, 10, (u, v) => p(u * tau, v), steamedSkin, clr)
  for (let r of [0.727, 0.841])
    scratchLine(31, (u) => p(u * tau, r, 0.00013), 0.00154 * size, lit, steamedSkin, 4, true)
  for (let j = 0; j < (hero ? 7 : 4); j++) {
    let t = (j * tau) / (hero ? 7 : 4)
    scratchLine(
      23,
      (u) => p(t + 0.271 * u * cos(1.68 * tau * u), 0.531 + 0.142 * u * sin(1.68 * tau * u), 0.00036),
      0.00147 * size,
      lit,
      steamedSkin,
      4,
    )
  }
  for (let j of [-1, 1]) {
    for (let k of [-1, 1])
      bar(
        g,
        k * 0.011 * size,
        y + 0.034 * size,
        j * 0.009 * size,
        k * 0.005 * size,
        y + 0.034 * size,
        j * 0.016 * size,
        0.0017 * size,
        lit,
        steamedSkin,
        4,
      )
    bar(
      g,
      j * 0.014 * size,
      y + 0.034 * size,
      -0.006 * size,
      j * 0.014 * size,
      y + 0.034 * size,
      0.006 * size,
      0.0018 * size,
      lit,
      steamedSkin,
      4,
    )
  }
}
function dumpling(g, x, y, z, a, type = 0, size = 1) {
  let f = Fwd(g, x, z, a),
    clr = type === 2 ? 0xde9580 : type === 1 ? 0xd7cea4 : 0xe9d1a3
  function p(t, k, s, d = 0) {
    let u = 0.5 - 0.5 * cos(PI * t),
      X = 0.096 * (u - 0.5)
    let radius = pow(max(0, sin(PI * u)), 0.667)
    let fold = 0.0028 * (1 + cos(51 * u + 1.42 * k)) * k
    let h = (0.007 + 0.031 * radius) * k
    let w = (0.026 + 0.0014 * cos(35 * u)) * (0.69 + 0.31 * sin(PI * k)) * cos(k * 1.575)
    return f(
      X * size,
      y + size * (0.002 + h + fold),
      size * (radius * w * s + (0.0128 * X * X) / 0.0025 + 0.0095 * sin(53 * u) * k * k + d),
    )
  }
  for (let s of [-1, 1]) surface(24, 8, (u, v) => p(u, v, s), steamedSkin, clr)
  scratchLine(41, (t) => p(t, 1, 1), 0.00299 * size, 0xeee0bf, steamedSkin, 4)
  for (let j = 0; j < 8; j++)
    scratchLine(
      5,
      (s) => p(0.243 + j * 0.072 + 0.025 * s, 0.657 + 0.34 * s, 1, 0.0007),
      0.0017 * size,
      0xf3e3ba,
      steamedSkin,
      4,
    )
}
function panFried(f, x, y, z, radius = 0.184, hero = false) {
  // An irregular, almost lace-like edge surrounds wet potato starch, egg,
  // oyster meat and chopped scallion. The white frills are separate folds.
  let R = radius,
    offset = hero ? 0.001 : 0.004
  function p(a, d, h = 0) {
    let span =
      R *
      d *
      (0.982 +
        0.073 * cos(5 * a + 3 * d) +
        0.103 * sin(7 * a + 1.7 * d) -
        0.03 * sin(19 * a + 1) +
        0.037 * cos(27 * a + d * 7) +
        0.028 * sin(38 * a))
    let skin =
      0.0024 * sin(11 * a + d * 43) * sin(31 * d + cos(a) * 3) * d +
      0.0031 * sin(span * 229 + 3 * a) * d +
      0.0028 * d * d * sin(29 * a) +
      0.0008 * cos(391 * span - 7 * a)
    return f(x + span * cos(a), y + offset + skin + 0.0075 + 0.009 * d * d + h, z + span * sin(a))
  }
  surface(hero ? 139 : 91, hero ? 38 : 23, (u, v) => p(tau * u, v), crispEgg, 0xdd9131)
  surface(138, 3, (u, v) => p(tau * u, 0.99 + 0.03 * v, -0.001 - 0.014 * v), crispEgg, 0xa25c22)
  for (let i = 0; i < (hero ? 57 : 33); i++) {
    let a = i * 2.4,
      b = range(0.18, 0.88),
      curv = range(-0.17, 0.19),
      r = range(0.034, 0.174)
    surface(
      11,
      4,
      (u, v) =>
        p(
          a + (u - 0.5) * r * 2,
          b + 0.07 * (v - 0.5) + curv * sin(PI * u) + 0.01 * sin(17 * u + v),
          0.0014 + 0.0012 * sin(8 * u + 3 * v) + 0.001 * sqrt(v),
        ),
      crispEgg,
      pick([0xe8ab49, 0xd38829, 0xdda045, 0xefb752, 0xffcd68, 0xb97832]),
    )
  }
  for (let i = 0; i < (hero ? 162 : 69); i++) {
    let a = 2.398 * i + 0.041,
      d = sqrt((i + 0.38) / (hero ? 162 : 69)),
      q = p(a, d, 0.0017)
    let clr = pick([0xc26e27, 0xc68539, 0xe99f29, 0xe6ab47, 0xe7a852, 0x9d4022, 0xeeb563, 0xbf6430])
    kernel(
      q,
      range(0.003, 0.0091),
      range(0.001, 0.0028),
      range(0.002, 0.0062),
      clr,
      crispEgg,
      a,
      range(-0.113, 0.239),
    )
  }
  for (let k = 0; k < (hero ? 18 : 10); k++) {
    let a = 2.399 * k,
      d = sqrt((k + 0.091) / (hero ? 20 : 12)),
      q = p(a, d, 0.0036),
      L = range(0.0088, 0.017)
    let Q = (t, i, dy = 0) => {
      let u = cos(t) * (0.75 + 0.31 * pow(abs(sin(t * 2)), 2) + 0.128 * sin(t * 6 + a)),
        v = 0.66 * sin(t) * (0.927 + 0.242 * cos(t * 3.14))
      let b = i * L,
        dx = (u * cos(a) + v * sin(a)) * b,
        dz = (v * cos(a) - u * sin(a)) * b
      return q
        .clone()
        .add(
          V(
            dx,
            dy +
              0.0089 * sqrt(max(0, 1 - i * i)) +
              0.0023 * i * sin(t * 9 + a) +
              0.0008 * cos(14 * t + i * 5) * i,
            dz,
          ),
        )
    }
    surface(23, 9, (u, v) => Q(u * tau, v), steamedSkin, k % 3 ? 0xd8c199 : 0xa9917b)
    scratchLine(23, (t) => Q(t * tau, 0.761, 0.001), 0.00132, 0x6d674c, marinade, 4, true)
    scratchLine(
      21,
      (t) => Q(t * 5.549 + a, 0.863, 0.0027 + 0.0007 * cos(21 * t)),
      0.00169,
      0xf5e4ba,
      steamedSkin,
      4,
    )
    scratchLine(
      24,
      (t) => Q(t * 5.261 + a, 0.671 + 0.063 * sin(12 * t), 0.0015),
      0.0011,
      0x9b825f,
      marinade,
      4,
    )
    kernel(
      q.clone().add(V(0.0016, 0.0087, 0.0004)),
      L * 0.53,
      0.0032,
      0.0051,
      0xf4deaa,
      steamedSkin,
      a - 0.81,
    )
  }
  for (let j = 0; j < (hero ? 83 : 47); j++) {
    let i = 2.377 * j + sin(j * 1.717) * 0.08,
      d = range(0.086, 0.928),
      Q = p(i, d, 0.00594)
    let A = i + 1.347 * j,
      C = pick([0x446b26, 0x385c20, 0x6a911f, 0x51832b, 0x9dae46, 0xacc567]),
      len = range(0.004, 0.0152)
    let T = V(cos(A), 0.041, sin(A)),
      N = V(-sin(A), 0, cos(A))
    surface(
      6,
      5,
      (u, v) =>
        Q.clone()
          .addScaledVector(T, (u - 0.5) * len)
          .addScaledVector(N, (v - 0.5) * 0.00487)
          .add(V(0, 0.00174 * sin(v * PI) + 0.0017 * cos(3.87 * u), 0)),
      marinade,
      C,
    )
    if (j % 2)
      scratchLine(
        7,
        (u) =>
          Q.clone()
            .addScaledVector(T, (u - 0.5) * len)
            .add(V(0, 0.00116 + 0.0017 * cos(3.87 * u), 0)),
        0.00084,
        C,
        steamedSkin,
        4,
      )
  }
  for (let k = 0; k < 137; k++) {
    let a = (tau * k) / 137,
      d = 0.942 + 0.057 * cos(7 * k) + 0.033 * sin(1.5 * k)
    scratchLine(
      9,
      (u) =>
        p(
          a + 0.091 * u + 0.016 * sin(8 * u),
          d + 0.076 * sin(PI * u) + 0.035 * sin(u * 11),
          0.0017 + 0.00184 * cos(13 * u),
        ),
      range(0.00092, 0.0021),
      pick([0xd28321, 0xeeb44f, 0xb45b1d, 0xc86f24, 0xaa451c]),
      crispEgg,
      4,
    )
  }
  if (hero)
    for (let k = 0; k < 92; k++) {
      let a = k * 2.399,
        d = range(0.153, 0.204)
      let q = f(x + d * cos(a), y + 0.011 + 0.0023 * sin(k), z + d * sin(a))
      kernel(q, range(0.0011, 0.00266), 0.00164, 0.00164, 0xe1a948, liquid, k)
    }
}
function sweetSoup(f, x, y, z, R = 0.105) {
  let top = bowl(f, x, y, z, R, 0xf1ebd6)
  let p = top - 0.014
  cap(f, x, p - 0.014, z, x, p, z, R * 0.792, R * 0.876, 0xbf8e48, fatGlaze, 34)
  for (let k = 0; k < 7; k++) {
    let a = (k * tau) / 7,
      R1 = R * 0.534
    kernel(
      f(x + R1 * sin(a), p - 0.003, z + R1 * cos(a)),
      0.022,
      0.014,
      0.018,
      pick([0xece0c9, 0xe8c98d, 0xe8e2cc, 0xb55832]),
      steamedSkin,
      k * 0.617,
    )
  }
  for (let j = 0; j < 9; j++)
    kernel(
      f(x + 0.026 * cos(j * 1.411), p, z + 0.024 * sin(j * 0.736)),
      0.006,
      0.003,
      0.004,
      0xb57032,
      marinade,
      j,
    )
  ceramicSpoon(f, x + 0.055, p - 0.005, z - 0.012, 2.472)
  steam.push([f(x, p, z).toArray(), 0.062, 0.264, 0.364])
}
function sauceDish(f, x, y, z, hot = 0) {
  let h = bowl(f, x, y, z, 0.049, 0xe5d8b9, true, 1)
  cap(f, x, h - 0.008, z, x, h - 0.003, z, 0.034, 0.043, hot ? 0x9d2914 : 0x653317, liquid, 30)
  for (let j = 0; j < (hot ? 28 : 12); j++) {
    let a = j * 2.38,
      d = 0.006 + 0.024 * sqrt((j + 0.23) / (hot ? 28 : 12))
    kernel(
      f(x + cos(a) * d, h - 0.002, z + sin(a) * d),
      0.00347,
      0.001,
      0.0023,
      j % 3 === 0 ? 0xe6b362 : hot ? 0xb82810 : 0xd18e44,
      marinade,
      a,
    )
  }
}
function mixedKueh(f, x, y, z, a) {
  let g = Fwd(f, x, z, a)
  let h = ricePlate(g, 0, y, 0, 0.159)
  redKueh(g, -0.058, h + 0.004, -0.039, 0.19, 1.091, false, true)
  redKueh(g, 0.048, h + 0.009, -0.053, 0.517, 0.907, true, true)
  for (let i = 0; i < 3; i++)
    dumpling(g, (i - 1) * 0.067, h + 0.007, 0.049 + cos(i * 3) * 0.023, 1.24 + 0.317 * i, i % 2, 0.976)
}
function supperDetails(f, x, z, banquet) {
  const y = 0.948
  if (!banquet) {
    mixedKueh(f, -0.094, y, 0.084, -0.631)
    sauceDish(f, 0.156, y, 0.172, 1)
    sweetSoup(f, 0.204, y, -0.036, 0.092)
    for (let j of [0, 0.014])
      bar(f, -0.226, y + 0.007, 0.269 + j, 0.041, y + 0.007, 0.226 + j, 0.0043, 0x702e1e, wood, 7)
    holder(f, -0.216, y, -0.224, 16)
    sauce(f, -0.08, y, -0.272)
    sauce(f, 0.042, y, -0.253, 1)
  } else if (x < 0) {
    crock(f, 0.257, y, -0.251, 0.084, 0xf1e8d9, 5)
    crock(f, 0.254, y, -0.074, 0.079, 0xe9d3b0, 3, 1)
    ceramicSpoon(f, 0.186, y, 0.071, 2.916)
    ceramicSpoon(f, 0.189, y + 0.025, 0.07, 2.88)
    holder(f, 0.107, y, -0.27, 13)
    sauce(f, 0.002, y, -0.32)
    sauce(f, -0.111, y, -0.322, 1)
    sweetSoup(f, -0.265, y, 0.146, 0.102)
    mixedKueh(f, -0.074, y, -0.03, 0.193)
    sauceDish(f, 0.021, y, 0.209)
    for (let j of [0, 0.012])
      bar(f, -0.139, y + 0.006, 0.271 + j, 0.115, y + 0.006, 0.327 + j, 0.0042, 0x603c2b, wood, 7)
    boxNapkins(f, 0.252, y, 0.218, 0.09)
  } else {
    let z = 0.052
    let h = ricePlate(f, -0.008, y, z, 0.188)
    panFried(f, -0.008, h, z, 0.114)
    sauceDish(f, 0.238, y, 0.09, 1)
    sauceDish(f, 0.231, y, 0.228)
    holder(f, -0.287, y, -0.195, 19)
    sauce(f, -0.178, y, -0.246)
    sauce(f, -0.059, y, -0.287, 1)
    sweetSoup(f, -0.291, y, 0.109, 0.111)
    boxNapkins(f, 0.132, y, -0.281, -0.195)
    crock(f, 0.306, y, -0.063, 0.089, 0xe3dbbe, 2, 1)
    for (let k = 0; k < 2; k++)
      for (let j of [0, 0.013]) {
        let a = k ? 0.186 : -0.633,
          b = Fwd(f, k ? -0.046 : 0.308, k ? 0.298 : 0.1, a)
        bar(b, -0.127, y + 0.006, j, 0.123, y + 0.006, j, 0.0041, 0x752318, wood, 6)
      }
    steam.push([f(-0.008, h + 0.014, 0.048).toArray(), 0.069, 0.341, 0.231])
  }
}
function boxNapkins(f, x, y, z, a) {
  let g = Fwd(f, x, z, a)
  pressed(g, 0, y + 0.061, 0, 0.229, 0.121, 0.136, 0.015, 0xbba783, wood, 2)
  bx(g, 0, y + 0.123, 0, 0.139, 0.002, 0.022, 0x4d2f19, wood)
  surface(
    17,
    11,
    (u, v) =>
      g(
        0.12 * (u - 0.5) * (1 + 0.17 * v),
        y + 0.124 + 0.084 * v * (0.62 + 0.144 * sin(4.62 * u) + 0.19 * sin(12 * u)),
        0.018 * v * sin(16 * u + v * 2) + 0.069 * v * v,
      ),
    curtain,
    0xe3deca,
  )
}

export { ceramicSpoon, crock, dumpling, panFried, redKueh, supperDetails }
