import { Fwd, cap, PI, cos, sin, tau, range, pick, mechanize } from '../core/geometry.js'
import { wood } from '../../materials/arcade.js'
import { eggThread } from '../../materials/cookshop.js'
import { splineTube } from '../core/lettering.js'

// The tips follow an individual parcel or a handful of flexible strands.
// Each mesh is driven by the same four scalar animation channels on the GPU.
export function tongs(q, x, y, z, op) {
  const origin = q(x, y, z),
    side = q(1, 0, 0).sub(q(0, 0, 0))
  for (let s of [-1, 1]) {
    const end = mechanize(origin, side, s, op)
    let g = Fwd(q, x, z)
    let localA =
      op === 36 ? [-0.013, y + 0.002 * s, s * 0.0065] : [-0.014 + 0.003 * s, y - 0.0004 * s, s * 0.0274]
    let localB = [0.243, y + 0.107 + s * (op === 36 ? 0.021 : -0.008), 0.15 + s * (op === 36 ? 0.011 : 0.019)]
    const ln = (t) => localA.map((v, i) => v * (1 - t) + localB[i] * t)
    cap(g, ...localA, ...localB, 0.00238, 0.00438, s === 1 ? 0x8b4625 : 0x693718, wood, 14)
    for (let k = 0; k < 3; k++) {
      let t = 0.786 + 0.017 * k
      cap(g, ...ln(t), ...ln(t + 0.009), 0.00418, 0.00416, k === 1 ? 0xc9a572 : 0x532813, wood, 10)
    }
    end()
  }
}
export function noodleLift(f, x, y, z) {
  let q = Fwd(f, x, z)
  let H = y + 0.101,
    L = 0.125
  let end = mechanize(q(0, H, 0), q(1, 0, 0).sub(q(0, 0, 0)), L, 35)
  for (let i = 0; i < 16; i++) {
    let phase = i * 2.39996,
      t0 = range(0.006, 0.022),
      t1 = range(0.006, 0.022),
      X = range(-0.008, 0.011)
    let pts = []
    for (let j = 0; j <= 30; j++) {
      let v = j / 30,
        w = 2 * v - 1,
        t = 1 - Math.abs(w)
      let angle = tau * (2.263 * t) + phase
      let d = w > 0 ? t0 : t1
      let shift = 0.0046 * sin(angle) * sin(PI * t) + 0.0021 * sin(angle * 1.93 + phase) * Math.abs(w)
      let x = X + 0.319 * d * w + 0.0067 * sin(3.83 * w + phase) * Math.abs(w)
      let z = (w > 0 ? 1 : -1) * (0.0057 + 0.0078 * Math.abs(w) ** 2 + 0.0076 * cos(phase) * Math.abs(w))
      pts.push(
        q(x + shift, H - 0.025 + 0.151 * t + 0.0063 * cos(t * 9 + phase) * Math.abs(w), z + shift * 0.913),
      )
      if (j === 14) pts.push(q(X - 0.001, H + L + 0.0051, -0.006))
      if (j === 15) pts.push(q(X + 0.001, H + L + 0.005, 0.008))
    }
    splineTube(
      pts,
      range(0.00112, 0.00138),
      pick([0xd49738, 0xd9a43d, 0xb07430, 0xbe7e2f, 0xe5b45b]),
      eggThread,
      147,
      11,
    )
  }
  end()
  tongs(q, 0, H, 0, 36)
}
