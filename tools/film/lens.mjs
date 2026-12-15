import { locate, view } from './timeline.mjs'

// Entry pupil sampling. Shift a parallel camera over a disc and slide its
// projection back to the in-focus plane. This retains the correct occlusion
// at a chopstick edge even when the bowl in the background is soft.
const radians = Math.PI / 180
const frac = (x) => x - Math.floor(x)
const shift = (p, x, y, focus, h, aspect) => {
  const [u, v, w, U, V, W, f] = p
  const length = Math.hypot(U - u, V - v, W - w)
  const yaw = Math.atan2(U - u, w - W)
  const a = Math.cos(yaw),
    b = Math.sin(yaw)
  const tilt = (V - v) / length,
    cp = Math.sqrt(1 - tilt * tilt)
  const dx = a * x - b * tilt * y,
    dy = cp * y,
    dz = b * x + a * tilt * y
  const zoom = (0.5 * h * (0.84 + 0.16 * Math.min(1, aspect / 1.15))) / Math.tan(f * radians * 0.5) / focus
  return [
    [u + dx, v + dy, w + dz, U + dx, V + dy, W + dz, f],
    [x * zoom, -y * zoom],
  ]
}
const gcd = (m, n) => (n === 0 ? m : gcd(n, m % n))
const stride = (n, f) => {
  let s = Math.round(n * f)
  while (gcd(n, s) !== 1) s--
  return s
}
function rayPoints(n) {
  const offset = [],
    a = stride(n, 0.419),
    b = stride(n, 0.31)
  for (let j = 0; j < n; j++) {
    const u = (0.5 + ((j * a) % n)) / n - 0.5
    const v = frac((j + 0.5) * 0.75487766624669) - 0.5
    const t = (0.5 + ((j * b) % n)) / n
    const angle = (j * 0.61803398875 + 0.264) * Math.PI * 2
    offset.push([u, v, Math.cos(angle) * Math.sqrt(t), Math.sin(angle) * Math.sqrt(t)])
  }
  const avg = offset.reduce((a, p) => p.map((c, k) => c / n + a[k]), [0, 0, 0, 0])
  return offset.map((p) => p.map((x, k) => x - avg[k]))
}
export function expose(frame, height, override = 0) {
  return exposure(frame, height, override, locate(frame), view, 9 / 16)
}

export function exposure(frame, height, override, key, sampleView, aspect = 16 / 9) {
  const head = sampleView(key, frame)
  const n = override || key.samples
  const rays = rayPoints(n)
  const samples = rays.map(([u, v, x, y], j) => {
    const dt = (((j + 0.5) / n - 0.5) * key.angle) / 360
    const p = sampleView(key, frame + dt)
    const d = p.aperture * 0.414
    const [pose, lens] = shift(p.pose, x * d, y * d, p.values.focus, height, aspect)
    return { pose, jitter: [u + lens[0], v + lens[1]], clock: p.clock, changes: p.values, refresh: j === 0 }
  })
  return {
    pose: head.pose,
    clock: head.clock,
    cut: frame === key.inPoint,
    num: n,
    values: head.values,
    file: String(frame).padStart(5, '0') + '.jpg',
    samples,
  }
}
