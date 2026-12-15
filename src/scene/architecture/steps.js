import {
  PI,
  bankID,
  bar,
  bx,
  cos,
  exclude,
  getMaterial,
  mix,
  pic,
  pick,
  polygon,
  solid,
  stone,
  surface,
  turn,
} from '../core/geometry.js'
import { paintRed } from '../../materials/arcade.js'
import { lathe } from '../props/utensils.js'

// The raised octagon and its nosings are shared with the collision and walking code.
// y is measured from street level. A straight stair incl. the upper landing is cut
// into the splayed base. The plinth itself is not a step.
const oct = PI / 8,
  co = cos(oct),
  baseY = 0.138,
  ydeck = 1.202
const oldPaint = paintRed
const eaves = 0xc74532,
  cedar = 0x9e382c,
  clay = 0xbb522e
const limeSoffit = getMaterial('whitewashed', { roughness: 0.94, map: pic('plaster') })
const fadedPillar = getMaterial('paver', { map: pic('slab'), roughness: 0.8 })
const sculptedStone = getMaterial('dressed-rock', { roughness: 0.716 })
const firedRed = getMaterial('vermilion-cement', { roughness: 0.659 })
const throat = getMaterial('clay-grate', { roughness: 0.582 })
const inkjet = getMaterial('glazed-end', { roughness: 0.369 })
const waveCol = [0xd9d4c8, 0xdad4c4, 0xcac5b4, 0xd3cebe, 0xe2dad1, 0xcfc5b7]
function pavilionPodium() {
  bankID(101, 'plinth')
  const C = 0xdad5c8,
    D = 0xc3bdaf,
    shadow = 0x61594c,
    calc = 0xbbb6a9
  const run = 0.294,
    rise = (ydeck - baseY) / 7,
    front = 6.226,
    half = 1.081,
    inner = front - 6 * run
  const tank = 4.48,
    K = Math.tan(oct)
  // Broad stones are individually fitted. Thin shadow gaps in the inclined panels follow their mitres.
  polygon(8, 4.465 / co, 0.137, ydeck - 0.059, 0x867b6d, sculptedStone, oct)
  polygon(8, 4.465 / co, ydeck - 0.062, ydeck - 0.0086, 0x645d50, sculptedStone, oct)
  for (let j = 0; j < 8; j++) {
    const F = turn((j * PI) / 4),
      entry = (j & 1) == 0
    const hi = Math.tan(oct)
    for (let k = 0; k < 7; k++) {
      const z0 = 0.648 * k,
        z1 = Math.min(4.493, z0 + 0.641)
      const n = 1 + Math.floor(((z0 + z1) * K) / 0.73)
      for (let u = 0; u < n; u++) {
        let stoneCol = pick([0xd9d4c7, 0xd0cabe, 0xe0dbce, 0xd4cdbf, 0xd9d5cd, 0xd3d1c6])
        surface(
          4,
          3,
          (s, t) => {
            let z = mix(z0, z1, t),
              x = K * z * ((2 * (u + s)) / n - 1) + (0.5 - s) * 0.006
            return F(x, ydeck, z)
          },
          sculptedStone,
          stoneCol,
        )
      }
    }
    for (let a of [1.99, 4.148]) {
      let z = a + 0.045
      surface(
        8,
        1,
        (s, t) => {
          let v = z + 0.031 * t
          return F((2 * s - 1) * K * v, ydeck + 0.0024, v)
        },
        sculptedStone,
        a > 3 ? 0x5e5649 : 0x746b55,
        false,
      )
    }
    function panel(side, lo, hi, span, mat, tint, gap = 0.005) {
      let [r, y] = lo,
        [R, Y] = hi
      for (let k = 0; k < span; k++) {
        let color = typeof tint == 'number' ? tint : pick(tint)
        surface(
          3,
          3,
          (s, t) => {
            let z = mix(r, R, t),
              bound = entry ? 1.084 : 0,
              u = mix(bound, z * K, (k + s) / span) + (0.5 - s) * gap
            return F(u * side, mix(y, Y, t), z)
          },
          mat,
          color,
        )
      }
    }
    for (let side of [-1, 1]) {
      let n = entry ? 2 : 3
      for (let [a, b, c] of [
        [[6.04, 0.122], [6.04, 0.466], 0xbfb8ab],
        [[6.04, 0.466], [6.007, 0.496], 0xc5bfb1],
        [[6.007, 0.496], [5.86, 0.496], D],
        [[5.86, 0.496], [4.646, 1.096], waveCol],
        [[4.646, 1.096], [4.582, 1.096], C],
        [[4.582, 1.096], [4.582, 1.159], D],
        [[4.582, 1.159], [4.493, ydeck], waveCol],
      ])
        panel(side, a, b, n, sculptedStone, c)
      panel(side, [6.017, 0.126], [6.017, 0.465], 1, stone, shadow, 0)
      panel(side, [5.846, 0.472], [4.634, 1.081], 1, stone, shadow, 0)
    }
    if (entry) {
      // Stair slabs, darker kicks, polished leading edge and the side cheeks.
      for (let k = 0; k < 7; k++) {
        let z = front - k * run,
          h = baseY + (k + 1) * rise
        bx(
          F,
          0,
          h - 0.5 * rise - 0.007,
          z - run * 0.5,
          2 * half + 0.035,
          rise + 0.012,
          run + 0.002,
          pick([0x968e80, 0x9f9788, 0xaea492, 0xa09989]),
          sculptedStone,
        )
        bx(
          F,
          0,
          h - 0.025,
          z - run * 0.485,
          2 * half + 0.057,
          0.047,
          run + 0.017,
          pick([0xbcb6a8, 0xb3a996, 0xb2aa9b, 0xa79f93]),
          sculptedStone,
        )
        bx(F, 0, h - 0.015, z + 0.014, 2 * half + 0.009, 0.023, 0.014, 0xe1d7c6, sculptedStone)
        for (let u of [-0.053, -0.078])
          bx(F, 0, h + 0.0002, z + u, half * 1.964, 0.003, 0.0053, 0x796f61, solid, false, false)
      }
      for (let s of [-1, 1]) {
        let x = 1.18 * s
        for (let k of [-1, 1]) {
          surface(
            12,
            3,
            (a, t) => {
              let z = 4.31 + 1.893 * a,
                y = 1.359 - 0.772 * a
              return F(x + k * 0.109, mix(0.143, y, t), z)
            },
            sculptedStone,
            k === 1 ? 0xb9ad98 : 0xa39987,
          )
        }
        surface(
          12,
          4,
          (a, t) => F(x + 0.227 * (t - 0.5), 1.362 - 0.772 * a, 4.31 + 1.893 * a),
          sculptedStone,
          C,
        )
        for (let k of [-1, 1])
          bar(F, x + k * 0.105, 1.346, 4.326, x + k * 0.105, 0.584, 6.18, 0.0145, 0xe3d8c7, sculptedStone, 6)
        bx(F, x, 0.363, 6.104, 0.372, 0.458, 0.351, 0x9f9484, sculptedStone)
        bx(F, x, 0.585, 6.112, 0.411, 0.079, 0.399, 0xb8af9d, sculptedStone)
        bx(F, x, 0.654, 6.114, 0.323, 0.067, 0.313, 0xc8beac, sculptedStone)
        lathe(
          F,
          x,
          0.687,
          6.114,
          [
            [0.014, 0],
            [0.126, 0],
            [0.121, 0.035],
            [0.067, 0.066],
            [0.093, 0.099],
            [0.11, 0.145],
            [0.071, 0.199],
            [0, 0.23],
          ],
          0xac9c84,
          sculptedStone,
          10,
        )
        exclude(F, 0.304, 2.054, x, 5.326)
        for (let k = 0; k < 3; k++) {
          let z = 4.604 + k * 0.592,
            w = K * z - half - 0.016
          exclude(F, w + 0.097, 0.623, s * (half + w * 0.5 + 0.08), z)
        }
      }
    } else {
      for (let k = 0; k < 3; k++) {
        let z = 4.52 + k * 0.61
        exclude(F, 2 * z * K + 0.16, 0.622, 0, z)
      }
    }
  }
}
function marbleRail(f, u, v, w, n) {
  const y = ydeck,
    C = 0xe1dac9,
    pale = 0xe6dfd0,
    M = sculptedStone
  for (let [h, thickness, d, c] of [
    [0.07, 0.14, 0.285, C],
    [0.178, 0.077, 0.243, 0xb6ad9f],
    [0.221, 0.03, 0.228, pale],
    [0.791, 0.058, 0.239, 0xc1bcad],
    [0.868, 0.111, 0.295, C],
    [0.923, 0.034, 0.309, pale],
  ]) {
    bx(f, u, y + h, v, w + 0.039, thickness, d, c, M)
  }
  for (let j = 0; j < n; j++) {
    let x = u + w * ((j + 0.5) / n - 0.5)
    let prof = [
      [0.084, 0.227],
      [0.086, 0.262],
      [0.069, 0.283],
      [0.051, 0.299],
      [0.061, 0.336],
      [0.089, 0.369],
      [0.116, 0.441],
      [0.117, 0.517],
      [0.102, 0.589],
      [0.069, 0.658],
      [0.059, 0.687],
      [0.073, 0.713],
      [0.076, 0.756],
      [0.087, 0.78],
    ]
    lathe(f, x, y, v, prof, pick(waveCol), M, 12)
  }
}
function railpost(f, x, z) {
  for (let [y, d, h, c] of [
    [0.118, 0.327, 0.236, 0xd5cdbd],
    [0.553, 0.267, 0.696, 0xddd6c6],
    [0.812, 0.293, 0.079, 0xd6cfc0],
    [0.906, 0.355, 0.115, 0xebe2d0],
  ]) {
    bx(f, x, ydeck + y, z, d, h, d, c, sculptedStone)
  }
}
function platformEnclosure() {
  for (let i = 0; i < 8; i++) {
    let f = turn((PI * i) / 4),
      d = 4.278,
      xp = d * Math.tan(oct)
    railpost(f, -xp, d)
    if (i % 2 === 1) {
      marbleRail(f, 0, d, 2 * xp - 0.238, 12)
      bx(f, 0, ydeck + 0.454, 3.888, 3.066, 0.124, 0.576, 0xd8cbb5, sculptedStone, true)
      bx(f, 0, ydeck + 0.362, 3.923, 2.96, 0.082, 0.491, 0xbeb29f, sculptedStone)
      for (let s of [-1, 0, 1]) {
        let x = s * 1.18
        bx(f, x, ydeck + 0.183, 3.943, 0.197, 0.365, 0.441, 0xc9bcaa, sculptedStone)
        bx(f, x, ydeck + 0.282, 3.833, 0.274, 0.117, 0.302, 0xb2a895, sculptedStone)
      }
      exclude(f, 3.53, 0.861, 0, 3.989)
    } else {
      for (let s of [-1, 1]) {
        let x = 1.141 * s
        railpost(f, x, d)
        marbleRail(f, s * 1.462, d, 0.497, 2)
        exclude(f, 0.771, 0.318, s * 1.434, d)
      }
    }
  }
}

export function buildSteps() {
  pavilionPodium()
  bankID(102, 'pavilion')
  platformEnclosure()
}

export { cedar, co, firedRed, inkjet, limeSoffit, oct, sculptedStone, throat }
