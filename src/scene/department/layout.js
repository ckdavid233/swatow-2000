import { frame, bankID, bar, bx, rod, surface, cap, Fwd, stone, contact } from '../core/geometry.js'
import { whiteTile, roadRail } from '../core/signs.js'
import { wood } from '../../materials/arcade.js'
import { STORE, STAIR, LIFT, facadeLimit } from '../../shared/department.js'
import { plasterwork } from './ornament.js'
import { floral, aggregate, hansom } from '../../materials/department.js'
import { oldLime } from '../architecture/window-frame.js'

export const hall = frame(STORE.x, STORE.z, STORE.yaw)
const S = STORE,
  W = S.halfWidth,
  D = S.rear
const { level1: y0, level2: y1 } = STORE
const limestone = 0xd2c8ad
export const gallery = { left: -5.25, right: 1.73, front: -6.74, back: -9.638 }
function slab(x0, x1, z0, z1, y, top, upper = true) {
  let w = x1 - x0
  if (w < 0.001 || z1 - z0 < 0.001) return
  let depth = z1 - z0
  const end = (x) => (top ? facadeLimit(x, upper ? 0.097 : 3.91) : z1)
  const tint = upper ? 0xd5d7ca : 0xf9f0d8
  const plane = (height, surfaceMat, color, light) => {
    let X = Math.ceil(w / (light ? 0.27 : 0.74)),
      Z = Math.ceil(depth / (light ? 0.27 : 0.79))
    surface(
      X,
      Z,
      (u, v) => {
        let x = x0 + u * w
        return hall(x, height, z0 + (end(x) - z0) * (1 - v))
      },
      surfaceMat,
      color,
      true,
      (u, v, p) => {
        const [x, z] = hall.local(p.x, p.z)
        return [x / 1.44, -z / 1.44]
      },
    )
  }
  plane(y, floral, tint, true)
  if (upper) plane(y - 0.215, oldLime, 0xd9ceb9, false)
}
function floors() {
  bankID(103, 'department')
  slab(-W, W, D, -3.98, y0, true, false)
  const stairs = {
    left: STAIR.x - STAIR.half,
    right: STAIR.x + STAIR.half,
    front: STAIR.foot,
    back: STAIR.back,
  }
  const lift = {
    left: LIFT.x - LIFT.half - 0.15,
    right: LIFT.x + LIFT.half + 0.15,
    front: LIFT.front,
    back: LIFT.back - 0.12,
  }
  const holes = [gallery, stairs, lift]
  const intervals = [...new Set([-W, W, ...holes.flatMap((k) => [k.left, k.right])])].sort((a, b) => a - b)
  for (let i = 0; i < intervals.length - 1; i++) {
    const x0 = intervals[i],
      x1 = intervals[i + 1]
    let z = D
    const boxes = holes
      .filter((k) => x1 > k.left + 0.001 && x0 < k.right - 0.001)
      .sort((a, b) => a.back - b.back)
    for (const b of boxes) {
      slab(x0, x1, z, b.back, y1, false)
      z = b.front
    }
    slab(x0, x1, z, -0.12, y1, true)
  }
  for (const b of holes) {
    const w = b.right - b.left,
      d = b.front - b.back
    for (let z of [b.front, b.back])
      bx(hall, b.left + w / 2, y1 - 0.109, z, w, 0.222, 0.075, limestone, aggregate)
    for (let x of [b.left, b.right])
      bx(hall, x, y1 - 0.109, b.back + d / 2, 0.086, 0.222, d, limestone, aggregate)
  }
  bx(hall, 0, 8.664, (D - 4.24) * 0.5, W * 2 + 0.258, 0.42, -D - 4.24, 0xd7cbad, oldLime)
}
function panelWall(f, w) {
  bx(f, 0, 4.304, -0.136, w, 8.478, 0.35, 0xc3b495, oldLime)
  for (let base of [y0, y1]) {
    bx(f, 0, base + 0.626, 0.041, w, 1.254, 0.061, 0x6b9285, whiteTile)
    bx(f, 0, base + 1.296, 0.072, w, 0.086, 0.076, 0x655037, wood)
    bx(f, 0, base + 0.101, 0.071, w, 0.18, 0.084, 0x645c52, aggregate)
    for (let j = 0; j < 4; j++) bx(f, 0, base + 0.264 + 0.272 * j, 0.077, w, 0.008, 0.014, 0x5b6963, stone)
    for (let x = -w / 2; x < w / 2; x += 0.414)
      bx(f, x, base + 0.729, 0.077, 0.009, 1.026, 0.013, 0x596d63, stone)
  }
}
function post(x, z, level) {
  const f = Fwd(hall, x, z),
    H = level === y0 ? 4.144 : 3.904
  let a = level
  bx(f, 0, a + H / 2, 0, 0.442, H, 0.441, 0xe1d6c2, oldLime)
  bx(f, 0, a + 0.676, 0, 0.468, 1.353, 0.469, 0x8f9380, aggregate)
  for (let [y, w, h, tint, m] of [
    [0.092, 0.557, 0.182, 0x6c604c, aggregate],
    [1.366, 0.505, 0.083, 0xbda775, aggregate],
    [1.437, 0.494, 0.061, 0x978458, hansom],
    [H - 0.427, 0.51, 0.079, 0xcdc4ab, oldLime],
    [H - 0.319, 0.644, 0.175, 0xcdc1a4, oldLime],
    [H - 0.187, 0.761, 0.134, 0xc5b696, oldLime],
    [H - 0.071, 0.831, 0.128, 0xdcd0b1, oldLime],
  ])
    bx(f, 0, a + y, 0, w, h, w, tint, m)
  for (let k = 0; k < 4; k++) {
    const side = Fwd(f, 0, 0, (k * Math.PI) / 2)
    for (let q = -3; q <= 3; q++) {
      cap(
        side,
        0.078 * q,
        a + H - 0.381,
        0.299,
        0.091 * q,
        a + H - 0.247,
        0.352,
        0.029,
        0.041,
        0xdfd4bc,
        oldLime,
        7,
      )
    }
    for (let x of [-0.168, 0.168])
      bx(side, x, a + (H + 0.994) / 2, 0.219, 0.027, H - 1.98, 0.026, 0xb5a98e, oldLime)
  }
  contact(f(0, a + 0.008, 0), 1.473, 1.473)
}
function beam(x, z, w, a, y) {
  const f = Fwd(hall, x, z, a)
  plasterwork(f, w, y)
  bx(f, 0, y - 0.127, 0, w, 0.264, 0.254, 0xd4c8ae, oldLime)
  for (let [h, d] of [
    [0.243, 0.317],
    [0.277, 0.369],
  ])
    bx(f, 0, y - h, 0, w, 0.037, d, 0xc4b799, oldLime)
  for (let t of [-1, 1])
    for (let j = 0; j < 9; j++) {
      let s = (j + 0.5) / 9
      let d = 0.347 * (1 - s) ** 2
      bx(
        f,
        t * (w * 0.5 - 0.26 - s * 0.53),
        y - 0.237 - d * 0.5,
        0,
        0.062,
        d + 0.059,
        0.311,
        limestone,
        oldLime,
      )
    }
}
function edgeRail(x, z, w, a) {
  const f = Fwd(hall, x, z, a),
    h = y1
  bx(f, 0, h + 0.061, 0, w, 0.125, 0.167, 0x927f67, aggregate)
  for (let n = 0; n <= Math.ceil(w / 0.714); n++) {
    let X = w * (n / Math.ceil(w / 0.714) - 0.5)
    bx(f, X, h + 0.558, 0, 0.058, 0.982, 0.061, 0x624c39, wood)
    cap(f, X, h + 0.122, 0, X, h + 0.231, 0, 0.057, 0.045, 0x9e784f, hansom)
  }
  for (let n = 0; n < Math.ceil(w / 0.206); n++) {
    let X = w * ((n + 0.5) / Math.ceil(w / 0.206) - 0.5)
    bar(f, X, h + 0.133, 0, X, h + 1.014, 0, 0.0113, 0x403d35, roadRail)
    const pts = [
      [0, 0.273],
      [0.075, 0.482],
      [0, 0.674],
      [-0.075, 0.482],
      [0, 0.273],
    ]
    for (let j = 1; j < pts.length; j++)
      rod(
        f(X + pts[j - 1][0], h + pts[j - 1][1], 0.016),
        f(X + pts[j][0], h + pts[j][1], 0.016),
        0.0077,
        0xad8f55,
        hansom,
        1,
        5,
      )
  }
  bx(f, 0, h + 0.86, 0, w, 0.046, 0.044, 0x634637, wood)
  bx(f, 0, h + 1.038, 0, w + 0.079, 0.083, 0.102, 0x613525, wood, true)
}
function galleryRail() {
  const g = gallery,
    w = g.right - g.left,
    d = g.front - g.back
  for (let z of [g.front, g.back]) edgeRail(g.left + w / 2, z, w, 0)
  for (let x of [g.left, g.right]) edgeRail(x, g.back + d / 2, d, Math.PI / 2)
}
export function hallShell() {
  floors()
  panelWall(Fwd(hall, 0, D), 2 * W + 0.42)
  for (let sign of [-1, 1]) {
    const end = facadeLimit(sign * W)
    panelWall(Fwd(hall, sign * W, (D + end) / 2, (-sign * Math.PI) / 2), end - D + 0.13)
    let a = sign * 3.5 * S.bayAngle
    let b = Fwd(hall, sign * W, end, a)
    bx(b, 0, 6.476, 1.974, 0.183, 4.07, 4.317, 0xd7c5a7, oldLime)
  }
  const columns = [-11.44, -5.735, 2.146, 7.653, 11.749]
  for (let j = 0; j < 2; j++) {
    let height = j ? y1 : y0,
      roof = j ? 8.429 : y1 - 0.223
    for (let z of [-10.04, -15.142]) {
      for (let u of columns) post(u, z, height)
      for (let i = 1; i < columns.length; i++) {
        if (i === 3 && z < -14 && j === 0) continue
        let x = (columns[i] + columns[i - 1]) * 0.5
        beam(x, z, columns[i] - columns[i - 1], 0, roof)
      }
    }
    for (let u of columns) {
      const end = facadeLimit(u, 0.5)
      beam(u, (-15.142 - 10.04) * 0.5, 5.102, Math.PI / 2, roof)
      beam(u, (-10.04 + end) * 0.5, end + 10.04, Math.PI / 2, roof)
    }
  }
  galleryRail()
}
