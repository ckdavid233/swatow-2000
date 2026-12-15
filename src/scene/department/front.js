import { Fwd, bar, bx, cos, sin, PI, surface, bankID, source, face, contact, rod } from '../core/geometry.js'
import { wood, pier } from '../../materials/arcade.js'
import { whiteTile, textSign, roadRail } from '../core/signs.js'
import { aggregate, hansom, prism } from '../../materials/department.js'
import { STORE } from '../../shared/department.js'
import { oldLime } from '../architecture/window-frame.js'

// Joinery at the seven facets of the building. All doors look into one sales floor.
const glass = [0x438b85, 0x7c9a87, 0x286f78, 0x608c99, 0xb89658, 0x649598]
const teak = 0x654031,
  edge = 0x79503c
function fanlight(f, w, index) {
  const r = w / 2 - 0.123,
    y = 2.793
  const radial = (k, d, h = 0.09) => f(d * r * cos(k * PI), y + 0.674 * d * sin(k * PI), h)
  for (let j = 0; j < 14; j++) {
    const tint = glass[(j + index) % glass.length]
    surface(3, 3, (s, t) => radial((j + s) / 14, 0.19 + 0.788 * t, 0.01), prism, tint)
    rod(radial(j / 14, 0.192, 0.057), radial(j / 14, 0.998, 0.057), 0.022, edge, wood, 1, 8)
  }
  for (let [d, size, color] of [
    [1, 0.068, edge],
    [0.96, 0.019, 0xc29866],
    [0.182, 0.029, teak],
  ]) {
    for (let i = 0; i < 26; i++) rod(radial(i / 26, d), radial((i + 1) / 26, d), size, color, wood, 1, 8)
  }
  for (let s of [-1, 1]) {
    surface(
      20,
      1,
      (a, b) => {
        let dy = 0.685 * sin((a * PI) / 2)
        return f(s * r * cos((a * PI) / 2), y + dy + (0.966 - dy) * b, -0.003)
      },
      oldLime,
      0xccbda1,
    )
  }
  bx(f, 0, y, 0.035, w - 0.13, 0.11, 0.17, teak, wood)
  bx(f, 0, y + 0.017, 0.131, w - 0.12, 0.024, 0.024, 0xa98352, hansom)
}
function doorLeaf(F, w, mirror) {
  for (let x of [-w / 2, w / 2]) bx(F, x, 1.467, 0, 0.071, 2.508, 0.092, teak, wood)
  for (let [y, h] of [
    [0.315, 0.183],
    [1.062, 0.103],
    [2.636, 0.143],
  ])
    bx(F, 0, y, 0, w, h, 0.088, 0x68432f, wood)
  bx(F, 0, 0.697, 0, w - 0.071, 0.628, 0.048, 0x744c39, wood)
  for (let s of [-1, 1]) {
    bx(F, 0, 0.704, 0.042 * s, w - 0.183, 0.502, 0.031, 0x593628, wood, true)
    bx(F, 0, 0.704, 0.063 * s, w - 0.227, 0.456, 0.019, 0x78503a, wood)
    let x = mirror * (w / 2 - 0.112)
    for (let y of [1.235, 1.59]) bar(F, x, y, 0.041 * s, x, y, 0.133 * s, 0.017, 0xb78b4a, hansom)
    bar(F, x, 1.235, 0.141 * s, x, 1.59, 0.141 * s, 0.018, 0xaf8a56, hansom, 12)
  }
  for (let k = 0; k < 3; k++) bx(F, 0, 2.46 - k * 0.127, 0, w - 0.076, 0.017, 0.056, teak, wood)
}
function doorway(F, w, j) {
  const f = Fwd(F, 0, -STORE.entry),
    W = w - 1.01,
    gap = W - 0.264
  for (let s of [-1, 1]) {
    bx(f, s * (W * 0.5 + 0.089), 1.958, -0.093, 0.282, 3.731, 0.554, 0xd3c09f, pier)
    bx(f, s * (W * 0.5 - 0.04), 1.532, 0.012, 0.137, 2.596, 0.198, teak, wood)
    bx(f, s * (W * 0.5 + 0.086), 0.638, 0.012, 0.332, 0.874, 0.597, 0x827560, aggregate)
    bx(f, s * (W * 0.5 + 0.086), 1.077, 0.012, 0.343, 0.082, 0.619, 0xd3c4a7, whiteTile)
  }
  fanlight(f, W, j)
  bx(f, 0, 0.178, 0, W, 0.071, 0.321, 0xaf9e86, aggregate)
  for (let z of [-0.116, -0.053, 0.059, 0.121]) bx(f, 0, 0.216, z, W - 0.025, 0.007, 0.009, 0x918568, hansom)
  if ([1, 3, 5].includes(j)) {
    for (let s of [-1, 1]) {
      const side = Fwd(f, s * gap * 0.5, 0, s * (1.35 + (s > 0 ? 0.08 : 0) - (j === 5 ? 0.19 : 0)))
      doorLeaf(Fwd(side, -s * gap * 0.123, 0), gap * 0.245, -s)
      const inner = Fwd(side, -s * gap * 0.246, 0, -s * 0.074)
      doorLeaf(Fwd(inner, -s * gap * 0.123, 0.128), gap * 0.245, s)
    }
    let motif = j === 5 ? '欢迎光临' : j === 3 ? '百 货 大 楼' : '营业时间  9:00—21:00'
    const sign = textSign(motif, '#173e38', '#f0d992', 'Swatow Song', 'small')
    for (let x of [-0.539, 0.539]) bar(f, x, 2.762, 0.26, x, 3.67, 0.26, 0.006, 0x3f3c31, roadRail, 5)
    bx(f, 0, 2.928, 0.26, 1.641, 0.31, 0.068, 0x87592d, wood)
    face(f, 0, 2.928, 0.296, 1.568, 0.269, sign)
    contact(f(0, 0.225, 0.084), w * 0.882, 0.653)
    source(f(0, 3.19, -0.901), 0xffe5b3, 1.465, 4.88, 'window')
  } else {
    bx(f, 0, 0.696, 0, gap, 0.992, 0.096, 0x583122, wood)
    for (let n = 0; n < 4; n++) {
      let x = gap * ((n + 0.5) / 4 - 0.5)
      for (let s of [-1, 1]) bx(f, x, 0.691, 0.063 * s, gap * 0.211, 0.763, 0.064, 0x704737, wood, true)
      bx(f, x, 1.957, 0, 0.035, 1.715, 0.066, teak, wood)
    }
    for (let n = 0; n <= 4; n++) bx(f, gap * (n / 4 - 0.5), 2.007, 0.011, 0.062, 1.612, 0.113, teak, wood)
    for (let y of [1.199, 1.317, 1.602, 1.953, 2.311, 2.57]) bx(f, 0, y, 0, gap, 0.034, 0.078, teak, wood)
    bx(f, 0, 1.171, 0.018, gap + 0.143, 0.086, 0.278, 0x85664e, wood)
  }
}
function upstairs(f, w, j) {
  const height = 3.979,
    y = 4.538,
    h = 2.608,
    base = y + 0.696
  const width = j === 5 ? 2.326 : 2.688
  for (let sign of [-1, 1]) {
    bx(
      f,
      (w + width) * 0.25 * sign,
      y + height / 2,
      -0.228,
      (w - width) * 0.5 + 0.023,
      height,
      0.37,
      0xd8c6ab,
      oldLime,
    )
    bx(f, (width * 0.5 + 0.027) * sign, base + h * 0.5, -0.078, 0.139, h + 0.18, 0.398, 0xdbceb6, oldLime)
  }
  for (let [k, H] of [
    [y + 0.341, 0.702],
    [base + h + 0.354, 0.762],
  ])
    bx(f, 0, k, -0.214, width + 0.131, H, 0.379, 0xd8c5a6, oldLime)
  bx(f, 0, base, -0.136, width + 0.383, 0.113, 0.688, 0xd7c6a7, aggregate)
  if (j === 5) return
  const slat = width / 4
  for (let i = 0; i <= 4; i++) bx(f, (i - 2) * slat, base + h / 2, -0.172, 0.057, h, 0.108, teak, wood)
  for (let k of [0.038, 1.711, 2.19, h - 0.031]) bx(f, 0, base + k, -0.162, width, 0.066, 0.119, teak, wood)
  for (let i = 0; i < 4; i++) {
    let x = (i - 1.5) * slat
    for (let m = 0; m < 2; m++) {
      bx(
        f,
        x,
        base + 1.956 + m * 0.421,
        -0.165,
        slat - 0.05,
        0.384,
        0.024,
        glass[(3 * i + 2 * m + j) % glass.length],
        prism,
      )
      bx(f, x, base + 1.956 + m * 0.421, -0.162, 0.028, 0.41, 0.062, edge, wood)
    }
    let open = (i === 1 || i === 2) && (j === 3 || j === 4 || j === 2)
    const a = open ? (i === 2 ? -0.911 : 0.826) : 0
    const g = Fwd(f, x + (i === 2 ? 1 : -1) * slat * 0.5, -0.123, a)
    const sash = Fwd(g, (i === 2 ? -1 : 1) * slat * 0.5, 0)
    for (let s of [-1, 1]) bx(sash, s * (slat * 0.5 - 0.031), base + 0.884, 0, 0.039, 1.66, 0.053, teak, wood)
    for (let t = 0; t < 5; t++)
      bx(sash, 0, base + 0.085 + t * 0.389, 0, slat - 0.054, 0.037, 0.064, edge, wood)
    if (!open && j % 2 === 0) bx(sash, 0, base + 0.18, 0, slat - 0.082, 0.269, 0.023, 0x57807d, prism)
  }
}
export function dressBay(f, w, j) {
  bankID(105, 'shopfronts')
  doorway(f, w, j)
  bankID(103, 'department')
  upstairs(f, w, j)
}
