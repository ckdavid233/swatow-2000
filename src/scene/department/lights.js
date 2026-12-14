import {
  Fwd,
  bankID,
  bar,
  bx,
  cap,
  ell,
  PI,
  sin,
  source,
  surface,
  mechanize,
  up,
  metal,
} from '../core/geometry.js'
import { sheet, roadRail } from '../core/signs.js'
import { splineTube } from '../core/lettering.js'
import { hansom, apricot } from '../../materials/department.js'
import { STORE } from '../../shared/department.js'
import { hall } from './layout.js'

const brass = 0xac8453,
  old = 0x705335,
  framePaint = 0x517369
export function fluorescent(f, x, y, z, L, dir, roof, energy = 5.21, tint = 0xf3f1d6, scale = 1) {
  const g = Fwd(f, x, z, dir)
  bx(g, 0, y + 0.092 * scale, 0, L + 0.094, 0.075 * scale, 0.173 * scale, 0xb8b7aa, metal)
  for (let s of [-1, 1]) {
    const X = (s * L) / 2
    bx(g, X, y + 0.051, 0, 0.041, 0.098 * scale, 0.146 * scale, 0xd2c39e, sheet)
    bar(g, X * 0.804, y + 0.123, 0, X * 0.804, roof, 0, 0.0054, 0x4f514b, roadRail, 6)
    bar(
      g,
      -L * 0.493,
      y + 0.013,
      s * 0.043 * scale,
      L * 0.493,
      y + 0.013,
      s * 0.043 * scale,
      0.021 * scale,
      tint,
      apricot,
      9,
    )
    for (let end of [-1, 1])
      bar(
        g,
        X * 0.947,
        y + 0.013,
        end * 0.043 * scale,
        X * 0.987,
        y + 0.013,
        end * 0.043 * scale,
        0.023 * scale,
        old,
        metal,
        9,
      )
  }
  if (energy > 0) source(g(0.037, y - 0.107, 0), tint, energy, 6.928, 'tube')
}
export function ceilingFan(f, x, top, z, drop = 0.87, radius = 0.716, paint = framePaint) {
  const g = Fwd(f, x, z)
  let y = top - drop
  bar(g, 0, top, 0, 0, y, 0, 0.019, paint, metal, 9)
  cap(g, 0, top - 0.144, 0, 0, top, 0, 0.041, 0.119, paint, metal, 15)
  cap(g, 0, y, 0, 0, y + 0.123, 0, 0.143, 0.109, paint, metal, 22)
  cap(g, 0, y + 0.094, 0, 0, y + 0.201, 0, 0.114, 0.048, paint, metal, 20)
  cap(g, 0, y + 0.052, 0, 0, y + 0.071, 0, 0.145, 0.141, brass, hansom, 24)
  let close = mechanize(g(0, y, 0), up, -5.166 - 0.12 * sin(x + z), 5)
  for (let k = 0; k < 3; k++) {
    let p = Fwd(g, 0, 0, (k * 2 * PI) / 3)
    bx(p, 0, y - 0.006, 0.181, 0.064, 0.026, 0.223, 0x876845, metal)
    surface(
      13,
      3,
      (u, v) => {
        let t = v - 0.5
        return p(
          t * (0.153 - 0.031 * u) + u * u * 0.043,
          y - 0.012 + 0.046 * t - 0.011 * u,
          0.188 + u * (radius - 0.188) - u ** 5 * 0.071 * t * t,
        )
      },
      sheet,
      paint,
    )
    for (let zz of [0.173, 0.201]) bx(p, 0, y - 0.027, zz, 0.018, 0.013, 0.014, 0xbda464, hansom)
  }
  close()
  ell(g(0, y - 0.042, 0), 0.117, 0.061, 0.117, paint, metal, g.a)
  cap(g, 0, y - 0.119, 0, 0, y - 0.071, 0, 0.028, 0.057, brass, hansom, 16)
}
function chandelier() {
  const g = Fwd(hall, -1.791, -8.149)
  const y = 4.473
  for (let height of [8.374, 8.259, 7.924, 6.269, 5.816, 5.642, 4.927, y + 0.117, y - 0.038])
    cap(g, 0, height, 0, 0, height + 0.083, 0, 0.115, 0.093, brass, hansom, 23)
  bar(g, 0, 8.519, 0, 0, y - 0.16, 0, 0.051, brass, hansom, 19)
  for (let tier of [0, 1]) {
    const yy = y + tier * 0.911,
      rad = tier ? 0.534 : 0.96
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4 + tier * 0.3927,
        p = Fwd(g, 0, 0, a)
      splineTube(
        [
          [0, 0.099],
          [0.246, -0.026],
          [0.593, -0.18],
          [0.89, -0.096],
          [1, 0.11],
          [1, 0.174],
        ].map(([z, h]) => p(0, yy + h, z * rad)),
        0.024,
        brass,
        hansom,
        24,
        8,
      )
      bar(p, 0, yy + 0.813, 0, 0, yy + 0.035, 0.823 * rad, 0.0078, old, hansom)
      cap(p, 0, yy + 0.079, rad, 0, yy + 0.191, rad, 0.047, 0.147, brass, hansom, 16)
      ell(p(0, yy + 0.291, rad), 0.107, 0.162, 0.107, tier ? 0xffeac3 : 0xffddaa, apricot, p.a)
      cap(p, 0, yy + 0.408, rad, 0, yy + 0.44, rad, 0.076, 0.022, brass, hansom, 13)
      ell(p(0, yy - 0.228, rad * 0.664), 0.026, 0.086, 0.026, 0xbb8f58, hansom)
    }
  }
  cap(g, 0, y - 0.227, 0, 0, y + 0.08, 0, 0.056, 0.183, brass, hansom, 18)
  ell(g(0, y - 0.198, 0), 0.172, 0.207, 0.172, 0xffc37c, apricot)
  source(g(0, 3.799, 0), 0xffcb8a, 8.124, 7.82, 'globe')
  source(g(0, 5.349, 0), 0xffdf9f, 5.149, 5.93, 'globe')
}
export function hallLighting() {
  bankID(106, 'department')
  chandelier()
  for (let i = 0; i < 2; i++) {
    let ceiling = i ? 8.39 : 4.316
    for (let [x, z, a] of [
      [-10.181, -11.905, 1],
      [-8.896, -8.963, 0],
      [-5.011, -12.466, 0],
      [-10.747, -16.908, 0],
      [0.95, -13.116, 1],
      [4.55, -8.435, 0],
      [9.405, -8.999, 0],
      [9.817, -12.212, 1],
      [10.3, -16.886, 0],
    ]) {
      fluorescent(
        hall,
        x,
        ceiling - 0.387,
        z,
        1.497,
        a * PI * 0.5,
        ceiling + 0.145,
        i ? 8.82 : 9.31,
        Math.cos(x * z) > 0.418 ? 0xe6f5eb : 0xffedc9,
      )
    }
    for (let [x, z] of [
      [-7.16, -12.648],
      [0.485, -11.49],
      [7.738, -8.151],
    ])
      ceilingFan(hall, x, ceiling + 0.112, z, 0.935, 0.733, i ? 0xbdb38c : 0x456860)
  }
  fluorescent(hall, 4.666, 7.48, -12.176, 1.513, 0, 8.48, 7.339)
  fluorescent(hall, -0.529, 7.684, -3.595, 1.548, 0, 8.48, 6.722)
}
