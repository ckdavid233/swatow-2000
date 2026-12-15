// Distance is the integral of a cosine velocity profile. Both acceleration
// and velocity meet zero at the stop. Weather, leaves and steam run on.
export function travel(t, duration, hold) {
  if (!(duration > hold && hold >= 0)) throw RangeError('Invalid camera tail')
  const x = Math.max(0, Math.min(1, (t * duration) / (duration - hold)))
  const a = 0.212,
    b = 0.341
  const area = 1 - (a + b) / 2
  const start = (s, r) => (s - (r / Math.PI) * Math.sin((Math.PI * s) / r)) * 0.5
  if (x < a) return start(x, a) / area
  if (x > 1 - b) return 1 - start(1 - x, b) / area
  return (x - a / 2) / area
}

const radians = Math.PI / 180

// Re-aim the virtual camera before rendering the 9:16 plate. Offsets are
// fractions of the horizontal gate height and width, not crop coordinates.
export function verticalView(take, [scale, x, y]) {
  const [u, v, w, U, V, W, f] = take.pose
  const dist = Math.hypot(U - u, V - v, W - w)
  const a = Math.atan2(U - u, w - W)
  const ca = Math.cos(a),
    sa = Math.sin(a)
  const st = (V - v) / dist,
    ct = Math.sqrt(1 - st * st)
  const tan = Math.tan(0.5 * f * radians)
  const dx = (2 * dist * tan * x * 16) / 9,
    dy = 2 * dist * tan * y
  const compensation = 0.84 + (0.16 * 9) / 16 / 1.15
  return {
    ...take,
    pose: [
      u,
      v,
      w,
      U + ca * dx - sa * st * dy,
      V + ct * dy,
      W + sa * dx + ca * st * dy,
      (2 * Math.atan(scale * compensation * tan)) / radians,
    ],
  }
}
