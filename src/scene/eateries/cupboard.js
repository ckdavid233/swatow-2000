import {
  Fwd,
  PI,
  bar,
  bx,
  cap,
  cos,
  sin,
  ell,
  face,
  pick,
  surface,
  exclude,
  metal,
} from '../core/geometry.js'
import { board, roadRail, textSign, curtain } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { wood } from '../../materials/arcade.js'
import { bowl, tinpot, holder, enamel, sauce, lathe, wheelRing } from '../props/utensils.js'
import { fans } from '../props/appliances.js'
import { brothwear, ironPan, glazed, terrazzo, seared } from '../../materials/cookshop.js'
import { tabletopJar, riceBowl, vapour } from './place-setting.js'

const metalGrey = 0x938e7f
export function cupboard(f, x, z, g, w) {
  const q = Fwd(f, x, z)
  const a = w * 0.5,
    H = g + 1.91
  bx(q, 0, g + 0.975, -0.208, w, 1.846, 0.055, 0x71624d, wood)
  bx(q, 0, g + 0.293, 0, w, 0.448, 0.471, 0x826349, wood)
  for (let s of [-1, 1]) {
    bx(q, s * (a - 0.029), g + 0.97, 0.029, 0.057, 1.903, 0.523, 0x65452f, wood)
    bx(q, s * w * 0.25, g + 0.296, 0.238, w * 0.463, 0.366, 0.031, 0x5b3b22, wood)
    bx(q, s * w * 0.25, g + 0.292, 0.257, w * 0.407, 0.297, 0.021, 0x815e3f, wood)
    ell(q(s * 0.078, g + 0.339, 0.281), 0.0192, 0.019, 0.024, 0xb19b77, brothwear)
  }
  for (let j = 0; j < 5; j++) {
    let h = g + 0.492 + 0.352 * j
    bx(q, 0, h, 0.026, w + 0.015, 0.036, 0.523, 0x936744, wood)
    bx(q, 0, h, 0.284, w + 0.031, 0.054, 0.023, 0x664323, wood)
    if (j === 4) break
    for (let k = 0; k < 5; k++) {
      let x = w * (k - 2) * 0.177,
        z = 0.094 + 0.046 * sin(3.71 * j + k * 1.3)
      if ((j + k) % 4 === 1) {
        let r = 0.098
        for (let i = 0; i < 4 + (k % 3); i++)
          bowl(q, x, h + 0.019 + i * 0.022, z, r, 0xebe5da, false, (k + j) % 2)
      } else if ((j + k) % 3 === 0) {
        for (let i = 0; i < 2; i++) tabletopJar(q, x - 0.043 + i * 0.096, h + 0.02, z, (i + k + j) % 4)
      } else if ((j * k + 1) % 3 === 2) holder(q, x, h + 0.02, z, 17)
      else {
        enamel(q, x, h + 0.021, z, 0.087, 0.132, pick([0x96abad, 0x9ba779, 0xebe2bd, 0x9f5139]))
        wheelRing(q, x, h + 0.165, z, 0.079, 0.006, 0x817459, brothwear, 13)
        ell(q(x, h + 0.181, z), 0.075, 0.029, 0.075, 0xb0a07e, brothwear)
        ell(q(x, h + 0.21, z), 0.019, 0.016, 0.016, 0x352e22, wood)
      }
    }
  }
  exclude(q, w, 0.585)
}
export function sideBench(f, x, z, g, length = 2.9, steamy = true) {
  let q = Fwd(f, x, z),
    a = length * 0.5,
    h = g + 0.833
  for (let u of [-1, 1]) {
    for (let v of [-1, 1]) {
      bx(q, (a - 0.046) * u, g + 0.415, v * 0.306, 0.048, 0.828, 0.044, metalGrey, brothwear)
      bx(q, (a - 0.046) * u, g + 0.043, v * 0.306, 0.061, 0.082, 0.046, 0x423b31, ironPan)
    }
  }
  bx(q, 0, h - 0.033, 0, length, 0.067, 0.722, metalGrey, terrazzo)
  bx(q, 0, h + 0.113, -0.351, length, 0.254, 0.038, 0xaba695, seared)
  bx(q, 0, g + 0.176, 0, length - 0.046, 0.039, 0.613, 0x837e6d, brothwear)
  for (let i = 0; i < 6; i++) {
    let x0 = length * (i - 2.5) * 0.161
    if (i % 2 === 0) tinpot(q, x0, g + 0.197, 0.021, 1.117)
    else
      for (let j = 0; j < 4; j++)
        enamel(q, x0, g + 0.197 + 0.045 * j, 0.06, 0.134, 0.091, j % 2 ? 0xa4a996 : 0xd5c19b)
  }
  let R = 0.191,
    u = a - 0.388,
    v = -0.006
  lathe(
    q,
    u,
    h,
    v,
    [
      [0, 0.004],
      [0.153, 0],
      [0.174, 0.018],
      [R, 0.077],
      [R, 0.262],
      [R + 0.008, 0.277],
      [R, 0.289],
      [R - 0.006, 0.288],
      [R - 0.011, 0.26],
      [R - 0.012, 0.233],
      [0, 0.231],
    ],
    0xc2bcaa,
    brothwear,
    28,
  )
  wheelRing(q, u, h + 0.285, v, R + 0.006, 0.005, 0xc6b692, brothwear, 30)
  for (let s of [-1, 1])
    bar(q, u + 0.162 * s, h + 0.209, v, u + 0.244 * s, h + 0.221, v, 0.023, 0x393023, ironPan)
  if (steamy) vapour(q, u, h + 0.25, v, R * 0.68, 0.631, 0.764)
  for (let j = 0; j < 6; j++)
    sauce(q, 0.083 + j * 0.108 - length * 0.138, h, -0.217 + 0.018 * sin(j * 2.1), j % 2)
  tinpot(q, -a + 0.271, h, -0.106, 0.855)
  for (let k = 0; k < 2; k++) {
    let dx = -0.522 + k * 0.237
    for (let j = 0; j < 3 + k; j++) riceBowl(q, dx, h + j * 0.023, 0.138, 0.098, 0xf1e7d5, 0x436f70, 17)
  }
  bx(q, 0.209, h + 0.025, 0.118, 0.422, 0.052, 0.277, 0xb98959, wood, true)
  cap(q, 0.177, h + 0.053, 0.125, 0.423, h + 0.066, 0.178, 0.013, 0.026, 0x8b6142, wood, 8)
  // Scalloped cloth escaping over the lip of the work surface.
  surface(
    11,
    13,
    (u, v) => {
      let t = Math.max(0, (v - 0.371) / 0.629)
      return q(
        -a + 0.274 + u * 0.287,
        h + 0.004 + 0.013 * sin(21 * u + 3.981 * v) - t * 0.391,
        0.207 + Math.min(0.163, v * 0.45) + 0.023 * Math.sin(t * 4) + 0.021 * t * Math.sin(12 * u),
      )
    },
    curtain,
    0xa37663,
  )
  exclude(q, length, 0.716)
}
export function onWall(q, prompt, small, offset = 0) {
  board(q, offset, 2.776, 0.072, 1.756, 0.489, prompt, '#d7c49e', '#633122', 'Swatow Kai', 'board')
  face(
    q,
    offset + 0.033,
    2.148,
    0.087,
    0.448,
    0.516,
    textSign(small, '#dac99d', '#65432e', 'Swatow Song', 'card'),
  )
  for (let i = 0; i < 3; i++)
    bx(q, offset + 0.027, 1.918 + 0.147 * i, 0.101, 0.47, 0.009, 0.013, 0x897343, wood)
}
export function wallClock(f, x, y, z) {
  const q = Fwd(f, x, z)
  cap(q, 0, y, 0, 0, y, 0.07, 0.187, 0.182, 0x582b18, wood, 36)
  cap(q, 0, y, 0.068, 0, y, 0.081, 0.162, 0.162, 0xf4ebcc, glazed, 37)
  for (let i = 0; i < 12; i++) {
    let a = (i * PI) / 6,
      dx = sin(a),
      dy = cos(a)
    bar(
      q,
      0.128 * dx,
      y + 0.128 * dy,
      0.085,
      0.151 * dx,
      y + 0.151 * dy,
      0.085,
      i % 3 ? 0.0034 : 0.0056,
      0x482718,
      roadRail,
      6,
    )
  }
  bar(q, 0, y, 0.09, -0.084, y + 0.043, 0.09, 0.006, 0x4d3521, roadRail)
  bar(q, 0, y, 0.092, 0.035, y + 0.121, 0.092, 0.0038, 0x3a3025, roadRail)
  ell(q(0, y, 0.096), 0.009, 0.008, 0.008, 0xb43819, glazed)
}
export function wallShelves(f, x, z, width = 1.578) {
  let q = Fwd(f, x, z)
  for (let s of [-1, 1]) {
    let p = width * 0.428 * s
    bx(q, p, 1.809, 0.027, 0.033, 1.161, 0.038, metalGrey, brothwear)
    bar(q, p, 1.408, 0.046, p, 1.571, 0.276, 0.011, 0x62655e, metal, 7)
  }
  for (let k = 0; k < 2; k++) {
    let h = 1.592 + 0.437 * k
    bx(q, 0, h, 0.166, width, 0.032, 0.306, 0xb18760, wood)
    for (let j = 0; j < 6; j++) {
      let x = width * 0.157 * (j - 2.5)
      if ((j + k) % 3 === 2)
        for (let i = 0; i < 4; i++) bowl(q, x, h + 0.021 + 0.024 * i, 0.164, 0.097, 0xece8cb, false, k)
      else if (j % 2 === 0) tinpot(q, x, h + 0.017, 0.154, 0.613)
      else for (let v of [-1, 1]) tabletopJar(q, x + 0.046 * v, h + 0.017, 0.151, (j + k) % 4)
    }
  }
}
