import { Fwd, getMaterial, surface, tau } from '../core/geometry.js'
import { kernel } from './zongzi.js'
import { liquid } from '../../materials/food.js'
import { scratchLine } from '../core/metalwork.js'

const { sin, cos, abs, max, PI, hypot, min } = Math
const pale = getMaterial('bamboo-pastry', { roughness: 0.32 })
const liner = getMaterial('leaf-liner', { roughness: 0.42 })
// Shared cup of the plate. Track the turned profile rather than letting
// grains sit on an imaginary flat plane above the sloping porcelain.
export function rise(x, z) {
  const r = hypot(x, z) / 0.159
  if (r < 0.428) return -0.001 + (r * 0.001) / 0.428
  if (r < 0.547) return ((r - 0.428) / 0.119) * 0.002
  if (r < 0.697) return 0.002 + ((r - 0.547) / 0.15) * 0.004
  if (r < 0.842) return 0.006 + ((r - 0.697) / 0.145) * 0.007
  return 0.013 + 0.008 * min(1, (r - 0.842) / 0.116)
}

export function bananaLeaf(f, h) {
  const p = (u, v, d = 0) => {
    const a = (u - 0.5) * 0.1114,
      b = (v - 0.5) * 0.118
    const i = abs(2 * u - 1),
      j = abs(2 * v - 1)
    const x = -0.058 + a + (0.011 * b) / 0.06 + 0.0024 * sin(7 * v) - a * j ** 9 * 0.119
    const z =
      -0.034 +
      b -
      (0.012 * a) / 0.06 +
      0.00061 * sin(49 * u) +
      0.00051 * sin(33 * u + 0.47) -
      b * i ** 5 * 0.165
    const curl = 0.0013 * (i ** 9 + j ** 14) * (0.214 + 0.42 * sin(v * 14) + 0.615 * sin(u * 7))
    return f(x, h + 0.00046 + rise(x, z) + curl + 0.00016 * sin(86 * v) + d, z)
  }
  surface(27, 76, p, liner, 0x56703b)
  for (let i = 0; i < 39; i++) {
    const v = 0.014 + i * 0.0254
    scratchLine(
      15,
      (a) => p(a, v + 0.018 * (a - 0.5), 0.00007),
      0.00014,
      i % 4 === 0 ? 0x869456 : 0x47562d,
      liner,
      4,
    )
  }
}

export function bambooPocket(f, h) {
  const x = 0.071,
    z = 0.06,
    angle = 0.933
  const local = Fwd(f, x, z, angle)
  const anchor = (u, y, v) =>
    local(u, h + y + rise(x + u * cos(angle) + v * sin(angle), z + v * cos(angle) - u * sin(angle)), v)
  function core(s, t, side) {
    const q = 2 * s - 1
    const taper = Math.pow(max(0.000001, 1 - q * q), 0.661)
    const l = 0.0419 * q
    const swell = 0.0177 + 0.0018 * cos(8 * s) + 0.00098 * sin(22 * s - 0.72 * t)
    const omega = theta(s) + t * 1.74
    const wave = sin(omega) * 0.76 + 0.24 * sin(2 * omega + 0.64)
    const fold = wave * t ** 3.2
    const a = t * PI
    const seam = 0.00181 * wave + 0.0007 * cos(16 * s)
    const r = taper * (swell * sin(a) ** 0.57 * (1 - 0.27 * t) + 0.00183 * t + 0.0034 * fold)
    const v = 0.0159 * q * q - 0.005 + 0.0038 * sin(4 * s + 0.191) + seam * t * t * t
    const U = l - 0.0018 * fold + 0.0006 * sin(tau * t) * taper
    const H = 0.0311 * taper * (0.878 + 0.089 * sin(7 * s - 0.3) + 0.036 * cos(22 * s)) + 0.0052
    const y = 0.00012 + H * t + 0.00121 * wave * t ** 5 + 0.0048 * q ** 4
    return anchor(U, y, v + side * r)
  }
  function theta(s) {
    return tau * (s * 7.3 + 0.082 * sin(8.1 * s))
  }
  for (let sign of [-1, 1]) {
    surface(
      122,
      29,
      (u, v) => core(u, v, sign),
      pale,
      0xf7edcb,
      true,
      (u, v) => [u, 1 - v],
    )
  }
  // The crimped lip is folded back on itself, with softened, uneven ends.
  surface(
    125,
    10,
    (u, t) => {
      const a = core(u, 1, -1),
        b = core(u, 1, 1)
      a.lerp(b, t)
      a.y += sin(PI * t) * (0.0011 + 0.00061 * sin(theta(u)))
      return a
    },
    pale,
    0xf1e3bb,
    true,
    (u) => [u, 0],
  )
  scratchLine(113, (u) => core(u, 1, 0.84), 0.000913, 0xf3e9cf, pale, 8)
  for (let j = 0; j < 18; j++) {
    const s = j * 0.256,
      x = 0.018 * cos(32.658 * s) + 0.018 * sin(7.78 * s)
    const v = 0.019 * sin(27.12 * s) + 0.005 * cos(22.611 * s)
    const dx = 0.00238 + 0.00173 * sin(s * 24.39)
    kernel(anchor(x, 0.00013, v), dx, 0.00031, dx * 0.76, 0xb88a4a, liquid, local.a + s)
  }
}
