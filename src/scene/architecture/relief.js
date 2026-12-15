import {
  Fwd,
  PI,
  T,
  V,
  bar,
  bx,
  cap,
  emit,
  floor,
  getMaterial,
  grain,
  metal,
  pic,
  rod,
  sin,
  solid,
} from '../core/geometry.js'
import { districtDistance } from '../../shared/geography.js'
import { livingPane, pottedFern, sheltered, silk, stained } from './verandahs.js'
import { pier } from '../../materials/arcade.js'
import { banister } from './arcades.js'

const glazed = getMaterial('glass-pane', {
  color: 0x465454,
  roughness: 0.145,
  metalness: 0.496,
  envMapIntensity: 0.71,
})
const shutter = getMaterial('teak', {
  map: pic('oak'),
  normalMap: pic('oak_n', 1, false),
  roughness: 0.801,
  normalScale: new T.Vector2(0.26, 0.26),
})
const brassA = getMaterial('oxidised-brass', { roughness: 0.466, metalness: 0.511, map: pic('plaster') })
const oldLime = getMaterial('old-lime', {
  map: pic('peel'),
  normalMap: pic('peel_n', 1, false),
  normalScale: new T.Vector2(0.268, 0.268),
  roughness: 0.879,
})
const trace = (a, b = 0) => {
  let k = sin(48.969 * a + 8.4871 * b + 57.23) * 37201.8292
  return k - Math.floor(k)
}
const tiltSlat = new T.BoxGeometry()
tiltSlat.rotateX(-0.307)
function oldWindow(f, w, h, y, k, idx, j, dept) {
  let dist = districtDistance(f(0, 0, 0).x, f(0, 0, 0).z)
  if (dist > 54) return
  let central = k === 2 && !dept,
    tWin = dept ? 1 : 2,
    front = dept ? 0.007 : 3.025
  let width = w * (dept ? 0.591 : k === 3 ? 0.26 : k === 1 ? 0.261 : 0.235)
  let H = h * (dept ? 0.681 : k === 1 ? 0.565 : central ? 0.432 : 0.493)
  let centerH = y + h * (dept ? 0.525 : central ? 0.433 : k === 1 ? 0.497 : 0.448)
  const muted = dept ? 0xd1c2ac : [0xd2c6b9, 0xc6a279, 0xb79a81, 0xf0d8ad][k]
  for (let t = 0; t < tWin; t++) {
    let x = dept ? 0 : (t ? 1 : -1) * w * (central ? 0.203 : k === 3 ? 0.221 : 0.206)
    let Y = centerH,
      hb = Y - H / 2,
      ht = Y + H / 2,
      X = width * 0.5
    let pane = Fwd(f, x, front),
      val = idx * 3 + t + j * 31
    let col = dept
      ? [0x80634d, 0x584e47, 0x916b52][(idx + j) % 3]
      : [
          [0x496054, 0x44625d],
          [0x81422d, 0x855539],
          [0x44342c, 0x4a3226],
          [0x54604d, 0x426053],
        ][k][(idx + j) % 2]
    let wide = dept ? 0.109 : 0.084
    bx(pane, 0, Y, 0.009, width + 0.096, H + 0.153, 0.047, 0x191812, solid)
    let recess = central ? 0 : 0.085
    for (let l of [-1, 1]) {
      let edge = (X + 0.061) * l
      bx(pane, edge, Y, 0.073, 0.111, H + 0.234, 0.157, muted, oldLime)
      bx(pane, l * (X + 0.116), Y, 0.116, 0.031, H + 0.252, 0.109, 0xe1d7b6, grain)
      bx(pane, l * (X + 0.009), Y, 0.103, 0.056, H + 0.061, 0.181, col, shutter)
      bx(pane, l * (X + 0.093), ht + 0.041, 0.108, 0.208, 0.136, 0.216, 0xd9c8ab, oldLime)
      bx(pane, l * (X + 0.083), ht + 0.131, 0.137, 0.221, 0.054, 0.25, 0xe8dcc5, oldLime)
    }
    let hot = dept
      ? [
          [4, 0],
          [5, 2],
          [7, 1],
          [1, 2],
          [3, 1],
          [7, 0],
          [8, 2],
        ].some((a) => idx === a[0] && j === a[1])
      : trace(val + 9, idx + 2) > 0.787 || (sheltered.has(idx) && j === 0 && t === 1)
    let openable = hot || trace(val, idx) > 0.567
    let n = dept ? 4 : 2,
      sw = width / n,
      splitH = H * 0.806,
      bottom = hb + 0.023
    livingPane(pane, X, H, Y, sw, openable, hot, col, k, val, dept)
    for (let s = 0; s < n; s++) {
      let a = (dept ? s < 2 : s === 0) ? 1 : -1,
        hinge = (s + (a > 0 ? 0 : 1)) * sw - X
      let fold = dept ? s === 1 || s === 2 : true,
        angle = hot ? 1.174 + 0.344 * trace(val + s, j) : 0.289 + 0.831 * trace(val + s, j)
      const yaw = openable && fold && (hot || trace(val - 19, s) > 0.377) ? -a * angle : 0
      let F = Fwd(pane, hinge, 0.128, yaw),
        cx = (a * sw) / 2
      bx(F, cx, bottom + splitH / 2, 0, sw - 0.018, splitH, 0.049, col, shutter)
      bx(F, cx, bottom + splitH / 2, 0.025, sw - 0.085, splitH - 0.098, 0.012, 0x24221b, grain)
      for (let m of [-1, 1])
        bx(F, cx + m * (sw / 2 - 0.032), bottom + splitH / 2, 0.032, 0.048, splitH, 0.048, col, shutter)
      for (let by of [0.04, splitH * 0.5, splitH - 0.04])
        bx(F, cx, bottom + by, 0.045, sw - 0.023, 0.065, 0.047, col, shutter)
      let count = dept ? 30 : 23,
        ds = (splitH - 0.108) / count
      for (let a1 = 0; a1 < count; a1++) {
        if (a1 === floor(count * 0.5) || trace(val + s * 4, a1) > 0.986) continue
        let z = bottom + 0.06 + (a1 + 0.5) * ds
        emit(
          tiltSlat,
          shutter,
          new T.Color(col).multiplyScalar(1.189 + 0.351 * trace(val + s, a1)),
          F(cx, z, 0.049),
          V(sw - 0.081, ds * 0.64, 0.035),
          F.a,
          true,
        )
      }
      if (dist < 46)
        for (let y0 of [0.12, 0.86])
          bx(F, a * 0.065, bottom + splitH * y0, 0.079, 0.104, 0.036, 0.022, 0x463930, metal)
      let bh = ht - bottom - splitH - 0.024
      bx(
        pane,
        hinge + cx,
        ht - bh * 0.5 - 0.016,
        0.083,
        sw - 0.036,
        bh,
        0.035,
        hot ? 0xd6a15e : 0x43545a,
        hot ? silk : stained,
      )
      bx(pane, hinge, ht - bh * 0.5 - 0.019, 0.122, 0.039, bh + 0.042, 0.064, col, shutter)
    }
    bx(pane, 0, bottom + splitH + 0.011, 0.117, width, 0.071, 0.081, col, shutter)
    for (let l of [0, 0.085]) bx(pane, 0, ht + l, 0.111, width + 0.239, 0.076, 0.242, muted, oldLime)
    bx(pane, 0, hb - 0.071, 0.155, width + 0.405, 0.117, 0.399, muted, oldLime)
    bx(pane, 0, hb - 0.149, 0.122, width + 0.241, 0.058, 0.297, 0xc6bda8, oldLime)
    bx(pane, 0, hb - 0.195, 0.109, width + 0.159, 0.038, 0.225, 0x928473, grain)
    if (!central && !dept) {
      let start = ht + 0.134,
        upH = k === 1 ? 0.49 : 0.214
      for (let i = 0; i < 20; i++) {
        let P = (j, d) =>
          pane(Math.cos((PI * j) / 20) * (X + 0.175), start + upH * Math.sin((PI * j) / 20) + d, 0.155)
        rod(P(i, 0), P(i + 1, 0), 0.056, muted, grain, 1, 7)
        rod(P(i, 0.077), P(i + 1, 0.077), 0.027, 0xe9d7b4, oldLime, 1, 7)
      }
      bx(pane, 0, start + upH + 0.02, 0.174, 0.148, 0.195, 0.155, muted, oldLime)
    }
    if (!dept && (k === 1 || central) && j === 0 && trace(val, idx) > 0.47) {
      pottedFern(pane, X * 0.5, hb - 0.004, 0.244, val + 7, 1.053)
      pottedFern(pane, X * 0.5 - 0.324, hb - 0.005, 0.248, val + 10, 0.71)
    }
    if ((dept && j > 0) || (!dept && k === 1)) {
      let len = width + 0.227,
        level = dept ? y + 0.184 : hb - 0.1,
        drop = dept ? 0.452 : 0.392
      for (let a = 0; a < 9; a++) {
        let xx = -len * 0.433 + len * 0.108 * a
        for (let l of [-1, 1]) {
          let p = (t) =>
            pane(xx + l * 0.11 * sin(PI * t) * sin(PI * t * 1.22), level + 0.085 + 0.747 * t, drop + 0.09)
          for (let n1 = 0; n1 < 5; n1++) rod(p(n1 / 5), p((n1 + 1) / 5), 0.011, 0x2d2d22, metal, 1, 6)
        }
      }
      if (!dept) {
        bx(pane, 0, level - 0.025, drop * 0.5, len + 0.141, 0.095, drop + 0.29, 0xb7a084, pier)
        for (let k of [0.11, 0.79, 0.872])
          bar(pane, -len * 0.52, level + k, drop + 0.09, len * 0.52, level + k, drop + 0.09, 0.025, 0x483d2e)
        for (let l of [-1, 1])
          bar(
            pane,
            l * len * 0.51,
            level + 0.872,
            0,
            l * len * 0.51,
            level + 0.872,
            drop + 0.098,
            0.024,
            0x352c1e,
          )
      }
    }
  }
  if (central) {
    bx(f, 0, y + 1.892, front + 0.151, 0.229, 3.131, 0.413, muted, oldLime)
    for (let y1 of [1.019, 3.01, 3.138])
      bx(f, 0, y + y1, front + 0.139, 0.336, 0.117, 0.487, 0xd1c4a9, oldLime)
    banister(f, 0, y + 0.088, front + 0.294, w - 0.577, 15, 0xd3c2ae)
  }
}
function shopBolts(f, w, z) {
  for (let u of [-w / 2 + 0.083, w / 2 - 0.083]) {
    for (let y of [3.784, 4.329]) cap(f, u, y, z, u, y, z + 0.014, 0.018, 0.016, 0x716948, brassA, 8)
  }
  for (let h of [3.615, 4.478]) bx(f, 0, h, z - 0.027, w + 0.031, 0.027, 0.117, 0x68533e, brassA)
}

export { oldLime, oldWindow, shopBolts, shutter, trace }
