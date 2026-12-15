import { PI, cos, floor, sin, RoundedBoxGeometry, V, emit } from './geometry.js'

function roundPerimeter(w, d, r, u) {
  let i = floor(u * 8 + 0.000000001),
    f = u * 8 - i,
    j = (i >> 1) % 4
  let l = w - r,
    h = d - r,
    X = l * (j === 0 || j === 3 ? 1 : -1),
    Z = h * (j < 2 ? 1 : -1)
  if (i % 2 === 0) {
    if (j === 0) return [w, (f * 2 - 1) * h]
    if (j === 1) return [(1 - 2 * f) * l, d]
    if (j === 2) return [-w, (1 - 2 * f) * h]
    return [(2 * f - 1) * l, -d]
  }
  let a = (j + f) * PI * 0.5
  return [X + r * cos(a), Z + r * sin(a)]
}
function pressed(f, x, y, z, w, h, d, r, C, m, n = 3) {
  let g = new RoundedBoxGeometry(w, h, d, n, Math.min(r, w * 0.49, h * 0.49, d * 0.49))
  emit(g, m, C, f(x, y, z), V(1, 1, 1), f.a)
}
export { pressed, roundPerimeter }
