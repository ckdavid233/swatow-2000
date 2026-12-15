import { bankID, cap, ell, frame, surface, solid } from '../core/geometry.js'

// Rest meshes face +Z. The x-coordinate of the body is the flock member's
// index. The feathers taper to a swept tip; the wing has two bending joints.
export function swifts() {
  bankID(306, 'swifts')
  for (let i = 0; i < 11; i++) {
    const f = frame(i, 0)
    const scale = 0.939 + 0.074 * Math.sin(42 * i)
    const p = (x, y, z) => f(x * scale, 21 + y * scale, z * scale)
    const umber = 0x342e29
    ell(p(0, 0, 0.012), 0.026 * scale, 0.021 * scale, 0.079 * scale, umber, solid)
    ell(p(0, 0.005, 0.074), 0.019 * scale, 0.021 * scale, 0.023 * scale, 0x2e2624, solid)
    cap(f, 0, 21.004, 0.078 * scale, 0, 21.002, 0.112 * scale, 0.012, 0.0006, 0x201b18, solid, 6)
    ell(p(0, -0.009, 0.046), 0.016, 0.014, 0.033, 0xafa490, solid)
    for (let s of [-1, 1]) {
      surface(
        12,
        4,
        (a, b) => {
          const reach = 0.015 + 0.224 * a
          const edge = 0.067 - 0.126 * a * a + 0.017 * Math.sin(a * 3.1416)
          const chord = (0.086 + 0.046 * Math.sin(a * 2.77)) * (1 - a ** 1.33) + 0.001
          const sweep = 0.006 * Math.sin(b * 3.1416) + 0.018 * Math.sin(a * 3.1416)
          return p(s * reach, sweep, edge - chord * b)
        },
        solid,
        0x38302b,
      )
      surface(
        3,
        3,
        (a, b) =>
          p(s * (0.004 + 0.024 * a + b * 0.016), -0.009 - 0.013 * a, -0.029 - a * (0.053 + 0.028 * b)),
        solid,
        0x302922,
      )
    }
  }
}
