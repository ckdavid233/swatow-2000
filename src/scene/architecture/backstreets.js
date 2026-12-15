import {
  Fwd,
  PI,
  bar,
  bankID,
  bx,
  frame,
  geometrySeed,
  grain,
  metal,
  pick,
  range,
  stone,
} from '../core/geometry.js'
import { STORE } from '../../shared/department.js'
import { dressTerraces, terrace, gable } from './roofs.js'
import { wood } from '../../materials/arcade.js'
import { oldLime } from './window-frame.js'

// These are anonymous, distant roof masses, not new navigation destinations.
// The alley rows stay behind the named arcades and do not bridge the five
// open street axes. The terrace over Nansheng stops inside the curved facade.
const colour = [0xa79b82, 0xb9b3a3, 0x978a73, 0xbdad91, 0xbfa388, 0xbdb798, 0xc2bfb3, 0x9e9c8b, 0xc4b28f]
const earth = [0x884e3b, 0x694336, 0x5a5443, 0x405242, 0x413c30]
const panes = [0x59574b, 0x3c403e, 0x39362d, 0x645d4e]
function windows(f, w, h, d, num, storeys, c) {
  for (let j = 0; j < num; j++) {
    const x = w * ((j + 0.5) / num - 0.5)
    const colour = pick(earth)
    for (let k = 0; k < storeys; k++) {
      const y = h - (k + 0.493) * (h / storeys)
      const W = Math.min(1.47, (w / num) * 0.47),
        H = 1.69
      bx(f, x, y, d, W + 0.174, H + 0.187, 0.153, c, grain)
      bx(f, x, y, d + 0.068, W, H, 0.065, pick(panes), metal)
      bx(f, x, y - 0.892, d + 0.097, W + 0.296, 0.087, 0.289, 0xb5ad98, stone)
      bx(f, x, y + 0.106, d + 0.113, W, 0.055, 0.044, colour, wood)
      bx(f, x, y, d + 0.114, 0.064, H, 0.045, colour, wood)
      if (k > 0 || j % 3 === 1) bx(f, x + W * 0.291, y, d + 0.149, W * 0.43, H, 0.051, colour, wood)
    }
  }
}
function house(f, w, d, height, levels) {
  const c = pick(colour),
    center = f(0, 0, 0)
  const near = Math.hypot(center.x, center.z) < 54
  bx(f, 0, height / 2 - 0.08, 0, w, height + 0.16, d, c, oldLime)
  for (let side of [-1, 1]) {
    let g = side === 1 ? f : Fwd(f, 0, 0, PI)
    const end = Fwd(f, 0, 0, side * PI * 0.5)
    // Coursed gable end, vent, metal awning and drainpipe.
    if (d > 4.48 && Math.hypot(center.x, center.z) < 73) {
      for (let i = 0; i < levels; i++) {
        const y = height - ((i + 0.488) * height) / levels
        let x0 = -d * 0.244
        bx(end, x0, y, w / 2, 1.152, 1.556, 0.111, 0x3d4445, metal)
        bx(end, x0, y, w / 2 + 0.07, 0.063, 1.496, 0.048, 0x695642, wood)
        bx(end, x0, y + 0.832, w / 2 + 0.139, 1.451, 0.087, 0.365, 0x7a7160, metal)
        bx(end, d * 0.226, y + 0.27, w / 2, 0.684, 0.593, 0.122, 0x4d4b41, wood)
        bx(end, 0, y - 1.393, w / 2, d, 0.081, 0.16, 0xb7ad97, grain)
      }
      bar(
        end,
        d * 0.383,
        0.041,
        w / 2 + 0.124,
        d * 0.383,
        height + 0.117,
        w / 2 + 0.124,
        0.056,
        0x706c5e,
        metal,
        7,
      )
    }
    if (near || side > 0) windows(g, w, height, d * 0.5, Math.max(2, Math.floor(w / 2.275)), levels, c)
    bx(g, 0, height - 0.163, d / 2, w + 0.156, 0.142, 0.284, 0xa89e85, grain)
  }
  if (range(0, 1) < (levels > 3 ? 0.203 : 0.738)) {
    gable(f, 0, height, 0, w, d, Math.min(1.651, d * 0.178) * range(0.736, 1.159), false, c)
  } else {
    terrace(f, 0, height + 0.007, 0, w, d, false)
    for (let side of [-1, 1]) {
      bx(f, 0, height + 0.314, side * (d / 2 - 0.07), w, 0.659, 0.149, c, oldLime)
      bx(f, side * (w / 2 - 0.07), height + 0.277, 0, 0.142, 0.573, d, c, oldLime)
    }
    bx(f, w * 0.203, height + 1.04, -d * 0.178, w * 0.349, 2.18, d * 0.353, pick(colour), oldLime)
    bx(f, w * 0.203, height + 2.169, -d * 0.178, w * 0.349 + 0.311, 0.121, d * 0.353 + 0.293, 0x776d59, grain)
  }
}
// Split unequal plots without a cumulative drift in the end wall.
function row(x, z, X, Z, d, count, high = false) {
  const width = Math.hypot(X - x, Z - z)
  const block = frame(x, z, Math.atan2(z - Z, X - x))
  const spans = Array.from({ length: count }, () => range(0.83, 1.19))
  const total = spans.reduce((a, v) => a + v)
  let cursor = 0
  let previous = 0
  for (let j = 0; j < count; j++) {
    const pitch = (width * spans[j]) / total
    const side = d * range(0.841, 0.992)
    const front = range(-0.22, 0.22)
    const f = Fwd(block, cursor + pitch * 0.5, front)
    const scale = range(0, 1)
    const levels = high ? (scale > 0.627 ? 5 : 4) : scale > 0.91 ? 4 : scale > 0.539 ? 3 : 2
    let h = levels * range(3.196, 3.737)
    if (j > 0 && range(0, 1) < 0.289) h = previous + range(-0.119, 0.092)
    house(f, pitch - range(0.159, 0.416), side, h, levels)
    previous = h
    cursor += pitch
  }
}
function halls() {
  const f = frame(STORE.x, STORE.z, STORE.yaw)
  const y = 16.467,
    W = 23.727,
    depth = 10.14
  const ctr = -13.348
  bx(f, 0, (8.45 + y) / 2, ctr, W, y - 8.45, depth, 0xcdbd9b, oldLime)
  terrace(f, 0, y + 0.017, ctr, W, depth)
  const other = Fwd(f, 0, ctr, PI)
  for (let side of [-1, 1]) {
    const x = side * (W * 0.5 - 0.11)
    bx(f, x, y + 0.347, ctr, 0.226, 0.743, depth, 0xb8ae99, oldLime)
    bx(f, x, y + 0.721, ctr, 0.299, 0.092, depth + 0.108, 0xc4b7a2, grain)
    const g = Fwd(f, side * W * 0.5, ctr, (side * PI) / 2)
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * 2.99
      for (let h of [10.772, 14.682]) {
        bx(g, u, h, 0, 1.684, 2.05, 0.183, 0x5b5041, wood)
        bx(g, u, h, 0.063, 1.478, 1.853, 0.079, 0x3a4242, metal)
        bx(g, u, h - 1.016, 0.107, 1.878, 0.172, 0.23, 0xd1c2a5, grain)
        for (let a of [-0.296, 0.296]) bx(g, u + a, h, 0.109, 0.052, 1.854, 0.028, 0x655549, wood)
      }
    }
  }
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) * 3.284
    for (let y0 of [10.847, 14.754]) {
      bx(other, x, y0, depth / 2, 1.887, 2.298, 0.227, 0x6d5741, wood)
      bx(other, x, y0, depth / 2 + 0.099, 1.723, 2.125, 0.105, 0x434338, metal)
      bx(other, x, y0, depth / 2 + 0.154, 0.082, 2.132, 0.055, 0x695743, wood)
      bx(other, x, y0 + 0.497, depth / 2 + 0.158, 1.723, 0.071, 0.051, 0x715840, wood)
    }
  }
  const rear = ctr - depth * 0.5
  bx(f, 0, y + 0.314, rear, W, 0.716, 0.219, 0xbeb69a, grain)
  bx(f, 0, y + 0.695, rear, W + 0.151, 0.104, 0.273, 0xd8cbb3, grain)
  // Roof of the goods lift and the lightwell are behind the clock tower.
  bx(f, -2.73, y + 1.648, -15.734, 3.719, 3.312, 4.136, 0xc8baa2, oldLime)
  bx(f, -2.73, y + 3.298, -15.734, 4.021, 0.179, 4.499, 0xb4a387, grain)
  for (let i = 0; i < 6; i++)
    bx(f, -2.73, y + 2.037 + 0.086 * i, -17.827, 1.625, 0.046, 0.12, 0x403b35, metal)
  for (let i = 0; i < 2; i++) {
    const x = 2.14 + i * 3.683
    bx(f, x, y + 0.238, -15.218, 2.844, 0.497, 3.727, 0xae9d80, grain)
    bx(f, x, y + 0.472, -15.218, 2.616, 0.136, 3.551, 0x5b7372, metal)
    for (let j = -2; j < 3; j++)
      bx(f, x + j * 0.606, y + 0.541, -15.218, 0.054, 0.078, 3.623, 0x544b41, metal)
    for (let j = -1; j < 2; j++)
      bx(f, x, y + 0.544, -15.218 + j * 1.521, 2.688, 0.079, 0.052, 0x645843, metal)
  }
}
export function blocksBehindArcades() {
  const prev = geometrySeed.seed
  geometrySeed.seed = 1071200
  bankID(104, 'roofline')
  dressTerraces()
  halls()
  bankID(103, 'backstreets')
  // Guoping north. Alleys separate the three rows from the arcades.
  for (const [index, z] of [-36.7, -48.4, -60.8, -73.9, -88.4].entries())
    row(-87, z, -21.92, z + range(-0.75, 0.1), 10.78, 10, index === 4)
  for (const [index, z] of [-41.39, -53.15, -64.26, -76.77, -90.2].entries())
    row(13.91, z, 85.7, z - 0.147, 10.19, 11, index === 4)
  // Two narrowing wedges east of the pavilion.
  row(39.1, 2.437, 58.19, 2.661, 4.249, 4)
  row(58.77, 5.313, 84.8, 5.766, 9.632, 5)
  row(59.17, 12.217, 83.94, 20.113, 3.86, 4)
  row(8.75, 35.88, 28.93, 48.375, 7.25, 4)
  row(5.32, 43.842, 42.147, 66.891, 9.306, 7)
  row(2.45, 54.635, 33.2, 74.886, 9.822, 5)
  row(-1.838, 65.52, 20.539, 80.091, 10.594, 4)
  row(30.163, 50.081, 64.13, 73.804, 8.78, 6)
  // West of the store. The lane from the store's corner remains open.
  row(-86.2, 11.733, -38.52, 11.109, 9.017, 8)
  row(-86.1, 22.291, -58.033, 21.337, 8.932, 4)
  row(-83.392, 34.95, -44.84, 19.355, 7.831, 7)
  row(-40.821, 25.891, -82.523, 43.571, 8.33, 7)
  row(-40.412, 35.993, -85.3, 55.117, 9.154, 8)
  row(-38.797, 46.854, -78.981, 65.598, 9.283, 7)
  row(-27.261, 51.751, -69.243, 74.392, 8.064, 7)
  geometrySeed.seed = prev
}
