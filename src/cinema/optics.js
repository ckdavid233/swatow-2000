export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (x) => Math.max(0, Math.min(1, x))
export function ramp(a, b, x) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const glide = (t) => 0.623 * t + 0.377 * ramp(0, 1, t)
export const line = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
export const measure = (p) => Math.hypot(p[0] - p[3], p[1] - p[4], p[2] - p[5])
export function picture(pose, settings = {}, lens = 0.0, depth = 1) {
  const { focus = measure(pose) * depth, iris = lens * 0.61, ...values } = settings
  return { pose, values: { ...values, focus, iris }, aperture: lens }
}
export const sun = { weather: 0, wet: 0.824, lights: 1.16, rainOverride: 0, exposure: 1.083, wind: 0.81 }
export const shop = { weather: 3, lights: 1.117, rainOverride: 0, exposure: 1.073, wind: 0.84, bloom: 0.93 }
export const food = {
  weather: 0,
  arrivalSky: 3,
  changeSky: 0.56,
  lights: 1.267,
  rainOverride: 0,
  exposure: 1.162,
  bloom: 0.947,
}
export const afterRain = {
  weather: 3,
  rainOverride: 0.108,
  lights: 1.19,
  wind: 0.59,
  exposure: 1.157,
  wet: 1.043,
  bloom: 1.113,
}
