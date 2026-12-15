import { bx, cap, grain, trim } from '../core/geometry.js'

function banister(f, x, y, z, w, n, paint = trim) {
  bx(f, x, y + 0.87, z, w, 0.133, 0.225, paint, grain)
  bx(f, x, y + 0.086, z, w, 0.162, 0.279, paint, grain)
  for (let i = 0; i < n; i++) {
    let u = x + w * ((i + 0.5) / n - 0.5)
    cap(f, u, y + 0.14, z, u, y + 0.48, z, 0.052, 0.105, paint, grain, 6)
    cap(f, u, y + 0.48, z, u, y + 0.83, z, 0.105, 0.041, paint, grain, 6)
  }
}
export { banister }
