import { Fwd, getMaterial, steam, surface, tau } from '../core/geometry.js'
import { kernel } from './zongzi.js'
import { rise } from './plating.js'
import { body } from './peach-mould.js'
import { amberRice, marinade, liquid, crispEgg } from '../../materials/food.js'

const steamed = getMaterial('rice-peach', { roughness: 0.347 })
const seared = getMaterial('toasted-peach', { roughness: 0.288 })
const { sin, cos, PI, abs, max, sqrt } = Math

function pour(seed) {
  let x = seed >>> 0
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296
}

// The filling follows the cut plane, with the shrimp and shiitake irregularly
// projecting from the sticky rice. This is also visible from below eye level.
function stuffing(at, seed, scale, turn, fried) {
  const rand = pour(seed)
  const rice = [0xc48748, 0xa3652c, 0xd69550, 0xedb05f, 0xe7ad62, 0xd08e49, 0x986335, 0xd99859]
  const pick = (p) => p[Math.floor(rand() * p.length)]
  const rim = (q) => sqrt(max(0.001, 1 - Math.pow(abs(q), 5)))
  const edge = (q) => 0.43 * sin(7 * q + 0.1) + 0.24 * sin(16 * q + 0.13)
  const H = fried ? 6.56 : 7.29
  const axis = fried ? 10.27 : 11.41
  surface(
    76,
    14,
    (s, t) => {
      const q = 2 * s - 1
      return at(q * 47.3, axis + H * rim(q) * (2 * t - 1), 1.18 + 0.22 * sin(t * 3 * PI + 7 * q) + edge(q))
    },
    marinade,
    0xab7433,
  )
  for (let j = 0; j < 323; j++) {
    const q = (rand() * 2 - 1) * 0.992
    const top = H * rim(q)
    const layer = rand() * 2 - 1
    const X = q * 45.7,
      Y = axis + top * layer
    let sx = 1.61 + rand() * 2.07,
      sy = 0.921 + rand() * 0.608,
      sz = 1.09 + 0.504 * rand(),
      tone = pick(rice),
      mat = amberRice
    let rot = (rand() - 0.5) * 2.13
    if (j % 13 === 0) {
      tone = pick([0x844020, 0x492512, 0x583620])
      mat = marinade
      sx *= 1.41
      sy *= 1.72
    } else if (j % 17 === 0) {
      tone = pick([0xba391e, 0x722512, 0xd0592a])
      mat = liquid
      sy *= 1.65
    } else if (j % 11 === 0) {
      tone = pick([0xde6a27, 0xf4963e, 0xf89650])
      mat = crispEgg
      sy *= 1.29
    }
    if (abs(layer) > 0.76) rot *= 0.41
    kernel(
      at(X, Y, edge(q) + 1.371 + rand() * 1.05),
      sx * scale,
      sy * scale,
      sz * scale,
      tone,
      mat,
      turn + (rand() - 0.5) * 0.686,
      rot,
      (rand() - 0.5) * 0.65,
    )
  }
  // A few grains left where the knife drew through.
  for (let j = 0; j < 8; j++) {
    const x = -40 + rand() * 74,
      z = 5.1 + rand() * 9.2
    kernel(
      at(x, 1.05 + 0.11 * sin(z), z),
      0.0025,
      0.00112,
      0.00135,
      pick(rice),
      amberRice,
      turn + rand() * PI,
      0.151 * cos(17 * j),
    )
  }
}

export function redKueh(f, x, y, z, angle, size = 1, white = false, hero = false, options = {}) {
  const { fried = false, half = false, close = hero, seed = 194 } = options
  const rnd = pour(seed)
  const scale = 0.001 * size
  const g = Fwd(f, x, z, angle)
  const plateHeight = (X, Z) => {
    if (!hero) return 0
    const u = x + scale * (X * cos(angle) + Z * sin(angle))
    const v = z + scale * (Z * cos(angle) - X * sin(angle))
    return rise(u, v)
  }
  const at = (X, Y, Z) => g(scale * X, y + Y * scale + plateHeight(X, Z), scale * Z)
  const tint = white ? 0xf2d6af : fried ? 0xe66453 : 0xf47983
  const mat = fried ? seared : steamed
  const theta = (s) => (half ? (s - 0.5) * PI : s * tau)
  // The same die shapes both pieces. The griddle flattens the relief and
  // blisters at the points of maximum pressure before the rim turns brown.
  const around = close ? (half ? 181 : 378) : hero ? 161 : 75
  const rings = close ? 132 : hero ? 63 : 24
  let sample
  const top = (s, t) => {
    const k = t > 0.93 ? 1 - 0.07 * ((1 - t) / 0.07) ** 1.77 : t
    sample = body(theta(s), k, seed, fried)
    return at(sample.x, sample.y, sample.z)
  }
  const signals = () => [sample.crest, 1 - sample.contact]
  surface(around, rings, top, mat, tint, true, signals)
  // Soft seam, turned under edge and flat base. Bottom is closed.
  surface(
    around,
    9,
    (s, t) => {
      const a = theta(s)
      const v = body(a, 1, seed, fried)
      const d = cos((t * PI) / 2) * 0.114 + 0.886 + 0.013 * sin(PI * t)
      const h = 0.048 + (v.y - 0.048) * (1 - sin((PI / 2) * t))
      return at(v.x * d, h, v.z * d)
    },
    mat,
    tint,
    true,
    () => [0, 1],
  )
  surface(
    around,
    3,
    (s, t) => {
      const v = body(theta(s), 1, seed, fried)
      return at(v.x * (1 - t) * 0.886, 0.05, v.z * (1 - t) * 0.886)
    },
    mat,
    tint,
    true,
    () => [0, 1],
  )
  if (half) {
    surface(
      150,
      12,
      (s, t) => {
        const q = 2 * s - 1
        const v = body((Math.sign(q) * PI) / 2, abs(q), seed, fried)
        return at(v.x * (0.98 + 0.02 * t), 0.23 + (v.y - 0.23) * t, 0.223 * sin(t * PI) * cos(49 * q))
      },
      steamed,
      0xfa9da2,
      true,
      () => [0.19, 1],
    )
    stuffing(at, seed, scale, g.a, fried)
  }
  if (hero && close) {
    const maxBlisters = fried ? 164 : 26
    for (let j = 0; j < maxBlisters; j++) {
      const angle = theta(rnd())
      const R = 0.062 + sqrt(rnd()) * 0.866
      const p = body(angle, R, seed, fried)
      const b = (0.17 + 1.096 * rnd() ** 2) * scale
      const color = fried ? (rnd() > 0.47 ? 0xdf8a3b : 0xba5523) : 0xf6b4ab
      kernel(
        at(p.x, p.y - 0.064, p.z),
        b,
        b * 0.447,
        b * 0.76,
        color,
        fried ? crispEgg : liquid,
        g.a + PI * rnd(),
        0.31 * sin(angle * 11),
      )
    }
    if (!half) steam.push([at(-4, 27.8, 1).toArray(), 0.048, 0.289, fried ? 1.366 : 1.981])
  }
}
