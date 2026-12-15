import { Fwd, bar, bx, cap, cos, ell, face, pick, range, sin, surface, tau } from '../core/geometry.js'
import { textSign } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { lathe, wheelRing } from '../props/utensils.js'
import { wood } from '../../materials/arcade.js'
import { bakelite, foil, cardboard, hansom, satin, inset } from '../../materials/department.js'
import { glassPart, ticket } from './display.js'
import { oldEnamel, porcelain } from '../../materials/tableware.js'

const jade = 0x21524b,
  cobalt = 0x274969,
  aged = 0xdcd5b7,
  red = 0xb93526,
  brown = 0x5d3824
const flaskColors = [0x94251c, 0x3f7561, 0xb3875f, 0xc5a589, 0x346981, 0xb63227, 0x539b99]
const prints = [
  ['麦乳精', '#b53822', '#f4c481'],
  ['香　皂', '#b2a882', '#235747'],
  ['桃酥饼', '#1c5147', '#dec59c'],
  ['毛 巾 被', '#7f3035', '#f2c871'],
  ['洗衣粉', '#dfcca1', '#833024'],
  ['红　茶', '#922d29', '#f7deaa'],
  ['暖水瓶', '#27657b', '#f3deb3'],
  ['什锦糖', '#df9842', '#84331f'],
  ['收音机', '#c19865', '#5b3824'],
  ['胶　卷', '#d79d2d', '#40311b'],
  ['铅笔盒', '#257283', '#f7dda8'],
  ['铁皮玩具', '#953925', '#f8d377'],
]
export function packageBox(f, x, y, z, w, h, d, key, a = 0, detail = true) {
  const g = Fwd(f, x, z, a),
    [title, bg, ink] = prints[key % prints.length]
  const color = parseInt(bg.slice(1), 16)
  bx(g, 0, y + h / 2, 0, w, h, d, color, cardboard)
  bx(g, 0, y + h * 0.937, 0, w + 0.002, h * 0.107, d + 0.003, 0xb58951, cardboard)
  if (!detail) return
  bx(g, 0, y + h * 0.475, d * 0.5, w * 0.886, h * 0.682, 0.0018, 0xd2b47d, cardboard)
  face(
    g,
    0,
    y + h * 0.47,
    d * 0.5 + 0.0012,
    w * 0.843,
    h * 0.625,
    textSign(title, bg, ink, 'Swatow Kai', 'small'),
  )
  for (let k of [-1, 1])
    bx(g, k * w * 0.495, y + h * 0.719, 0.001, 0.004, 0.086 * h, d + 0.005, 0xddc796, cardboard)
}
function petal(f, x, y, z, w, h, tint, angle) {
  const g = Fwd(f, x, z, angle)
  for (let k = 0; k < 6; k++) {
    let a = (k * tau) / 6
    ell(g(w * sin(a), y, 0.877 * w * cos(a)), w * 0.641, h, w * 0.98, tint, porcelain, g.a + a)
  }
  ell(g(0, y + h, 0), w * 0.647, h * 0.981, w * 0.633, 0xd6a153, porcelain, g.a)
}
export function thermos(f, x, y, z, col, az = 0, hero = false) {
  const g = Fwd(f, x, z, az),
    color = flaskColors[col % flaskColors.length]
  const cream = col % 2 ? 0xdab578 : 0xe2c78e,
    body = hero ? 26 : 14
  lathe(
    g,
    0,
    y,
    0,
    [
      [0, 0],
      [0.068, 0],
      [0.077, 0.009],
      [0.079, 0.027],
      [0.078, 0.324],
      [0.074, 0.345],
      [0.061, 0.361],
      [0.045, 0.368],
      [0.039, 0.378],
    ],
    color,
    oldEnamel,
    body,
  )
  for (const [h, u, v, r, c] of [
    [0.006, 0.081, 0.081, 0.021, 0x4b392b],
    [0.029, 0.081, 0.081, 0.006, cream],
    [0.307, 0.079, 0.079, 0.013, cream],
    [0.331, 0.08, 0.074, 0.009, 0xbca673],
    [0.366, 0.051, 0.052, 0.016, cream],
    [0.382, 0.052, 0.05, 0.048, brown],
    [0.429, 0.05, 0.045, 0.01, 0x852d21],
  ]) {
    cap(g, 0, y + h, 0, 0, y + h + r, 0, u, v, c, h === 0.382 ? bakelite : h > 0.3 ? hansom : oldEnamel, body)
  }
  for (let s of [-1, 1]) {
    bar(g, 0.059 * s, y + 0.316, 0, 0.092 * s, y + 0.316, 0, 0.012, cream, hansom, 10)
    ell(g(s * 0.096, y + 0.316, 0), 0.007, 0.007, 0.007, 0x9e6432, hansom)
  }
  const hod = [
    [0.092, 0.316, 0],
    [0.096, 0.354, 0.051],
    [0.089, 0.372, 0.112],
    [0.07, 0.382, 0.14],
    [0, 0.389, 0.152],
    [-0.07, 0.382, 0.14],
    [-0.089, 0.372, 0.112],
    [-0.097, 0.354, 0.051],
    [-0.092, 0.316, 0],
  ]
  splineTube(
    hod.map(([xx, h, d]) => g(xx, y + h, d)),
    0.0051,
    0xb49c68,
    hansom,
    hero ? 26 : 12,
    5,
  )
  bar(g, -0.051, y + 0.386, 0.149, 0.051, y + 0.386, 0.149, 0.012, 0x562d1e, bakelite, 9)
  const grip = [
    [0.064, 0.274, 0],
    [0.118, 0.279, 0],
    [0.133, 0.242, 0],
    [0.121, 0.149, 0],
    [0.077, 0.127, 0],
  ]
  splineTube(
    grip.map(([u, t, v]) => g(u, y + t, v)),
    0.011,
    cream,
    bakelite,
    15,
    6,
  )
  if (hero) {
    for (let a of [0.052, 0.058, 0.265, 0.271])
      wheelRing(g, 0, y + a, 0, 0.0787, 0.0019, cream, hansom, 23, 4)
    for (let j = 0; j < 3; j++) {
      const t = (j - 1) * 0.333,
        q = Fwd(g, 0, 0, t)
      let base = y + 0.144 + 0.037 * j
      for (let k = 0; k < 5; k++) {
        let a = (tau * k) / 5
        ell(q(0.011 * sin(a), base + 0.011 * cos(a), 0.078), 0.009, 0.01, 0.0018, cream, oldEnamel, q.a)
      }
      ell(q(0, base, 0.08), 0.005, 0.005, 0.002, red, oldEnamel, q.a)
    }
    const label = textSign('保 温 瓶', '#e3cc9b', '#96422c', 'Swatow Kai', 'small')
    surface(
      11,
      1,
      (u, v) => g(0.079 * sin((u - 0.5) * 1.23), y + 0.074 + 0.037 * v, 0.079 * cos((u - 0.5) * 1.23)),
      label,
    )
  }
}
export function enamelCup(f, x, y, z, i, angle = 0, hero = false) {
  const g = Fwd(f, x, z, angle),
    rim = [jade, cobalt, red, 0x234c54][i % 4]
  lathe(
    g,
    0,
    y,
    0,
    [
      [0, 0],
      [0.043, 0],
      [0.05, 0.009],
      [0.052, 0.102],
      [0.05, 0.107],
      [0.047, 0.105],
      [0.045, 0.012],
      [0, 0.012],
    ],
    aged,
    porcelain,
    hero ? 24 : 13,
  )
  wheelRing(g, 0, y + 0.105, 0, 0.05, 0.0031, rim, oldEnamel, hero ? 27 : 14, 4)
  let arc = [
    [0.047, 0.092],
    [0.081, 0.096],
    [0.088, 0.081],
    [0.082, 0.045],
    [0.046, 0.028],
  ]
  splineTube(
    arc.map(([u, t]) => g(u, y + t, 0)),
    0.0051,
    rim,
    oldEnamel,
    11,
    4,
  )
  if (hero) {
    const sign = textSign(i % 2 ? '光荣' : '先进', '#e4dfcb', '#a22c19', 'Swatow Song', 'plain')
    surface(
      7,
      1,
      (u, v) => g(0.051 * sin(1.48 * (u - 0.5)), y + 0.036 + 0.038 * v, 0.052 * cos(1.48 * (u - 0.5))),
      sign,
    )
  }
}
export function basin(f, x, y, z, q, hero = false) {
  let rim = [0x973320, 0x235468, jade, 0x882827][q % 4]
  lathe(
    f,
    x,
    y,
    z,
    [
      [0, 0],
      [0.118, 0],
      [0.124, 0.009],
      [0.145, 0.033],
      [0.17, 0.092],
      [0.187, 0.113],
      [0.198, 0.117],
      [0.195, 0.122],
      [0.183, 0.121],
      [0.168, 0.099],
      [0.141, 0.037],
      [0.119, 0.008],
      [0, 0.008],
    ],
    0xe7ddbe,
    oldEnamel,
    hero ? 32 : 18,
  )
  wheelRing(f, x, y + 0.119, z, 0.196, 0.004, rim, oldEnamel, hero ? 36 : 22, 4)
  if (hero) {
    wheelRing(f, x, y + 0.009, z, 0.097, 0.002, 0x356371, oldEnamel, 21, 4)
    bar(f, x - 0.051, y + 0.009, z - 0.025, x + 0.055, y + 0.01, z + 0.044, 0.0023, 0x3e6045, oldEnamel, 5)
    for (let [dx, dz, size] of [
      [0.031, 0.017, 0.016],
      [-0.037, -0.026, 0.012],
      [0.003, -0.012, 0.01],
    ])
      petal(f, x + dx, y + 0.011, z + dz, size, 0.0019, rim, 0.3)
    for (let j = 0; j < 9; j++) {
      let a = (tau * j) / 9
      ell(f(x + 0.188 * sin(a), y + 0.12, z + 0.188 * cos(a)), 0.003, 0.0025, 0.008, red, oldEnamel, f.a + a)
    }
  }
}
export function kettle(f, x, y, z, angle, tint = 0x549585) {
  const g = Fwd(f, x, z, angle)
  lathe(
    g,
    0,
    y,
    0,
    [
      [0.006, 0],
      [0.093, 0],
      [0.107, 0.028],
      [0.116, 0.109],
      [0.11, 0.146],
      [0.083, 0.172],
      [0.064, 0.183],
      [0.064, 0.192],
      [0.006, 0.194],
    ],
    tint,
    oldEnamel,
    22,
  )
  wheelRing(g, 0, y + 0.18, 0, 0.072, 0.007, 0x31574d, oldEnamel, 22, 5)
  cap(g, 0, y + 0.186, 0, 0, y + 0.199, 0, 0.069, 0.056, aged, porcelain, 16)
  cap(g, 0, y + 0.196, 0, 0, y + 0.221, 0, 0.016, 0.023, 0x332520, bakelite, 10)
  cap(g, -0.083, y + 0.081, 0, -0.179, y + 0.18, 0, 0.039, 0.021, tint, oldEnamel, 13)
  cap(g, -0.174, y + 0.171, 0, -0.191, y + 0.188, 0, 0.021, 0.024, 0xb3b7af, satin, 13)
  const top = [
    [-0.096, 0.132],
    [-0.112, 0.234],
    [-0.094, 0.296],
    [-0.066, 0.316],
    [0.059, 0.319],
    [0.097, 0.31],
    [0.116, 0.261],
    [0.095, 0.136],
  ]
  splineTube(
    top.map(([u, h]) => g(u, y + h, 0)),
    0.007,
    0xb89b66,
    hansom,
    21,
    6,
  )
  bar(g, -0.067, y + 0.315, 0, 0.058, y + 0.319, 0, 0.015, 0x332520, bakelite, 10)
}
const wrappers = [0x85221c, 0xc0803d, 0x983828, 0xdfb564, 0x903125, 0x294d46, 0xe7d3b6]
export function bonbon(g, x, y, z, tint, az, high = false) {
  const f = Fwd(g, x, z, az)
  if (!high) {
    bx(f, 0, y, 0, 0.026, 0.014, 0.017, tint, foil)
    return
  }
  cap(f, -0.016, y + 0.001, 0, 0.016, y - 0.002, 0, 0.009, 0.01, tint, foil, 8)
  for (let s of [-1, 1]) {
    cap(f, s * 0.016, y - 0.001 * s, 0, s * 0.02, y, 0, 0.009, 0.003, 0xe7cb90, foil, 6)
    cap(f, s * 0.02, y, 0, s * 0.027, y + 0.002 * s, 0, 0.002, 0.01, tint, foil, 5)
  }
}
export function sweetsJar(f, x, y, z, index, hero = false) {
  const g = Fwd(f, x, z, range(-0.05, 0.05))
  let R = hero ? 0.137 : 0.1,
    H = hero ? 0.304 : 0.246
  const lid = [red, 0xb19257, 0x316259, 0xac603b][index % 4]
  // Solid tints deep in the jar, individually twisted sweet wrappers around its skin.
  cap(g, 0, y + 0.01, 0, 0, y + H * 0.741, 0, R * 0.87, R * 0.862, wrappers[index % 6], foil, 19)
  const row = hero ? 9 : 6,
    col = hero ? 21 : 15,
    slip = range(0.02, 0.22)
  for (let j = 0; j < row; j++) {
    for (let k = 0; k < col; k++) {
      const a = ((k + j * 0.463) * tau) / col + slip + range(-0.034, 0.034)
      const tint = pick(wrappers),
        r = R * range(0.828, 0.914)
      const u = r * sin(a),
        h = H * (0.093 + (0.712 * j) / row),
        v = r * cos(a)
      bonbon(
        g,
        u,
        y + h + range(-0.006, 0.008),
        v,
        tint,
        a + range(-0.258, 0.257),
        hero && cos(a) > 0.087 && j > 2 && j % 2 === 0,
      )
    }
  }
  for (let k = 0; k < (hero ? 37 : 19); k++) {
    let a = tau * k * 0.618,
      r = R * 0.759 * Math.sqrt(k / (hero ? 37 : 19))
    bonbon(
      g,
      r * sin(a),
      y + H * 0.75 + 0.027 * (1 - r / R) + range(-0.006, 0.006),
      r * cos(a),
      pick(wrappers),
      a,
      hero && k % 2 === 0,
    )
  }
  glassPart(() => {
    lathe(
      g,
      0,
      y,
      0,
      [
        [R * 0.8, 0],
        [R, 0.019],
        [R, H * 0.82],
        [R * 0.963, H * 0.904],
        [R * 0.887, H * 0.93],
        [R * 0.886, H],
      ],
      0xcbdbbe,
      porcelain,
      24,
    )
  })
  for (let t of [0, 0.015]) wheelRing(g, 0, y + t + 0.004, 0, R * 0.986, 0.004, 0x8c9890, inset, 20, 4)
  cap(g, 0, y + H - 0.016, 0, 0, y + H + 0.016, 0, R * 0.948, R * 0.946, lid, oldEnamel, 23)
  cap(g, 0, y + H + 0.016, 0, 0, y + H + 0.023, 0, R * 0.82, R * 0.79, lid, oldEnamel, 23)
  cap(g, 0, y + H + 0.022, 0, 0, y + H + 0.041, 0, 0.023, 0.027, 0x65422b, bakelite, 14)
  if (hero)
    ticket(g, 0, y + 0.134, R + 0.003, ['什锦糖', '花生酥', '奶  糖', '芝麻糖'][index % 4], 0.11, 0.057)
}
