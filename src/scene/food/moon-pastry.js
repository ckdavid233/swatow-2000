import { Fwd, surface, canvasTex, getMaterial, tau } from '../core/geometry.js'
import { kernel } from './zongzi.js'
import { rise } from './plating.js'
import { beanpaste } from '../../materials/food.js'
import { scratchLine } from '../core/metalwork.js'

const { sin, cos, PI, sqrt, abs, max, min } = Math
const pastry = getMaterial('flaky-crust')
// The colour is baked into a hand-cut ink stamp only. Every other feature
// below, including the uneven break through the bean paste, has depth.
function stamp() {
  return canvasTex(768, 768, (c, w, h) => {
    c.fillStyle = 'black'
    c.fillRect(0, 0, w, h)
    c.fillStyle = c.strokeStyle = 'white'
    c.translate(w / 2, h / 2)
    c.lineJoin = 'round'
    const loop = (r, k) => {
      c.lineWidth = k
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.stroke()
    }
    loop(258, 12)
    loop(239, 4)
    loop(207, 7)
    c.lineWidth = 4.5
    for (let i = 0; i < 36; i++) {
      c.rotate(PI / 18)
      c.beginPath()
      c.moveTo(-16, 226)
      c.quadraticCurveTo(2, 196, 16, 226)
      c.quadraticCurveTo(0, 249, -16, 226)
      c.stroke()
    }
    c.font = 'bold 181px "Swatow Kai","Swatow Song",serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('中', -88, 1)
    c.fillText('秋', 89, 1)
    for (let side of [-1, 1]) {
      c.save()
      c.scale(1, side)
      for (let i = -1; i <= 1; i++) {
        c.beginPath()
        c.moveTo(i * 53 - 34, 136)
        c.bezierCurveTo(i * 53 - 18, 91, i * 53 + 26, 177, i * 53 + 34, 127)
        c.lineWidth = 8
        c.stroke()
      }
      c.beginPath()
      c.arc(0, 170, 10, 0, tau)
      c.fill()
      c.restore()
    }
    // Script output is deterministic across successive bakes.
    let state = 711932
    const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    c.fillStyle = 'black'
    for (let k = 0; k < 8650; k++) {
      c.globalAlpha = 0.167 + 0.759 * rnd()
      c.fillRect((rnd() - 0.5) * 620, (rnd() - 0.5) * 620, 1 + rnd() * 7.2, 1 + rnd() * 4.1)
    }
  })
}
const printed = getMaterial('pastry-imprint', { map: stamp(), roughness: 0.457 })
const filling = getMaterial('black-bean', { roughness: 0.48 })

// One whole cake and two others, one portion cut and facing the viewer.
export function moonPastry(g, x, y, z, radius, a, cut = false) {
  const b = Fwd(g, x, z, a)
  const factor = radius / 0.058
  const f = (X, Y, Z) => {
    const u = X * factor,
      v = Z * factor
    const dx = x + u * cos(a) + v * sin(a),
      dz = z + v * cos(a) - u * sin(a)
    const lift = rise(dx, dz)
    return b(u, y + Y * factor + lift, v)
  }
  const sector = (u) => (cut ? (u - 0.5) * PI : u * tau)
  const around = cut ? 65 : 106
  const extra = (t, v) =>
    0.00087 * sin(7 * t + 0.416 * v + a) +
    0.00056 * cos(17 * t + v * 9 + a) +
    0.00031 * cos(38 * t + v * 13.4)
  const profile = (t, u, lift = 0) => {
    const side = 0.051 + 0.00747 * Math.pow(max(0, sin(PI * u)), 0.672)
    const d = side + extra(t, u) + 0.00046 * sin(45 * u + 3 * sin(5 * t + a)) + lift
    return f(
      d * sin(t),
      0.00008 + 0.0317 * u + 0.00081 * sin(7 * t + a) * u - 0.00019 * cos(17 * t) * u,
      -d * cos(t),
    )
  }
  surface(around, 37, (u, v) => profile(sector(u), v), pastry, 0xf1ae54)
  const top = (t, q) => {
    const d = (0.051 + extra(t, 1) + 0.00046 * sin(45 + 3 * sin(5 * t + a))) * q
    const h = 0.03178 + 0.00426 * (1 - q * q) + 0.00081 * sin(7 * t + a) * q - 0.00019 * cos(17 * t) * q
    return f(d * sin(t), h, -d * cos(t))
  }
  surface(
    around,
    32,
    (u, q) => top(sector(u), q),
    printed,
    0xf1a248,
    true,
    (u, q) => [0.5 + 0.49 * sin(sector(u)) * q, 0.5 + 0.49 * cos(sector(u)) * q],
  )
  surface(
    around,
    2,
    (u, v) => f(0.051 * v * sin(sector(u)), 0.0001, -0.051 * v * cos(sector(u))),
    pastry,
    0xce7334,
  )
  // Paper-thin layers fracture independently along the circumference.
  for (let j = 0; j < 16; j++) {
    const partial = 0.23 + 0.381 * (0.5 + 0.5 * sin(j * 2.41))
    const start = ((j * 0.618034) % 1) * (1 - partial)
    const v = (j + 1) / 17
    scratchLine(
      28,
      (u) => {
        const t = sector(start + u * partial)
        return profile(t, v + 0.017 * sin(3 * t + j) + 0.005 * cos(19 * t), 0.00036 + 0.0004 * sin(u * 11))
      },
      0.00046 * factor,
      j % 4 ? 0xfbd58a : 0xc57839,
      pastry,
      5,
    )
  }
  if (cut) {
    // Golden flaky rim, an irregular face of dark sweet bean paste and
    // a single cross section of salted yolk. No ingredient decal.
    surface(
      82,
      17,
      (u, v) => {
        const q = 2 * u - 1,
          e = sqrt(max(0, 1 - abs(q) ** 13))
        return f(q * 0.058, 0.0159 + (v - 0.5) * (0.032 + 0.007 * e) * e, 0.00012)
      },
      pastry,
      0xf4cc89,
    )
    surface(
      80,
      18,
      (u, v) => {
        const q = 2 * u - 1,
          r = sqrt(max(0.0001, 1 - abs(q) ** 8))
        return f(
          q * 0.0529,
          0.01642 + (v - 0.5) * (0.0214 + 0.0036 * cos(q * 1.8)) * r,
          0.00071 + 0.00041 * cos(63 * q + 18 * v) + 0.00012 * sin(u * 52),
        )
      },
      filling,
      0x57261a,
    )
    surface(
      43,
      9,
      (u, v) => {
        const t = u * tau
        return f(
          0.0107 + 0.01162 * v * sin(t),
          0.0161 + 0.01142 * v * cos(t),
          0.00164 + 0.00056 * sin(v * 23 + t * 0.79) + 0.00046 * v,
        )
      },
      pastry,
      0xfe8b24,
    )
    for (let j = 0; j < 64; j++) {
      let angle = j * 2.4,
        d = sqrt((j + 0.1) / 64) * 0.0117
      kernel(
        f(0.0107 + d * sin(angle), 0.0161 + d * cos(angle), 0.00194),
        0.00122,
        0.00094,
        0.00067,
        j % 4 ? 0xf3a32e : 0xc75e1e,
        pastry,
        a + b.a,
        angle,
      )
    }
  }
}
export function crumbs(f, y) {
  const hues = [0xe39a40, 0xcd7028, 0xeec991, 0xfbcb84]
  for (let j = 0; j < 43; j++) {
    const x = 0.064 * sin(j * 1.9) - 0.025,
      z = 0.101 + 0.018 * sin(39.88 * j) - 0.012 * x
    const d = 0.00082 + 0.00073 * (1 + cos(j * 42.719))
    kernel(
      f(x, y + 0.00024 + rise(x, z), z),
      d,
      0.00046,
      d * 0.624,
      hues[j % 4],
      beanpaste,
      f.a + j * 0.174,
      0.049 * sin(j),
    )
  }
}
